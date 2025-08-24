import { debugComputation } from '@solid-devtools/logger';
import {
  CommandRegistry,
  CompositeDisposable,
  Config,
  DeserializerManager,
  Dock,
  ErrorNotificationOptions,
  GrammarRegistry,
  KeymapManager,
  NotificationManager,
  Project,
  StyleManager,
  TooltipManager,
  Workspace,
  WorkspaceCenter
} from 'atom';
import type { StatusBar as IStatusBar } from 'atom/status-bar';
import * as fs from 'fs-extra';
import pProps from 'p-props';
import * as path from 'path';
import { Ref, Show, createEffect, createSignal, on, onCleanup } from 'solid-js';

import Commands, { Command } from '../atom/commands';
import PaneItem from '../atom/pane-item';
import StatusBar from '../atom/status-bar';

import Conflict from '../models/conflicts/conflict';
import ResolutionProgress from '../models/conflicts/resolution-progress';
import { MergeResult } from '../models/discard-history';
import { getEndpoint } from '../models/endpoint';
import GitHubLoginModel from '../models/github-login-model';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import WorkdirContextPool, {
  DidChangeContextsEvent
} from '../models/workdir-context-pool';

import CommentDecorationsContainer from '../containers/comment-decorations-container';

import ActionPipelineManager from '../action-pipeline';
import { GitError } from '../git-shell-out-strategy';
import {
  autobind,
  destroyEmptyFilePatchPaneItems as baseDestroyEmptyFilePatchPaneItems,
  destroyFilePatchPaneItems as baseDestroyFilePatchPaneItems
} from '../helpers';
import ChangedFileItem from '../items/changed-file-item';
import CommitDetailItem from '../items/commit-detail-item';
import CommitPreviewItem from '../items/commit-preview-item';
import GitTabPaneItem from '../items/git-tab-item';
import GitHubTabItem from '../items/github-tab-item';
import RelayNetworkLayerManager from '../relay-network-layer-manager';
import Switchboard from '../switchboard';
import { createRepository, publishRepository } from '../views/create-dialog';
import GitTimingsView from '../views/git-timings-view';
import ObserveModel from '../views/observe-model';
import { openCommitDetailItem } from '../views/open-commit-dialog';
import { openIssueishItem } from '../views/open-issueish-dialog';

import DialogsController, {
  AbstractDialogRequest,
  DialogRequests
} from './dialogs-controller';
import RepositoryConflictController from './repository-conflict-controller';
import StatusBarTileController from './status-bar-tile-controller';

export interface RootControllerProps {
  refOpenCredentialsDialog: Ref<(query: string) => void>;
  commands: CommandRegistry;
  config: Config;
  deserializers: DeserializerManager;
  grammars: GrammarRegistry;
  keymaps: KeymapManager;
  notificationManager: NotificationManager;
  project: Project;
  styles: StyleManager;
  tooltips: TooltipManager;
  workspace: Workspace;

  // confirm: (options: ConfirmationOptions) => Promise<number>
  confirm: typeof atom.confirm;
  currentWindow: ReturnType<typeof atom.getCurrentWindow>;

  loginModel: GitHubLoginModel;

  workdirContextPool: WorkdirContextPool;
  repository: Repository;
  resolutionProgress: ResolutionProgress;
  statusBar: IStatusBar;

  initialize: (root: string) => Promise<void>;
  clone: (
    remoteUrl: string,
    projectPath: string,
    sourceRemoteName?: string
  ) => Promise<void>;

  switchboard: Switchboard;

  startOpen: boolean;
  startRevealed: boolean;

  currentWorkDir: string;
  contextLocked: boolean;
  changeWorkingDirectory: (workDir: string) => Promise<void>;
  setContextLock: (
    workDir: string,
    lock: boolean | null | undefined
  ) => Promise<void>;
  pipelineManager: ActionPipelineManager;
}

