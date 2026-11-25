import { Dock, Workspace, WorkspaceCenter } from 'atom';
import type { StatusBar as IStatusBar } from 'atom/status-bar';
import * as fs from 'fs-extra';
import pProps from 'p-props';
import * as path from 'path';
import {
  createEffect,
  createResource,
  createSignal,
  on,
  onCleanup,
  Show
} from 'solid-js';

import Commands, { Command } from '../atom/commands';
import PaneItemHost from '../atom/pane-item-host';
import StatusBar from '../atom/status-bar';
import { useAtom } from '../atom-environment';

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
import { CredentialAnswer, PromptCallback } from '../git-prompt-server';
import { GitError } from '../git-shell-out-strategy';
import {
  autobind,
  destroyEmptyFilePatchPaneItems as baseDestroyEmptyFilePatchPaneItems,
  destroyFilePatchPaneItems as baseDestroyFilePatchPaneItems
} from '../helpers';
import { useModelValue } from '../hooks/use-model-value';
import ChangedFileItem from '../items/changed-file-item';
import ChangedFileItemView from '../items/changed-file-item-view';
import CommitDetailItem from '../items/commit-detail-item';
import CommitDetailItemView from '../items/commit-detail-item-view';
import CommitPreviewItem from '../items/commit-preview-item';
import CommitPreviewItemView from '../items/commit-preview-item-view';
import GitTabItem from '../items/git-tab-item';
import GitTabItemView from '../items/git-tab-item-view';
import GitTimingsItem from '../items/git-timings-item';
import GithubTabItem from '../items/github-tab-item';
import GithubTabItemView from '../items/github-tab-item-view';
import IssueishDetailItem from '../items/issueish-detail-item';
import IssueishDetailItemView from '../items/issueish-detail-item-view';
import ReviewsItem from '../items/reviews-item';
import ReviewsItemView from '../items/reviews-item-view';
import { commandName, configKey } from '../package-config';
import Switchboard from '../switchboard';
import Console from '../utils/console';
import { createRepository, publishRepository } from '../views/create-dialog';
import GitTimingsView from '../views/git-timings-view';
import { useOpenCommitDetailItem } from '../views/open-commit-dialog';
import { useOpenIssueishItem } from '../views/open-issueish-dialog';

import DialogsController, {
  AbstractDialogRequest,
  DialogRequests
} from './dialogs-controller';
import RepositoryConflictController from './repository-conflict-controller';
import StatusBarTileController from './status-bar-tile-controller';

const DEBUG = true;
const CONSOLE = new Console('[RootController]', { enabled: DEBUG });

export interface RootControllerProps {
  registerCredentialsDialog: (open: PromptCallback) => void;

  loginModel: GitHubLoginModel;

  workdirContextPool: WorkdirContextPool;
  repository: Repository;
  resolutionProgress: ResolutionProgress;
  statusBar?: IStatusBar;