export default function RootController(props: RootControllerProps) {
  let tag = Math.random();
  console.error(tag, '[RootController] at', performance.now(), 'props', props);
  // const [dialogRequest, setDialogRequest] = createSignal<AbstractDialogRequest>(DialogRequests.null);

  let currentDialogRequest: AbstractDialogRequest = DialogRequests.null;

  const gitTabTracker = new TabTracker('git', {
    uri: GitTabPaneItem.buildURI(),
    getWorkspace: () => props.workspace
  });

  const githubTabTracker = new TabTracker('github', {
    uri: GitHubTabItem.buildURI(),
    getWorkspace: () => props.workspace
  });

  const subscriptions = new CompositeDisposable(
    props.repository.onPullError(gitTabTracker.ensureVisible)
  );

  onCleanup(() => subscriptions.dispose());

  const fetchData = async (repository: Repository) => {
    return await pProps({
      isPublishable: repository.isPublishable,
      remotes: repository.getRemotes()
    });
  };

  // // TEMP
  // const [repository, setRepository] = createSignal(props.repository);

  // TEMP
  createEffect(() => debugComputation());

  const closeDialog = () => (currentDialogRequest = DialogRequests.null);

  const openInitializeDialog = async (
    dirPath: string | undefined = undefined
  ) => {
    if (!dirPath) {
      // A project can have multiple roots. Start by favoring the root that
      // contains the path of the buffer in current editor.
      const activeEditor = props.workspace.getActiveTextEditor();
      if (activeEditor && activeEditor.getPath()) {
        const [projectPath] = props.project.relativizePath(
          activeEditor.getPath()!
        );
        if (projectPath) dirPath = projectPath;
      }
    }

    if (!dirPath) {
      // If that fails, loop through the project directories and choose the
      // first one that doesn't have a git repo.
      const directories = props.project.getDirectories();
      const withRepositories = await Promise.all(
        directories.map(async (d) => [
          d,
          await props.project.repositoryForDirectory(d)
        ])
      );
      const firstUninitialized = withRepositories.find(([_, r]) => !r);
      if (firstUninitialized && firstUninitialized[0]) {
        dirPath = firstUninitialized[0].getPath();
      }
    }

    if (!dirPath) {
      // If that fails, look up the default project home directory from
      // configuration.
      dirPath = props.config.get('core.projectHome') ?? '';
    }

    let dialogRequest = DialogRequests.init({ dirPath: dirPath! });
    dialogRequest.onProgressingAccept(async (chosenPath) => {
      await props.initialize(chosenPath);
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);

    currentDialogRequest = dialogRequest;
  };

  const openCloneDialog = (opts = {}) => {
    const dialogRequest = DialogRequests.clone(opts);
    dialogRequest.onProgressingAccept(
      async (url: string, chosenPath: string) => {
        await props.clone(url, chosenPath);
        closeDialog();
      }
    );
    dialogRequest.onCancel(closeDialog);

    currentDialogRequest = dialogRequest;
  };

  // TODO: This needs to be exposed to outside code. Figure out how.
  const openCredentialsDialog = (query: any) => {
    return new Promise((resolve, reject) => {
      const dialogRequest = DialogRequests.credential(query);
      dialogRequest.onProgressingAccept((result) => {
        resolve(result);
        closeDialog();
      });
      dialogRequest.onCancel(() => {
        reject();
        closeDialog();
      });

      currentDialogRequest = dialogRequest;
    });
  };

  props.refOpenCredentialsDialog = openCredentialsDialog;

  const openIssueishDialog = () => {
    const dialogRequest = DialogRequests.issueish();
    dialogRequest.onProgressingAccept(async (url: string) => {
      let workdir = props.repository.getWorkingDirectoryPath() ?? '';
      await openIssueishItem(url, {
        workspace: props.workspace,
        workdir
      });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);

    currentDialogRequest = dialogRequest;
  };

  const openCommitDialog = () => {
    const dialogRequest = DialogRequests.commit();
    dialogRequest.onProgressingAccept(async (ref: string) => {
      await openCommitDetailItem(ref, {
        workspace: props.workspace,
        repository: props.repository
      });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);

    currentDialogRequest = dialogRequest;
  };

  const openCreateDialog = () => {
    const dialogRequest = DialogRequests.create();
    dialogRequest.onProgressingAccept(async (result) => {
      const dotcom = getEndpoint('github.com');
      const relayEnvironment =
        RelayNetworkLayerManager.getEnvironmentForHost(dotcom);

      await createRepository(result, {
        clone: props.clone,
        relayEnvironment
      });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);

    currentDialogRequest = dialogRequest;
  };

  const openPublishDialog = (repository: Repository) => {
    let workdir = repository.getWorkingDirectoryPath();
    if (!workdir) return;
    const dialogRequest = DialogRequests.publish({
      localDir: workdir
    });
    dialogRequest.onProgressingAccept(async (result) => {
      const dotcom = getEndpoint('github.com');
      const relayEnvironment =
        RelayNetworkLayerManager.getEnvironmentForHost(dotcom);

      await publishRepository(result, { repository, relayEnvironment });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);

    currentDialogRequest = dialogRequest;
  };

  const toggleCommitPreviewItem = () => {
    let workdir = props.repository.getWorkingDirectoryPath();
    return props.workspace.toggle(CommitPreviewItem.buildURI(workdir ?? ''));
  };

  const showWaterfallDiagnostics = () => {
    // props.workspace.open(GitTimings.buildURI());
  };

  const showCacheDiagnostics = () => {
    // props.workspace.open(GitCache.buildURI());
  };

  const surfaceFromFileAtPath = (
    filePath: string,
    stagingStatus: 'staged' | 'unstaged'
  ) => {
    const gitTab = gitTabTracker.getComponent();
    return gitTab?.focusAndSelectStagingItem(filePath, stagingStatus);
  };

  const surfaceToCommitPreviewButton = () => {
    const gitTab = gitTabTracker.getComponent();
    return gitTab?.focusAndSelectCommitPreviewButton();
  };

  const surfaceToRecentCommit = () => {
    const gitTab = gitTabTracker.getComponent();
    return gitTab?.focusAndSelectRecentCommit();
  };

  const destroyFilePatchPaneItems = () => {
    baseDestroyFilePatchPaneItems({ onlyStaged: false }, props.workspace);
  };

  const destroyEmptyFilePatchPaneItems = () => {
    baseDestroyEmptyFilePatchPaneItems(props.workspace);
  };

  const quietlySelectItem = (
    filePath: string,
    stagingStatus: 'staged' | 'unstaged'
  ) => {
    const gitTab = gitTabTracker.getComponent();
    return gitTab?.quietlySelectItem(filePath, stagingStatus);
  };

  // const initializeRepo = (event: Event) => {
  //   event?.preventDefault();
  //   let workdir = props.repository.isAbsent()
  //     ? null
  //     : props.repository.getWorkingDirectoryPath();
  //   // TODO: Initialize dialog!
  //   // @ts-ignore
  //   return props.openInitializeDialog(workdir);
  // };

  const viewChangesForCurrentFile = async (
    stagingStatus: 'staged' | 'unstaged'
  ) => {
    const editor = props.workspace.getActiveTextEditor();
    let editorPath = editor?.getPath();
    if (!editor || !editorPath) return;

    const absFilePath = await fs.realpath(editorPath);
    const repoPath = props.repository.getWorkingDirectoryPath();

    if (repoPath === null) {
      // const [projectPath] = props.project.relativizePath(editorPath);
      const notification = props.notificationManager.addInfo(
        "Hmm, there's nothing to compare this file to",
        {
          description:
            'You can create a Git repository to track changes to the files in your project.',
          dismissable: true,
          buttons: [
            {
              className: 'btn btn-primary',
              text: 'Create a repository now',
              onDidClick: async () => {
                notification.dismiss();
                // TODO: This runs in the scope of `GitTabView`, I think? Meaning
                // it should also live there.
                // const createdPath = await initializeRepo(projectPath);
                // // If the user confirmed repository creation for this project
                // // path, retry the operation that got them here in the first
                // // place.
                // if (createdPath === projectPath) {
                //   viewChangesForCurrentFile(stagingStatus);
                // }
              }
            }
          ]
        }
      );
      return;
    }

    if (absFilePath.startsWith(repoPath)) {
      const filePath = absFilePath.slice(repoPath.length + 1);
      quietlySelectItem(filePath, stagingStatus);
      const splitDirection = props.config.get(
        'github.viewChangesForCurrentFileDiffPaneSplitDirection'
      );
      const pane = props.workspace.getActivePane();
      if (splitDirection === 'right') {
        pane.splitRight();
      } else if (splitDirection === 'down') {
        pane.splitDown();
      }
      const item = (await props.workspace.open(
        ChangedFileItem.buildURI(filePath, repoPath, stagingStatus),
        { pending: true, activatePane: true, activateItem: true }
      )) as any;
      if (item.getRealItemPromise) {
        await item.getRealItemPromise();
      }
      if (item.getFilePatchLoadedPromise) {
        await item.getFilePatchLoadedPromise();
      }
      // TODO: This used to work, I think! Hook it back up somehow.
      // const lineNum = editor.getCursorBufferPosition().row + 1;
      // item.goToDiffLine(lineNum);
      item.focus();
    } else {
      throw new Error(`${absFilePath} does not belong to repo ${repoPath}`);
    }
  };

  const viewUnstagedChangesForCurrentFile = () => {
    return viewChangesForCurrentFile('unstaged');
  };

  const viewStagedChangesForCurrentFile = () => {
    return viewChangesForCurrentFile('staged');
  };

  const openFiles = (
    filePaths: string[],
    repository: Repository = props.repository
  ) => {
    let workdirPath = repository.getWorkingDirectoryPath();
    if (!workdirPath) throw new Error('No workdir');
    let promises = filePaths.map((filePath) => {
      let absolutePath = path.join(workdirPath, filePath);
      return props.workspace.open(absolutePath, {
        pending: filePaths.length === 1
      });
    });
    return Promise.all(promises);
  };

  const getUnsavedFiles = (filePaths: string[], workdirPath: string) => {
    const isModifiedByPath = new Map();
    props.workspace.getTextEditors().forEach((editor) => {
      isModifiedByPath.set(editor.getPath(), editor.isModified());
    });
    return filePaths.filter((filePath) => {
      const absFilePath = path.join(workdirPath, filePath);
      return isModifiedByPath.get(absFilePath);
    });
  };

  const ensureNoUnsavedFiles = (
    filePaths: string[],
    message: string,
    workdirPath: string | null = props.repository.getWorkingDirectoryPath()
  ) => {
    if (!workdirPath) return true;
    const unsavedFiles = getUnsavedFiles(filePaths, workdirPath)
      .map((filePath) => `\`${filePath}\``)
      .join('<br>');
    if (unsavedFiles.length) {
      props.notificationManager.addError(message, {
        description: `You have unsaved changes in:<br>${unsavedFiles}.`,
        dismissable: true
      });
      return false;
    } else {
      return true;
    }
  };

  const discardWorkDirChangesForPaths = async (filePaths: string[]) => {
    const destructiveAction = () => {
      return props.repository.discardWorkDirChangesForPaths(filePaths);
    };
    await props.repository.storeBeforeAndAfterBlobs(
      filePaths,
      () =>
        ensureNoUnsavedFiles(
          filePaths,
          'Cannot discard changes in selected files.'
        ),
      destructiveAction
    );
  };

  const discardLines = async (
    multiFilePatch: MultiFilePatch,
    lines: Set<number>,
    repository: Repository = props.repository
  ) => {
    // For now we only support discarding rows for `MultiFilePatch`es that
    // contain a single file patch.
    //
    // The only way to access this method from the UI is to be in a
    // `ChangedFileItem`, which has only a single file patch.
    if (multiFilePatch.getFilePatches().length !== 1) {
      return Promise.resolve(null);
    }

    const filePath = multiFilePatch.getFilePatches()[0].getPath();
    if (!filePath) {
      throw new Error('Invalid file path');
    }
    const destructiveAction = async () => {
      const discardFilePatch = multiFilePatch.getUnstagePatchForLines(lines);
      await repository.applyPatchToWorkdir(discardFilePatch);
    };
    return await repository.storeBeforeAndAfterBlobs(
      [filePath],
      () =>
        ensureNoUnsavedFiles(
          [filePath],
          'Cannot discard lines.',
          repository.getWorkingDirectoryPath()
        ),
      destructiveAction,
      filePath
    );
  };

  const getFilePathsForLastDiscard = (
    partialDiscardFilePath: string | null = null
  ) => {
    if (partialDiscardFilePath) {
      let lastSnapshot = props.repository.getLastHistorySnapshots(
        partialDiscardFilePath
      );
      if (!lastSnapshot) return [];
      return [lastSnapshot.filePath];
    } else {
      let lastSnapshots = props.repository.getLastHistorySnapshots(null);
      return lastSnapshots.map((snapshot) => snapshot.filePath);
    }
  };

  const undoLastDiscard = async (
    partialDiscardFilePath: string | null = null,
    repository: Repository = props.repository
  ) => {
    const filePaths = getFilePathsForLastDiscard(partialDiscardFilePath);
    try {
      const results = await repository.restoreLastDiscardInTempFiles(
        () => ensureNoUnsavedFiles(filePaths, 'Cannot undo last discard.'),
        partialDiscardFilePath
      );
      // @ts-ignore TODO: Fix models.
      if (results.length === 0) return;
      await proceedOrPromptBasedOnResults(results, partialDiscardFilePath);
    } catch (e) {
      if (!GitError.is(e)) {
        console.error(e);
        return;
      }
      if (e.stdErr.match(/fatal: Not a valid object name/)) {
        cleanUpHistoryForFilePaths(filePaths, partialDiscardFilePath);
      } else {
        // eslint-disable-next-line no-console
        console.error(e);
      }
    }
  };

  const proceedOrPromptBasedOnResults = async (
    results: MergeResult[],
    partialDiscardFilePath: string | null = null
  ) => {
    const conflicts = results.filter(({ conflict }) => conflict);
    if (conflicts.length === 0) {
      await proceedWithLastDiscardUndo(results, partialDiscardFilePath);
    } else {
      await promptAboutConflicts(results, conflicts, partialDiscardFilePath);
    }
  };

  const promptAboutConflicts = async (
    results: MergeResult[],
    conflicts: MergeResult[],
    partialDiscardFilePath: string | null = null
  ) => {
    const conflictedFiles = conflicts
      .map(({ filePath }) => `\t${filePath}`)
      .join('\n');
    const choice = props.confirm({
      message: 'Undoing will result in conflicts...',
      detailedMessage:
        `for the following files:\n${conflictedFiles}\n` +
        'Would you like to apply the changes with merge conflict markers, ' +
        'or open the text with merge conflict markers in a new file?',
      buttons: ['Merge with conflict markers', 'Open in new file', 'Cancel']
    });
    // @ts-ignore Update @pulsar-edit/types
    if (choice === 0) {
      await proceedWithLastDiscardUndo(results, partialDiscardFilePath);
      // @ts-ignore Update @pulsar-edit/types
    } else if (choice === 1) {
      await openConflictsInNewEditors(
        conflicts.map(({ resultPath }) => resultPath!)
      );
    }
  };

  const cleanUpHistoryForFilePaths = (
    filePaths: string[],
    partialDiscardFilePath: string | null = null
  ) => {
    props.repository.clearDiscardHistory(partialDiscardFilePath);
    const filePathsStr = filePaths
      .map((filePath) => `\`${filePath}\``)
      .join('<br>');
    props.notificationManager.addError('Discard history has expired.', {
      description: `Cannot undo discard for<br>${filePathsStr}<br>Stale discard history has been deleted.`,
      dismissable: true
    });
  };

  const proceedWithLastDiscardUndo = async (
    results: MergeResult[],
    partialDiscardFilePath: string | null = null
  ) => {
    const promises = results.map(async (result) => {
      const {
        filePath,
        resultPath,
        deleted,
        conflict,
        theirsSha,
        commonBaseSha,
        currentSha
      } = result;
      let workdirPath = props.repository.getWorkingDirectoryPath();
      if (!workdirPath) {
        return Promise.reject(new Error('Could not get workdir path'));
      }
      const absFilePath = path.join(workdirPath, filePath);
      if (deleted && resultPath === null) {
        await fs.remove(absFilePath);
      } else {
        await fs.copy(resultPath, absFilePath);
      }
      if (!currentSha) {
        throw new Error('Missing currentSha');
      }
      if (conflict) {
        await props.repository.writeMergeConflictToIndex(
          filePath,
          commonBaseSha,
          currentSha,
          theirsSha
        );
      }
    });
    await Promise.all(promises);
    // @ts-ignore Fix models.
    await props.repository.popDiscardHistory(partialDiscardFilePath);
  };

  const openConflictsInNewEditors = async (resultPaths: string[]) => {
    const editorPromises = resultPaths.map((resultPath) => {
      return props.workspace.open(resultPath);
    });
    return await Promise.all(editorPromises);
  };

  // TODO
  const reportRelayError = (friendlyMessage: string, err: any) => {
    const opts: ErrorNotificationOptions = { dismissable: true };

    if (err.network) {
      // Offline
      opts.icon = 'alignment-unalign';
      opts.description = "It looks like you're offline right now.";
    } else if (err.responseText) {
      // Transient error like a 500 from the API
      opts.description = 'The GitHub API reported a problem.';
      opts.detail = err.responseText;
    } else if (err.errors) {
      // GraphQL errors
      opts.detail = err.errors.map((e: any) => e.message).join('\n');
    } else {
      opts.detail = err.stack;
    }

    props.notificationManager.addError(friendlyMessage, opts);
  };

  /**
   * Asynchronously count the conflict markers present in the file specified by
   * the full path.
   */
  const refreshResolutionProgress = (fullPath: string) => {
    const readStream = fs.createReadStream(fullPath, { encoding: 'utf8' });
    return Conflict.countFromStream(readStream).then((count) => {
      props.resolutionProgress.reportMarkerCount(fullPath, count);
    });
  };

  const openTabs = async () => {
    if (props.startOpen) {
      await Promise.all([
        gitTabTracker.ensureRendered()
        // githubTabTracker.ensureRendered()
      ]);
    }

    if (props.startRevealed) {
      console.error('start revealed!');
      let uris = [
        GitTabPaneItem.buildURI()
        // GitHubTabItem.buildURI()
      ];
      let docks = new Set(
        uris
          .map((uri) => props.workspace.paneContainerForURI(uri))
          .filter((container) => isDock(container))
      );

      for (let dock of docks) dock.show();
    }
  };

  const clearGithubToken = () => {
    props.loginModel.removeToken('https://api.github.com');
  };

  const [rendered, setRendered] = createSignal(false);

  // For some reason, `onMount` is firing before this component has actually
  // rendered. Like, immediately. So it's not fit for our purpose.
  //
  // We want to automatically create the Git and GitHub tabs in the dock upon
  // activation, but if we act too soon, the `PaneItem` components declared
  // below will not have had their chance to register openers for their various
  // URI patterns. So it's important that we wait until they've all rendered
  // for the first time.
  //
  // So we pass a function ref to a dummy element and have it trigger a signal.
  // Thus do we guarantee that the `PaneItem`s will have registered openers
  // before we try to open these tabs.
  createEffect(() => {
    if (!rendered()) return;
    openTabs();
  });

  createEffect(
    on(
      () => props.repository,
      (cur, prev) => {
        console.error(
          '[RootController] props.repository MIRACULOUSLY changed from',
          prev,
          'to',
          cur,
          'at',
          performance.now()
        );
      }
    )
  );

  createEffect(() => {
    console.error(
      '[RootController] props.repository MUNDANELY changed to',
      props.repository
    );
  });

  createEffect(() => {
    console.error(
      '[RootController] props.repository __actually changed__ to',
      props.repository,
      props.repository.state,
      'at',
      performance.now()
    );
    subscriptions.add(
      props.repository.onDidChangeState(({ to }) => {
        console.log('[RootController] repository state changed to…', to);
        setRepositoryState(to);
      })
    );
  });

  const [repositoryState, setRepositoryState] = createSignal(
    props.repository.state
  );

  const getCurrentWorkDirs = () => {
    return props.workdirContextPool.getCurrentWorkDirs();
  };

  const onDidChangeWorkDirs = (
    callback: (event: DidChangeContextsEvent) => unknown
  ) => {
    return props.workdirContextPool.onDidChangePoolContexts(callback);
  };

  const onConsumeStatusBar = (_statusBar: IStatusBar) => {
    // statusBar?.disableGitInfoTile?.();
  };

  console.error(
    tag,
    '[RootController] About to return JSX!',
    performance.now()
  );

  return (
    <>
      {/* COMMANDS */}
      <>
        {/* @ts-ignore Will fix in @pulsar-edit/types */}
        <Commands registry={props.commands} target="atom-workspace">
          <Command
            command="github-solidjs:toggle-commit-preview"
            callback={toggleCommitPreviewItem}
          />
          <Command
            command="github-solidjs:logout"
            callback={clearGithubToken}
          />
          <Command
            command="github-solidjs:show-waterfall-diagnostics"
            callback={showWaterfallDiagnostics}
          />
          <Command
            command="github-solidjs:show-cache-diagnostics"
            callback={showCacheDiagnostics}
          />
          <Command
            command="github-solidjs:toggle-git-tab"
            callback={gitTabTracker.toggle}
          />
          <Command
            command="github-solidjs:toggle-git-tab-focus"
            callback={gitTabTracker.toggleFocus}
          />
          <Command
            command="github-solidjs:toggle-github-tab"
            callback={githubTabTracker.toggle}
          />
          <Command
            command="github-solidjs:toggle-github-tab-focus"
            callback={githubTabTracker.toggleFocus}
          />
          <Command
            command="github-solidjs:initialize"
            callback={() => openInitializeDialog()}
          />
          <Command
            command="github-solidjs:clone"
            callback={() => openCloneDialog()}
          />
          <Command
            command="github-solidjs:open-issue-or-pull-request"
            callback={() => openIssueishDialog()}
          />
          <Command
            command="github-solidjs:open-commit"
            callback={() => openCommitDialog()}
          />
          <Command
            command="github-solidjs:create-repository"
            callback={() => openCreateDialog()}
          />
          <Command
            command="github-solidjs:view-unstaged-changes-for-current-file"
            callback={viewUnstagedChangesForCurrentFile}
          />
          <Command
            command="github-solidjs:view-staged-changes-for-current-file"
            callback={viewStagedChangesForCurrentFile}
          />
          <Command
            command="github-solidjs:close-all-diff-views"
            callback={destroyFilePatchPaneItems}
          />
          <Command
            command="github-solidjs:close-empty-diff-views"
            callback={destroyEmptyFilePatchPaneItems}
          />
        </Commands>

        <ObserveModel model={props.repository} fetchData={fetchData}>
          {(data: Awaited<ReturnType<typeof fetchData>>) => {
            if (
              !data ||
              !data.isPublishable ||
              !data.remotes.filter((r) => r.isGithubRepo()).isEmpty()
            ) {
              return null;
            }

            return (
              // @ts-ignore Will fix in @pulsar-edit/types
              <Commands registry={props.commands} target="atom-workspace">
                <Command
                  command="github-solidjs:publish-repository"
                  callback={() => openPublishDialog(props.repository)}
                />
              </Commands>
            );
          }}
        </ObserveModel>
      </>

      {/* STATUS BAR */}
      <StatusBar
        class="github-StatusBarTileController"
        statusBar={props.statusBar}
        onConsumeStatusBar={onConsumeStatusBar}
      >
        <StatusBarTileController
          workspace={props.workspace}
          repository={props.repository}
          commands={props.commands}
          notificationManager={props.notificationManager}
          tooltips={props.tooltips}
          confirm={props.confirm}
          toggleGitTab={gitTabTracker.toggle}
          toggleGithubTab={githubTabTracker.toggle}
        />
      </StatusBar>

      {/* PANE ITEMS */}

      <>
        <PaneItem
          overrides={GitTabPaneItem.OVERRIDES}
          workspace={props.workspace}
          uriPattern={GitTabPaneItem.URI_PATTERN}
          class="github-Git-root"
        >
          <GitTabPaneItem.View
            workspace={props.workspace}
            commands={props.commands}
            notificationManager={props.notificationManager}
            tooltips={props.tooltips}
            grammars={props.grammars}
            project={props.project}
            confirm={props.confirm}
            config={props.config}
            repository={props.repository}
            repositoryState={repositoryState()!}
            loginModel={props.loginModel}
            contextLocked={props.contextLocked}
            resolutionProgress={props.resolutionProgress}
            changeWorkingDirectory={props.changeWorkingDirectory}
            setContextLock={props.setContextLock}
            openInitializeDialog={openInitializeDialog}
            ensureGitTab={gitTabTracker.ensureVisible}
            openFiles={openFiles}
            discardWorkDirChangesForPaths={discardWorkDirChangesForPaths}
            undoLastDiscard={undoLastDiscard}
            refreshResolutionProgress={refreshResolutionProgress}
            currentWorkDir={props.currentWorkDir}
            getCurrentWorkDirs={getCurrentWorkDirs}
            onDidChangeWorkDirs={onDidChangeWorkDirs}
          />
        </PaneItem>

        {/* <PaneItem
          workspace={props.workspace}
          uriPattern={GitHubTabItem.URI_PATTERN}
          class="github-GitHub-root"
        >
          {(ref) => (
            <GitHubTabItem.View
              ref={ref}
              workspace={props.workspace}
              repository={props.repository}
              loginModel={props.loginModel}
              commands={props.commands}
              currentWorkDir={currentWorkDir}
              getCurrentWorkDirs={getCurrentWorkDirs}
              onDidChangeWorkDirs={onDidChangeWorkDirs}
              contextLocked={props.contextLocked}
              setContextLock={props.setContextLock}
              changeWorkingDirectory={props.changeWorkingDirectory}
              openCreateDialog={openCreateDialog}
              openPublishDialog={openPublishDialog}
              openCloneDialog={openCloneDialog}
              openGitTab={gitTabTracker.toggleFocus}
            />
          )}
        </PaneItem> */}

        {/* A file diff view. */}
        <PaneItem
          workspace={props.workspace}
          overrides={ChangedFileItem.OVERRIDES}
          uriPattern={ChangedFileItem.URI_PATTERN}
        >
          <ChangedFileItem.View
            workdirContextPool={props.workdirContextPool}
            tooltips={props.tooltips}
            commands={props.commands}
            keymaps={props.keymaps}
            workspace={props.workspace}
            config={props.config}
            discardLines={discardLines}
            undoLastDiscard={undoLastDiscard}
            surfaceFileAtPath={surfaceFromFileAtPath}
          />
        </PaneItem>

        {/* Commit preview. */}
        <PaneItem
          workspace={props.workspace}
          uriPattern={CommitPreviewItem.URI_PATTERN}
          class="github-CommitPreview-root"
        >
          <CommitPreviewItem.View
            workdirContextPool={props.workdirContextPool}
            workspace={props.workspace}
            commands={props.commands}
            keymaps={props.keymaps}
            tooltips={props.tooltips}
            config={props.config}
            discardLines={discardLines}
            undoLastDiscard={undoLastDiscard}
            surfaceToCommitPreviewButton={surfaceToCommitPreviewButton}
          />
        </PaneItem>

        {/* Commit detail. */}
        <PaneItem
          workspace={props.workspace}
          uriPattern={CommitDetailItem.URI_PATTERN}
          class="github-CommitDetail-root"
        >
          <CommitDetailItem.View
            workdirContextPool={props.workdirContextPool}
            workspace={props.workspace}
            commands={props.commands}
            keymaps={props.keymaps}
            tooltips={props.tooltips}
            config={props.config}
            surfaceCommit={surfaceToRecentCommit}
          />
        </PaneItem>

        {/* Issue detail. */}
        {/* <PaneItem
          workspace={props.workspace}
          uriPattern={IssueishDetailItem.URI_PATTERN}
        >
          <IssueishDetailItem.View
            host={params.host}
            owner={params.owner}
            repo={params.repo}
            workingDirectory={params.workingDirectory}
            issueishNumber={parseInt(params.issueishNumber, 10)}

            workdirContextPool={props.workdirContextPool}
            loginModel={props.loginModel}
            initSelectedTab={deserialized.initSelectedTab}

            workspace={props.workspace}
            commands={props.commands}
            keymaps={props.keymaps}
            tooltips={props.tooltips}
            config={props.config}

            reportRelayError={reportRelayError}
          />
        </PaneItem> */}

        {/* Reviews. */}
        {/* <PaneItem
          workspace={props.workspace}
          uriPattern={ReviewsItem.URI_PATTERN}
        >
          {(ref, params) => (
            <ReviewsItem.View
              ref={ref}
              host={params.host}
              owner={params.owner}
              repo={params.repo}
              number={parseInt(params.number, 10)}
              workdir={params.workdir}
              workdirContextPool={props.workdirContextPool}
              loginModel={props.loginModel}
              workspace={props.workspace}
              tooltips={props.tooltips}
              config={props.config}
              commands={props.commands}
              confirm={props.confirm}
              reportRelayError={reportRelayError}
            />
          )}
        </PaneItem> */}

        {/* Timings. */}
        <PaneItem
          workspace={props.workspace}
          uriPattern={GitTimingsView.URI_PATTERN}
        >
          <GitTimingsView.View />
        </PaneItem>

        {/* Cache. */}
        {/* <PaneItem
          workspace={props.workspace}
          uriPattern={GitCacheView.URI_PATTERN}
        >
          {(ref) => (
            <GitCacheView
              ref={ref}
              repository={props.repository}
            />
          )}
        </PaneItem> */}
      </>

      <DialogsController
        loginModel={props.loginModel}
        currentWindow={props.currentWindow}
        workspace={props.workspace}
        commands={props.commands}
        config={props.config}
        request={currentDialogRequest}
      />
      <Show when={props.repository}>
        <RepositoryConflictController
          workspace={props.workspace}
          config={props.config}
          repository={props.repository}
          resolutionProgress={props.resolutionProgress}
          refreshResolutionProgress={refreshResolutionProgress}
          commands={props.commands}
        />
        <CommentDecorationsContainer
          workspace={props.workspace}
          commands={props.commands}
          localRepository={props.repository}
          loginModel={props.loginModel}
          reportRelayError={reportRelayError}
        />
      </Show>
      <span ref={(_node) => setRendered(true)} />
    </>
  );
}

class TabTracker {
  getWorkspace: () => Workspace;
  uri: string;
  name: string;

  constructor(
    name: string,
    { getWorkspace, uri }: { getWorkspace: () => Workspace; uri: string }
  ) {
    autobind(this, 'toggle', 'toggleFocus', 'ensureVisible');

    this.name = name;
    this.getWorkspace = getWorkspace;
    this.uri = uri;
  }

  async toggle() {
    const focusToRestore = document.activeElement;
    let shouldRestoreFocus = false;

    // “Rendered” means the dock item is being rendered, whether or not the
    // dock is visible or the item is visible within its dock.
    //
    // “Visible” means the item is active and the dock item is active within
    // its dock.
    const wasRendered = this.isRendered();
    const wasVisible = this.isVisible();

    if (!wasRendered || !wasVisible) {
      // Not rendered, or rendered but not an active item in a visible dock.
      await this.reveal();
      shouldRestoreFocus = true;
    } else {
      // Rendered and an active item within a visible dock.
      this.hide();
      shouldRestoreFocus = false;
    }

    if (shouldRestoreFocus) {
      process.nextTick(() => {
        if (focusToRestore instanceof HTMLElement) {
          focusToRestore.focus();
        }
      });
    }
  }

  async toggleFocus() {
    const hadFocus = this.hasFocus();
    await this.ensureVisible();

    if (hadFocus) {
      let workspaceOrCenter: Workspace | WorkspaceCenter = this.getWorkspace();
      if (workspaceOrCenter.getCenter) {
        workspaceOrCenter = workspaceOrCenter.getCenter();
      }
      workspaceOrCenter.getActivePane().activate();
    } else {
      this.focus();
    }
  }

  async ensureVisible() {
    if (!this.isVisible()) {
      await this.reveal();
      return true;
    }
    return false;
  }

  ensureRendered() {
    return this.getWorkspace().open(this.uri, {
      searchAllPanes: true,
      activateItem: false,
      activatePane: false
    });
  }

  reveal() {
    console.log('OPENING URI:', this.uri);
    return this.getWorkspace().open(this.uri, {
      searchAllPanes: true,
      activateItem: true,
      activatePane: true
    });
  }

  hide() {
    return this.getWorkspace().hide(this.uri);
  }

  focus() {
    this.getComponent().restoreFocus();
  }

  getItem() {
    const pane = this.getWorkspace().paneForURI(this.uri);
    if (!pane) {
      return null;
    }

    const paneItem = pane.itemForURI(this.uri);
    if (!paneItem) {
      return null;
    }

    return paneItem;
  }

  getComponent() {
    const paneItem = this.getItem();
    if (!paneItem) return null;
    return (paneItem as any).getRealItem?.() ?? null;
  }

  getDOMElement() {
    const paneItem = this.getItem();
    if (!paneItem) return null;
    return (paneItem as any).getElement?.() ?? null;
  }

  isRendered() {
    return !!this.getWorkspace().paneForURI(this.uri);
  }

  isVisible() {
    const workspace = this.getWorkspace();
    return workspace
      .getPaneContainers()
      .filter(
        (c) => c === workspace.getCenter() || (isDock(c) && c.isVisible())
      )
      .some((container) =>
        container.getPanes().some((pane) => {
          const item = pane.getActiveItem();
          return item && (item as any).getURI?.() === this.uri;
        })
      );
  }

  hasFocus() {
    const root = this.getDOMElement();
    return root?.contains(document.activeElement) ?? false;
  }
}

function isDock(item: any): item is Dock {
  return typeof item.show === 'function';
}