  initialize: (root: string, signal?: AbortSignal) => Promise<void>;
  clone: (
    remoteUrl: string,
    projectPath: string,
    sourceRemoteName?: string,
    signal?: AbortSignal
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
  const {
    commands,
    config,
    confirm,
    getCurrentWindow,
    keymaps,
    notifications,
    project,
    tooltips,
    workspace
  } = useAtom();
  const tag = Math.random();
  // const [dialogRequest, setDialogRequest] = createSignal<AbstractDialogRequest>(DialogRequests.null);

  const gitTabTracker = new TabTracker('git', {
    uri: GitTabItem.buildURI(),
    getWorkspace: () => workspace
  });

  const githubTabTracker = new TabTracker('github', {
    uri: GithubTabItem.buildURI(),
    getWorkspace: () => workspace
  });

  // Whether to offer the "publish repository" command: the repository can be
  // published and has no GitHub remote yet. Refetched whenever it updates.
  const fetchPublishData = async (repository: Repository) => {
    return await pProps({
      isPublishable: repository.isPublishable,
      remotes: repository.getRemotes()
    });
  };

  const [publishData, { refetch: refetchPublishData }] = createResource(
    () => props.repository,
    fetchPublishData
  );

  createEffect(() => {
    const sub = props.repository.onDidUpdate(() => refetchPublishData());
    onCleanup(() => sub.dispose());
  });

  const canPublish = () => {
    let data = publishData();
    return (
      data?.isPublishable &&
      data.remotes.filter((r) => r.isGithubRepo()).isEmpty()
    );
  };

  const closeDialog = () => setCurrentDialogRequest(DialogRequests.null);

  const [currentDialogRequest, setCurrentDialogRequest] =
    createSignal<AbstractDialogRequest>(DialogRequests.null);

  const openInitializeDialog = async (
    dirPath: string | undefined = undefined
  ) => {
    if (!dirPath) {
      // A project can have multiple roots. Start by favoring the root that
      // contains the path of the buffer in current editor.
      const activeEditor = workspace.getActiveTextEditor();
      if (activeEditor && activeEditor.getPath()) {
        const [projectPath] = project.relativizePath(activeEditor.getPath()!);
        if (projectPath) dirPath = projectPath;
      }
    }

    if (!dirPath) {
      // If that fails, loop through the project directories and choose the
      // first one that doesn't have a git repo.
      const directories = project.getDirectories();
      const withRepositories = await Promise.all(
        directories.map(async (d) => [
          d,
          await project.repositoryForDirectory(d)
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
      dirPath = config.get('core.projectHome') ?? '';
    }

    const dialogRequest = DialogRequests.init({ dirPath: dirPath! });
    dialogRequest.onProgressingAccept(async (chosenPath) => {
      await props.initialize(chosenPath, dialogRequest.signal);
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);

    setCurrentDialogRequest(dialogRequest);
  };

  const openCloneDialog = (opts = {}) => {
    const dialogRequest = DialogRequests.clone(opts);
    const clone = props.clone;
    dialogRequest.onProgressingAccept(
      async (url: string, chosenPath: string) => {
        await clone(url, chosenPath, undefined, dialogRequest.signal);
        closeDialog();
      }
    );
    dialogRequest.onCancel(closeDialog);

    setCurrentDialogRequest(dialogRequest);
  };

  // TODO: This needs to be exposed to outside code. Figure out how.
  const openCredentialsDialog: PromptCallback = (query) => {
    return new Promise((resolve, reject) => {
      const dialogRequest = DialogRequests.credential(query);
      dialogRequest.onProgressingAccept((result: CredentialAnswer) => {
        resolve(result);
        closeDialog();
      });
      dialogRequest.onCancel(() => {
        reject();
        closeDialog();
      });

      setCurrentDialogRequest(dialogRequest);
    });
  };

  createEffect(
    on(
      () => props.registerCredentialsDialog,
      (register) => register(openCredentialsDialog)
    )
  );

  const openIssueishDialog = () => {
    const dialogRequest = DialogRequests.issueish();
    const repo = props.repository;
    dialogRequest.onProgressingAccept(async (url: string) => {
      const workdir = repo.getWorkingDirectoryPath() ?? '';
      await useOpenIssueishItem(url, workdir);
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);

    setCurrentDialogRequest(dialogRequest);
  };

  const openCommitDialog = () => {
    const dialogRequest = DialogRequests.commit();
    const repository = props.repository;
    dialogRequest.onProgressingAccept(async (ref: string) => {
      await useOpenCommitDetailItem(ref, repository);
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);

    setCurrentDialogRequest(dialogRequest);
  };

  const openCreateDialog = () => {
    const dialogRequest = DialogRequests.create();
    const clone = props.clone;
    dialogRequest.onProgressingAccept(async (result) => {
      const dotcom = getEndpoint('github.com');
      await createRepository(result, { clone });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);

    setCurrentDialogRequest(dialogRequest);
  };

  const openPublishDialog = (repository: Repository) => {
    const workdir = repository.getWorkingDirectoryPath();
    if (!workdir) return;
    const dialogRequest = DialogRequests.publish({
      localDir: workdir
    });
    dialogRequest.onProgressingAccept(async (result) => {
      const dotcom = getEndpoint('github.com');
      // const relayEnvironment =
      //   RelayNetworkLayerManager.getEnvironmentForHost(dotcom);

      await publishRepository(result, { repository });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);

    setCurrentDialogRequest(dialogRequest);
  };

  const toggleCommitPreviewItem = () => {
    const workdir = props.repository.getWorkingDirectoryPath();
    return workspace.toggle(CommitPreviewItem.buildURI(workdir ?? ''));
  };

  const showWaterfallDiagnostics = () => {
    // workspace.open(GitTimings.buildURI());
  };

  const showCacheDiagnostics = () => {
    // workspace.open(GitCache.buildURI());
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
    baseDestroyFilePatchPaneItems({ onlyStaged: false }, workspace);
  };

  const destroyEmptyFilePatchPaneItems = () => {
    baseDestroyEmptyFilePatchPaneItems(workspace);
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
    const editor = workspace.getActiveTextEditor();
    const editorPath = editor?.getPath();
    if (!editor || !editorPath) return;

    const absFilePath = await fs.realpath(editorPath);
    const repoPath = props.repository.getWorkingDirectoryPath();

    if (repoPath === null) {
      // const [projectPath] = project.relativizePath(editorPath);
      const notification = notifications.addInfo(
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
      const splitDirection = config.get(
        configKey('viewChangesForCurrentFileDiffPaneSplitDirection')
      );
      const pane = workspace.getActivePane();
      if (splitDirection === 'right') {
        pane.splitRight();
      } else if (splitDirection === 'down') {
        pane.splitDown();
      }
      const item = await workspace.open(
        ChangedFileItem.buildURI(filePath, repoPath, stagingStatus),
        { pending: true, activatePane: true, activateItem: true }
      );
      // TODO: Jump to the diff line matching the editor's cursor. The
      // original package called `getFilePatchLoadedPromise()` and
      // `goToDiffLine()` here, but neither was ever defined.
      // const lineNum = editor.getCursorBufferPosition().row + 1;
      if (item instanceof ChangedFileItem) item.focus();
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
    const workdirPath = repository.getWorkingDirectoryPath();
    if (!workdirPath) throw new Error('No workdir');
    const promises = filePaths.map((filePath) => {
      const absolutePath = path.join(workdirPath, filePath);
      return workspace.open(absolutePath, {
        pending: filePaths.length === 1
      });
    });
    return Promise.all(promises);
  };

  const getUnsavedFiles = (filePaths: string[], workdirPath: string) => {
    const isModifiedByPath = new Map();
    workspace.getTextEditors().forEach((editor) => {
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
    workdirPath: string | null
  ) => {
    if (!workdirPath) return true;
    const unsavedFiles = getUnsavedFiles(filePaths, workdirPath)
      .map((filePath) => `\`${filePath}\``)
      .join('<br>');
    if (unsavedFiles.length) {
      notifications.addError(message, {
        description: `You have unsaved changes in:<br>${unsavedFiles}.`,
        dismissable: true
      });
      return false;
    } else {
      return true;
    }
  };

  const discardWorkDirChangesForPaths = async (filePaths: string[]) => {
    const repo = props.repository;
    await repo.storeBeforeAndAfterBlobs(
      filePaths,
      () =>
        ensureNoUnsavedFiles(
          filePaths,
          'Cannot discard changes in selected files.',
          repo.getWorkingDirectoryPath()
        ),
      () => repo.discardWorkDirChangesForPaths(filePaths)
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
      const lastSnapshot = props.repository.getLastHistorySnapshots(
        partialDiscardFilePath
      );
      if (!lastSnapshot) return [];
      return [lastSnapshot.filePath];
    } else {
      const lastSnapshots = props.repository.getLastHistorySnapshots(null);
      return lastSnapshots.map((snapshot) => snapshot.filePath);
    }
  };

  const undoLastDiscard = async (
    partialDiscardFilePath: string | null = null,
    repository: Repository = props.repository
  ) => {
    const filePaths = getFilePathsForLastDiscard(partialDiscardFilePath);
    try {
      const workdir = repository.getWorkingDirectoryPath();
      const results = await repository.restoreLastDiscardInTempFiles(
        () =>
          ensureNoUnsavedFiles(filePaths, 'Cannot undo last discard.', workdir),
        partialDiscardFilePath
      );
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
    const choice = confirm({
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
    notifications.addError('Discard history has expired.', {
      description: `Cannot undo discard for<br>${filePathsStr}<br>Stale discard history has been deleted.`,
      dismissable: true
    });
  };

  const proceedWithLastDiscardUndo = async (
    results: MergeResult[],
    partialDiscardFilePath: string | null = null
  ) => {
    const repo = props.repository;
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
      const workdirPath = repo.getWorkingDirectoryPath();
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
        await repo.writeMergeConflictToIndex(
          filePath,
          commonBaseSha,
          currentSha,
          theirsSha
        );
      }
    });
    await Promise.all(promises);
    await repo.popDiscardHistory(partialDiscardFilePath);
  };

  const openConflictsInNewEditors = async (resultPaths: string[]) => {
    const editorPromises = resultPaths.map((resultPath) => {
      return workspace.open(resultPath);
    });
    return await Promise.all(editorPromises);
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
      const uris = [
        GitTabItem.buildURI()
        // GithubTabItem.buildURI()
      ];
      const docks = new Set(
        uris
          .map((uri) => workspace.paneContainerForURI(uri))
          .filter((container) => isDock(container))
      );

      for (const dock of docks) dock.show();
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
  // activation; but if we act too soon, the `PaneItem` components declared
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

  // Keep repository state synchronized.
  const repositoryState = useModelValue(
    () => props.repository,
    (repo) => repo.state,
    (repo, onChange) => repo.onDidChangeState(onChange)
  );

  // Put the Git tab in the foreground whenever an error occurs during a pull.
  createEffect(
    on(
      () => props.repository,
      (repo) => {
        const sub = repo.onPullError(() => gitTabTracker.ensureVisible());
        onCleanup(() => sub.dispose());
      }
    )
  );

  const getCurrentWorkDirs = () => {
    return props.workdirContextPool.getCurrentWorkDirs();
  };

  const onDidChangeWorkDirs = (
    callback: (event: DidChangeContextsEvent) => unknown
  ) => {
    return props.workdirContextPool.onDidChangePoolContexts(callback);
  };

  // Hide the status bar's built-in git tile; ours replaces it.
  // `onConsumeStatusBar` runs every time a tile is (re)created, and the
  // built-in tile's `destroy` isn't idempotent (a second call removes an
  // unrelated tile), so do this only once per status bar.
  const disabledGitInfoFor = new WeakSet<IStatusBar>();
  const onConsumeStatusBar = (statusBar: IStatusBar) => {
    if (disabledGitInfoFor.has(statusBar)) return;
    disabledGitInfoFor.add(statusBar);
    statusBar.disableGitInfoTile?.();
  };

  return (
    <>
      {/* COMMANDS */}
      <>
        <Commands target="atom-workspace">
          <Command
            command={commandName('toggle-commit-preview')}
            callback={toggleCommitPreviewItem}
          />
          <Command
            command={commandName('logout')}
            callback={clearGithubToken}
          />
          <Command
            command={commandName('show-waterfall-diagnostics')}
            callback={showWaterfallDiagnostics}
          />
          <Command
            command={commandName('show-cache-diagnostics')}
            callback={showCacheDiagnostics}
          />
          <Command
            command={commandName('toggle-git-tab')}
            callback={gitTabTracker.toggle}
          />
          <Command
            command={commandName('toggle-git-tab-focus')}
            callback={gitTabTracker.toggleFocus}
          />
          <Command
            command={commandName('toggle-github-tab')}
            callback={githubTabTracker.toggle}
          />
          <Command
            command={commandName('toggle-github-tab-focus')}
            callback={githubTabTracker.toggleFocus}
          />
          <Command
            command={commandName('initialize')}
            callback={() => openInitializeDialog()}
          />
          <Command
            command={commandName('clone')}
            callback={() => openCloneDialog()}
          />
          <Command
            command={commandName('open-issue-or-pull-request')}
            callback={() => openIssueishDialog()}
          />
          <Command
            command={commandName('open-commit')}
            callback={() => openCommitDialog()}
          />
          <Command
            command={commandName('create-repository')}
            callback={() => openCreateDialog()}
          />
          <Command
            command={commandName('view-unstaged-changes-for-current-file')}
            callback={viewUnstagedChangesForCurrentFile}
          />
          <Command
            command={commandName('view-staged-changes-for-current-file')}
            callback={viewStagedChangesForCurrentFile}
          />
          <Command
            command={commandName('close-all-diff-views')}
            callback={destroyFilePatchPaneItems}
          />
          <Command
            command={commandName('close-empty-diff-views')}
            callback={destroyEmptyFilePatchPaneItems}
          />
        </Commands>

        <Show when={canPublish()}>
          <Commands target="atom-workspace">
            <Command
              command={commandName('publish-repository')}
              callback={() => openPublishDialog(props.repository)}
            />
          </Commands>
        </Show>
      </>

      {/* STATUS BAR */}
      <StatusBar
        class="github-StatusBarTileController"
        statusBar={props.statusBar}
        onConsumeStatusBar={onConsumeStatusBar}
      >
        <StatusBarTileController
          repository={props.repository}
          toggleGitTab={gitTabTracker.toggle}
          toggleGithubTab={githubTabTracker.toggle}
        />
      </StatusBar>

      {/* PANE ITEMS */}

      <>
        <PaneItemHost type={GitTabItem}>
          {(item) => (
            <GitTabItemView
              item={item}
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
          )}
        </PaneItemHost>

        <PaneItemHost type={GithubTabItem}>
          {(item) => (
            <GithubTabItemView
              item={item}
              repository={props.repository}
              loginModel={props.loginModel}
              currentWorkDir={props.currentWorkDir}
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
        </PaneItemHost>

        {/* A file diff view. */}
        <PaneItemHost type={ChangedFileItem}>
          {(item) => (
            <ChangedFileItemView
              item={item}
              workdirContextPool={props.workdirContextPool}
              discardLines={discardLines}
              undoLastDiscard={undoLastDiscard}
              surfaceFileAtPath={surfaceFromFileAtPath}
            />
          )}
        </PaneItemHost>

        {/* Commit preview. */}
        <PaneItemHost type={CommitPreviewItem}>
          {(item) => (
            <CommitPreviewItemView
              item={item}
              workdirContextPool={props.workdirContextPool}
              discardLines={discardLines}
              undoLastDiscard={undoLastDiscard}
              surfaceToCommitPreviewButton={surfaceToCommitPreviewButton}
            />
          )}
        </PaneItemHost>

        {/* Commit detail. */}
        <PaneItemHost type={CommitDetailItem}>
          {(item) => (
            <CommitDetailItemView
              item={item}
              workdirContextPool={props.workdirContextPool}
              surfaceCommit={surfaceToRecentCommit}
            />
          )}
        </PaneItemHost>

        {/* Issue/PR detail. */}
        <PaneItemHost type={IssueishDetailItem}>
          {(item) => (
            <IssueishDetailItemView
              item={item}
              workdirContextPool={props.workdirContextPool}
              loginModel={props.loginModel}
            />
          )}
        </PaneItemHost>

        {/* Reviews. */}
        <PaneItemHost type={ReviewsItem}>
          {(item) => (
            <ReviewsItemView
              item={item}
              workdirContextPool={props.workdirContextPool}
              loginModel={props.loginModel}
            />
          )}
        </PaneItemHost>

        {/* Timings. */}
        <PaneItemHost type={GitTimingsItem}>
          {() => <GitTimingsView.View />}
        </PaneItemHost>

        {/* Cache. */}
        {/* <PaneItem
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
        request={currentDialogRequest()}
      />
      <Show when={props.repository}>
        <RepositoryConflictController
          repository={props.repository}
          resolutionProgress={props.resolutionProgress}
          refreshResolutionProgress={refreshResolutionProgress}
        />
        <CommentDecorationsContainer
          localRepository={props.repository}
          loginModel={props.loginModel}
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

  /** The tracked item, if it exists. Both dock items are `BasePaneItem`s. */
  getComponent() {
    return this.getItem() as any;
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
