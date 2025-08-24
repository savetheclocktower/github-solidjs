'use strict';

var web = require('../../web-A_fTijwr.js');
var atom = require('atom');
var index$1 = require('../../index-Bd1Ept0Z.js');
var index = require('../../index-Cpnpdtc7.js');
var path = require('path');
var solid = require('../../solid-z-Hc6QoT.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_atom_paneItem = require('../atom/pane-item.js');
var lib_atom_statusBar = require('../atom/status-bar.js');
var lib_models_conflicts_conflict = require('../models/conflicts/conflict.js');
var lib_models_endpoint = require('../models/endpoint.js');
var lib_containers_commentDecorationsContainer = require('../containers/comment-decorations-container.js');
var lib_compositeGitStrategy = require('../../git-shell-out-strategy-Chrx3bGS.js');
var lib_atom_atomTextEditor = require('../../helpers-DimZuspN.js');
var lib_items_commitDetailItem = require('../items/commit-detail-item.js');
var lib_items_commitPreviewItem = require('../items/commit-preview-item.js');
var lib_items_gitTabItem = require('../items/git-tab-item.js');
var lib_items_githubTabItem = require('../items/github-tab-item.js');
var relayNetworkLayerManager = require('../../relay-network-layer-manager-C6l7tjqR.js');
var lib_views_createDialog = require('../views/create-dialog.js');
var lib_views_gitTimingsView = require('../views/git-timings-view.js');
var lib_views_observeModel = require('../views/observe-model.js');
var lib_views_openCommitDialog = require('../views/open-commit-dialog.js');
var lib_views_openIssueishDialog = require('../views/open-issueish-dialog.js');
var lib_controllers_dialogsController = require('./dialogs-controller.js');
var lib_controllers_repositoryConflictController = require('./repository-conflict-controller.js');
var lib_controllers_statusBarTileController = require('./status-bar-tile-controller.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../../event-kit-C8-2dERA.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('os');
require('events');
require('../views/loading-view.js');
require('../models/author.js');
require('../../index-Br9Te2i6.js');
require('../atom/octicon.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../containers/commit-detail-container.js');
require('./commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../models/model-observer.js');
require('../items/issueish-detail-item.js');
require('../models/patch/file.js');
require('../models/patch/patch-buffer.js');
require('../models/conflicts/banner.js');
require('../models/conflicts/marker-tools.js');
require('../models/conflicts/parser/index.js');
require('../models/conflicts/parser/noop-visitor.js');
require('../models/conflicts/position.js');
require('../models/conflicts/parser/adapter.js');
require('../models/conflicts/separator.js');
require('../models/conflicts/side.js');
require('../models/conflicts/source.js');
require('../../index-CIp3_uWr.js');
require('electron');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../worker-manager.js');
require('querystring');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/repository-states/cache/keys.js');
require('../containers/commit-preview-container.js');
require('./commit-preview-controller.js');
require('../containers/git-tab-container.js');
require('./git-tab-controller.js');
require('../views/git-tab-view.js');
require('../views/staging-view.js');
require('../models/composite-list-selection.js');
require('../models/list-selection.js');
require('../models/conflicts/resolution-progress.js');
require('../views/file-patch-list-item-view.js');
require('../views/merge-conflict-list-item-view.js');
require('../views/git-identity-view.js');
require('./git-tab-header-controller.js');
require('../views/git-tab-header-view.js');
require('./commit-controller.js');
require('../hooks/use-is-active-pane-item.js');
require('../views/commit-view.js');
require('./recent-commits-controller.js');
require('../views/recent-commits-view.js');
require('../views/time-ago.js');
require('../models/user-store.js');
require('../shared/keytar-strategy.js');
require('../containers/github-tab-container.js');
require('../containers/create-dialog-container.js');
require('../mutations/create-repository.js');
require('../views/dialog-view.js');
require('../atom/panel.js');
require('../views/tabbable.js');
require('../../tab-group-CL6j4xG9.js');
require('../views/credential-dialog.js');
require('./editor-conflict-controller.js');
require('../../compare-sets-DSk7FK18.js');
require('./conflict-controller.js');
require('../views/branch-view.js');
require('../views/changed-files-count-view.js');
require('../views/push-pull-view.js');

function _interopNamespaceDefault(e) {
    var n = Object.create(null);
    if (e) {
        Object.keys(e).forEach(function (k) {
            if (k !== 'default') {
                var d = Object.getOwnPropertyDescriptor(e, k);
                Object.defineProperty(n, k, d.get ? d : {
                    enumerable: true,
                    get: function () { return e[k]; }
                });
            }
        });
    }
    n.default = e;
    return Object.freeze(n);
}

var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);

/** no operation */
const noop = (() => void 0);

// packages/logger/src/server.ts
var debugComputation = noop;

var _tmpl$ = /*#__PURE__*/web.template(`<span>`);
function RootController(props) {
  let tag = Math.random();
  console.error(tag, '[RootController] at', performance.now(), 'props', props);
  // const [dialogRequest, setDialogRequest] = createSignal<AbstractDialogRequest>(DialogRequests.null);
  let currentDialogRequest = lib_controllers_dialogsController.DialogRequests.null;
  const gitTabTracker = new TabTracker('git', {
    uri: lib_items_gitTabItem.buildURI(),
    getWorkspace: () => props.workspace
  });
  const githubTabTracker = new TabTracker('github', {
    uri: lib_items_githubTabItem.buildURI(),
    getWorkspace: () => props.workspace
  });
  const subscriptions = new atom.CompositeDisposable(props.repository.onPullError(gitTabTracker.ensureVisible));
  solid.onCleanup(() => subscriptions.dispose());
  const fetchData = async repository => {
    return await index.pProps({
      isPublishable: repository.isPublishable,
      remotes: repository.getRemotes()
    });
  };
  // // TEMP
  // const [repository, setRepository] = createSignal(props.repository);
  // TEMP
  solid.createEffect(() => debugComputation());
  const closeDialog = () => currentDialogRequest = lib_controllers_dialogsController.DialogRequests.null;
  const openInitializeDialog = async (dirPath = undefined) => {
    if (!dirPath) {
      // A project can have multiple roots. Start by favoring the root that
      // contains the path of the buffer in current editor.
      const activeEditor = props.workspace.getActiveTextEditor();
      if (activeEditor && activeEditor.getPath()) {
        const [projectPath] = props.project.relativizePath(activeEditor.getPath());
        if (projectPath) dirPath = projectPath;
      }
    }
    if (!dirPath) {
      // If that fails, loop through the project directories and choose the
      // first one that doesn't have a git repo.
      const directories = props.project.getDirectories();
      const withRepositories = await Promise.all(directories.map(async d => [d, await props.project.repositoryForDirectory(d)]));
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
    let dialogRequest = lib_controllers_dialogsController.DialogRequests.init({
      dirPath: dirPath
    });
    dialogRequest.onProgressingAccept(async chosenPath => {
      await props.initialize(chosenPath);
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    currentDialogRequest = dialogRequest;
  };
  const openCloneDialog = (opts = {}) => {
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.clone(opts);
    dialogRequest.onProgressingAccept(async (url, chosenPath) => {
      await props.clone(url, chosenPath);
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    currentDialogRequest = dialogRequest;
  };
  // TODO: This needs to be exposed to outside code. Figure out how.
  const openCredentialsDialog = query => {
    return new Promise((resolve, reject) => {
      const dialogRequest = lib_controllers_dialogsController.DialogRequests.credential(query);
      dialogRequest.onProgressingAccept(result => {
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
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.issueish();
    dialogRequest.onProgressingAccept(async url => {
      let workdir = props.repository.getWorkingDirectoryPath() ?? '';
      await lib_views_openIssueishDialog.openIssueishItem(url, {
        workspace: props.workspace,
        workdir
      });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    currentDialogRequest = dialogRequest;
  };
  const openCommitDialog = () => {
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.commit();
    dialogRequest.onProgressingAccept(async ref => {
      await lib_views_openCommitDialog.openCommitDetailItem(ref, {
        workspace: props.workspace,
        repository: props.repository
      });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    currentDialogRequest = dialogRequest;
  };
  const openCreateDialog = () => {
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.create();
    dialogRequest.onProgressingAccept(async result => {
      const dotcom = lib_models_endpoint.getEndpoint('github.com');
      const relayEnvironment = relayNetworkLayerManager.RelayNetworkLayerManager.getEnvironmentForHost(dotcom);
      await lib_views_createDialog.createRepository(result, {
        clone: props.clone,
        relayEnvironment
      });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    currentDialogRequest = dialogRequest;
  };
  const openPublishDialog = repository => {
    let workdir = repository.getWorkingDirectoryPath();
    if (!workdir) return;
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.publish({
      localDir: workdir
    });
    dialogRequest.onProgressingAccept(async result => {
      const dotcom = lib_models_endpoint.getEndpoint('github.com');
      const relayEnvironment = relayNetworkLayerManager.RelayNetworkLayerManager.getEnvironmentForHost(dotcom);
      await lib_views_createDialog.publishRepository(result, {
        repository,
        relayEnvironment
      });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    currentDialogRequest = dialogRequest;
  };
  const toggleCommitPreviewItem = () => {
    let workdir = props.repository.getWorkingDirectoryPath();
    return props.workspace.toggle(lib_items_commitPreviewItem.buildURI(workdir ?? ''));
  };
  const showWaterfallDiagnostics = () => {
    // props.workspace.open(GitTimings.buildURI());
  };
  const showCacheDiagnostics = () => {
    // props.workspace.open(GitCache.buildURI());
  };
  const surfaceFromFileAtPath = (filePath, stagingStatus) => {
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
    lib_atom_atomTextEditor.destroyFilePatchPaneItems({
      onlyStaged: false
    }, props.workspace);
  };
  const destroyEmptyFilePatchPaneItems = () => {
    lib_atom_atomTextEditor.destroyEmptyFilePatchPaneItems(props.workspace);
  };
  const quietlySelectItem = (filePath, stagingStatus) => {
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
  const viewChangesForCurrentFile = async stagingStatus => {
    const editor = props.workspace.getActiveTextEditor();
    let editorPath = editor?.getPath();
    if (!editor || !editorPath) return;
    const absFilePath = await index$1.libExports.realpath(editorPath);
    const repoPath = props.repository.getWorkingDirectoryPath();
    if (repoPath === null) {
      // const [projectPath] = props.project.relativizePath(editorPath);
      const notification = props.notificationManager.addInfo("Hmm, there's nothing to compare this file to", {
        description: 'You can create a Git repository to track changes to the files in your project.',
        dismissable: true,
        buttons: [{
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
        }]
      });
      return;
    }
    if (absFilePath.startsWith(repoPath)) {
      const filePath = absFilePath.slice(repoPath.length + 1);
      quietlySelectItem(filePath, stagingStatus);
      const splitDirection = props.config.get('github.viewChangesForCurrentFileDiffPaneSplitDirection');
      const pane = props.workspace.getActivePane();
      if (splitDirection === 'right') {
        pane.splitRight();
      } else if (splitDirection === 'down') {
        pane.splitDown();
      }
      const item = await props.workspace.open(lib_atom_atomTextEditor.ChangedFileItemObj.buildURI(filePath, repoPath, stagingStatus), {
        pending: true,
        activatePane: true,
        activateItem: true
      });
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
  const openFiles = (filePaths, repository = props.repository) => {
    let workdirPath = repository.getWorkingDirectoryPath();
    if (!workdirPath) throw new Error('No workdir');
    let promises = filePaths.map(filePath => {
      let absolutePath = path__namespace.join(workdirPath, filePath);
      return props.workspace.open(absolutePath, {
        pending: filePaths.length === 1
      });
    });
    return Promise.all(promises);
  };
  const getUnsavedFiles = (filePaths, workdirPath) => {
    const isModifiedByPath = new Map();
    props.workspace.getTextEditors().forEach(editor => {
      isModifiedByPath.set(editor.getPath(), editor.isModified());
    });
    return filePaths.filter(filePath => {
      const absFilePath = path__namespace.join(workdirPath, filePath);
      return isModifiedByPath.get(absFilePath);
    });
  };
  const ensureNoUnsavedFiles = (filePaths, message, workdirPath = props.repository.getWorkingDirectoryPath()) => {
    if (!workdirPath) return true;
    const unsavedFiles = getUnsavedFiles(filePaths, workdirPath).map(filePath => `\`${filePath}\``).join('<br>');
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
  const discardWorkDirChangesForPaths = async filePaths => {
    const destructiveAction = () => {
      return props.repository.discardWorkDirChangesForPaths(filePaths);
    };
    await props.repository.storeBeforeAndAfterBlobs(filePaths, () => ensureNoUnsavedFiles(filePaths, 'Cannot discard changes in selected files.'), destructiveAction);
  };
  const discardLines = async (multiFilePatch, lines, repository = props.repository) => {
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
    return await repository.storeBeforeAndAfterBlobs([filePath], () => ensureNoUnsavedFiles([filePath], 'Cannot discard lines.', repository.getWorkingDirectoryPath()), destructiveAction, filePath);
  };
  const getFilePathsForLastDiscard = (partialDiscardFilePath = null) => {
    if (partialDiscardFilePath) {
      let lastSnapshot = props.repository.getLastHistorySnapshots(partialDiscardFilePath);
      if (!lastSnapshot) return [];
      return [lastSnapshot.filePath];
    } else {
      let lastSnapshots = props.repository.getLastHistorySnapshots(null);
      return lastSnapshots.map(snapshot => snapshot.filePath);
    }
  };
  const undoLastDiscard = async (partialDiscardFilePath = null, repository = props.repository) => {
    const filePaths = getFilePathsForLastDiscard(partialDiscardFilePath);
    try {
      const results = await repository.restoreLastDiscardInTempFiles(() => ensureNoUnsavedFiles(filePaths, 'Cannot undo last discard.'), partialDiscardFilePath);
      // @ts-ignore TODO: Fix models.
      if (results.length === 0) return;
      await proceedOrPromptBasedOnResults(results, partialDiscardFilePath);
    } catch (e) {
      if (!lib_compositeGitStrategy.GitError.is(e)) {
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
  const proceedOrPromptBasedOnResults = async (results, partialDiscardFilePath = null) => {
    const conflicts = results.filter(({
      conflict
    }) => conflict);
    if (conflicts.length === 0) {
      await proceedWithLastDiscardUndo(results, partialDiscardFilePath);
    } else {
      await promptAboutConflicts(results, conflicts, partialDiscardFilePath);
    }
  };
  const promptAboutConflicts = async (results, conflicts, partialDiscardFilePath = null) => {
    const conflictedFiles = conflicts.map(({
      filePath
    }) => `\t${filePath}`).join('\n');
    const choice = props.confirm({
      message: 'Undoing will result in conflicts...',
      detailedMessage: `for the following files:\n${conflictedFiles}\n` + 'Would you like to apply the changes with merge conflict markers, ' + 'or open the text with merge conflict markers in a new file?',
      buttons: ['Merge with conflict markers', 'Open in new file', 'Cancel']
    });
    // @ts-ignore Update @pulsar-edit/types
    if (choice === 0) {
      await proceedWithLastDiscardUndo(results, partialDiscardFilePath);
      // @ts-ignore Update @pulsar-edit/types
    } else if (choice === 1) {
      await openConflictsInNewEditors(conflicts.map(({
        resultPath
      }) => resultPath));
    }
  };
  const cleanUpHistoryForFilePaths = (filePaths, partialDiscardFilePath = null) => {
    props.repository.clearDiscardHistory(partialDiscardFilePath);
    const filePathsStr = filePaths.map(filePath => `\`${filePath}\``).join('<br>');
    props.notificationManager.addError('Discard history has expired.', {
      description: `Cannot undo discard for<br>${filePathsStr}<br>Stale discard history has been deleted.`,
      dismissable: true
    });
  };
  const proceedWithLastDiscardUndo = async (results, partialDiscardFilePath = null) => {
    const promises = results.map(async result => {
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
      const absFilePath = path__namespace.join(workdirPath, filePath);
      if (deleted && resultPath === null) {
        await index$1.libExports.remove(absFilePath);
      } else {
        await index$1.libExports.copy(resultPath, absFilePath);
      }
      if (!currentSha) {
        throw new Error('Missing currentSha');
      }
      if (conflict) {
        await props.repository.writeMergeConflictToIndex(filePath, commonBaseSha, currentSha, theirsSha);
      }
    });
    await Promise.all(promises);
    // @ts-ignore Fix models.
    await props.repository.popDiscardHistory(partialDiscardFilePath);
  };
  const openConflictsInNewEditors = async resultPaths => {
    const editorPromises = resultPaths.map(resultPath => {
      return props.workspace.open(resultPath);
    });
    return await Promise.all(editorPromises);
  };
  // TODO
  const reportRelayError = (friendlyMessage, err) => {
    const opts = {
      dismissable: true
    };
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
      opts.detail = err.errors.map(e => e.message).join('\n');
    } else {
      opts.detail = err.stack;
    }
    props.notificationManager.addError(friendlyMessage, opts);
  };
  /**
   * Asynchronously count the conflict markers present in the file specified by
   * the full path.
   */
  const refreshResolutionProgress = fullPath => {
    const readStream = index$1.libExports.createReadStream(fullPath, {
      encoding: 'utf8'
    });
    return lib_models_conflicts_conflict.default.countFromStream(readStream).then(count => {
      props.resolutionProgress.reportMarkerCount(fullPath, count);
    });
  };
  const openTabs = async () => {
    if (props.startOpen) {
      await Promise.all([gitTabTracker.ensureRendered()
      // githubTabTracker.ensureRendered()
      ]);
    }
    if (props.startRevealed) {
      console.error('start revealed!');
      let uris = [lib_items_gitTabItem.buildURI()
      // GitHubTabItem.buildURI()
      ];
      let docks = new Set(uris.map(uri => props.workspace.paneContainerForURI(uri)).filter(container => isDock(container)));
      for (let dock of docks) dock.show();
    }
  };
  const clearGithubToken = () => {
    props.loginModel.removeToken('https://api.github.com');
  };
  const [rendered, setRendered] = solid.createSignal(false);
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
  solid.createEffect(() => {
    if (!rendered()) return;
    openTabs();
  });
  solid.createEffect(solid.on(() => props.repository, (cur, prev) => {
    console.error('[RootController] props.repository MIRACULOUSLY changed from', prev, 'to', cur, 'at', performance.now());
  }));
  solid.createEffect(() => {
    console.error('[RootController] props.repository MUNDANELY changed to', props.repository);
  });
  solid.createEffect(() => {
    console.error('[RootController] props.repository __actually changed__ to', props.repository, props.repository.state, 'at', performance.now());
    subscriptions.add(props.repository.onDidChangeState(({
      to
    }) => {
      console.log('[RootController] repository state changed to…', to);
      setRepositoryState(to);
    }));
  });
  const [repositoryState, setRepositoryState] = solid.createSignal(props.repository.state);
  const getCurrentWorkDirs = () => {
    return props.workdirContextPool.getCurrentWorkDirs();
  };
  const onDidChangeWorkDirs = callback => {
    return props.workdirContextPool.onDidChangePoolContexts(callback);
  };
  const onConsumeStatusBar = _statusBar => {
    // statusBar?.disableGitInfoTile?.();
  };
  console.error(tag, '[RootController] About to return JSX!', performance.now());
  return [[solid.createComponent(lib_atom_commands.default, {
    get registry() {
      return props.commands;
    },
    target: "atom-workspace",
    get children() {
      return [solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:toggle-commit-preview",
        callback: toggleCommitPreviewItem
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:logout",
        callback: clearGithubToken
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:show-waterfall-diagnostics",
        callback: showWaterfallDiagnostics
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:show-cache-diagnostics",
        callback: showCacheDiagnostics
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:toggle-git-tab",
        get callback() {
          return gitTabTracker.toggle;
        }
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:toggle-git-tab-focus",
        get callback() {
          return gitTabTracker.toggleFocus;
        }
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:toggle-github-tab",
        get callback() {
          return githubTabTracker.toggle;
        }
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:toggle-github-tab-focus",
        get callback() {
          return githubTabTracker.toggleFocus;
        }
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:initialize",
        callback: () => openInitializeDialog()
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:clone",
        callback: () => openCloneDialog()
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:open-issue-or-pull-request",
        callback: () => openIssueishDialog()
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:open-commit",
        callback: () => openCommitDialog()
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:create-repository",
        callback: () => openCreateDialog()
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:view-unstaged-changes-for-current-file",
        callback: viewUnstagedChangesForCurrentFile
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:view-staged-changes-for-current-file",
        callback: viewStagedChangesForCurrentFile
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:close-all-diff-views",
        callback: destroyFilePatchPaneItems
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:close-empty-diff-views",
        callback: destroyEmptyFilePatchPaneItems
      })];
    }
  }), solid.createComponent(lib_views_observeModel, {
    get model() {
      return props.repository;
    },
    fetchData: fetchData,
    children: data => {
      if (!data || !data.isPublishable || !data.remotes.filter(r => r.isGithubRepo()).isEmpty()) {
        return null;
      }
      return (// @ts-ignore Will fix in @pulsar-edit/types
        solid.createComponent(lib_atom_commands.default, {
          get registry() {
            return props.commands;
          },
          target: "atom-workspace",
          get children() {
            return solid.createComponent(lib_atom_commands.Command, {
              command: "github-solidjs:publish-repository",
              callback: () => openPublishDialog(props.repository)
            });
          }
        })
      );
    }
  })], solid.createComponent(lib_atom_statusBar, {
    "class": "github-StatusBarTileController",
    get statusBar() {
      return props.statusBar;
    },
    onConsumeStatusBar: onConsumeStatusBar,
    get children() {
      return solid.createComponent(lib_controllers_statusBarTileController, {
        get workspace() {
          return props.workspace;
        },
        get repository() {
          return props.repository;
        },
        get commands() {
          return props.commands;
        },
        get notificationManager() {
          return props.notificationManager;
        },
        get tooltips() {
          return props.tooltips;
        },
        get confirm() {
          return props.confirm;
        },
        get toggleGitTab() {
          return gitTabTracker.toggle;
        },
        get toggleGithubTab() {
          return githubTabTracker.toggle;
        }
      });
    }
  }), [solid.createComponent(lib_atom_paneItem.default, {
    get overrides() {
      return lib_items_gitTabItem.OVERRIDES;
    },
    get workspace() {
      return props.workspace;
    },
    get uriPattern() {
      return lib_items_gitTabItem.URI_PATTERN;
    },
    "class": "github-Git-root",
    get children() {
      return solid.createComponent(lib_items_gitTabItem.View, {
        get workspace() {
          return props.workspace;
        },
        get commands() {
          return props.commands;
        },
        get notificationManager() {
          return props.notificationManager;
        },
        get tooltips() {
          return props.tooltips;
        },
        get grammars() {
          return props.grammars;
        },
        get project() {
          return props.project;
        },
        get confirm() {
          return props.confirm;
        },
        get config() {
          return props.config;
        },
        get repository() {
          return props.repository;
        },
        get repositoryState() {
          return repositoryState();
        },
        get loginModel() {
          return props.loginModel;
        },
        get contextLocked() {
          return props.contextLocked;
        },
        get resolutionProgress() {
          return props.resolutionProgress;
        },
        get changeWorkingDirectory() {
          return props.changeWorkingDirectory;
        },
        get setContextLock() {
          return props.setContextLock;
        },
        openInitializeDialog: openInitializeDialog,
        get ensureGitTab() {
          return gitTabTracker.ensureVisible;
        },
        openFiles: openFiles,
        discardWorkDirChangesForPaths: discardWorkDirChangesForPaths,
        undoLastDiscard: undoLastDiscard,
        refreshResolutionProgress: refreshResolutionProgress,
        get currentWorkDir() {
          return props.currentWorkDir;
        },
        getCurrentWorkDirs: getCurrentWorkDirs,
        onDidChangeWorkDirs: onDidChangeWorkDirs
      });
    }
  }), solid.createComponent(lib_atom_paneItem.default, {
    get workspace() {
      return props.workspace;
    },
    get overrides() {
      return lib_atom_atomTextEditor.ChangedFileItemObj.OVERRIDES;
    },
    get uriPattern() {
      return lib_atom_atomTextEditor.ChangedFileItemObj.URI_PATTERN;
    },
    get children() {
      return solid.createComponent(lib_atom_atomTextEditor.ChangedFileItemObj.View, {
        get workdirContextPool() {
          return props.workdirContextPool;
        },
        get tooltips() {
          return props.tooltips;
        },
        get commands() {
          return props.commands;
        },
        get keymaps() {
          return props.keymaps;
        },
        get workspace() {
          return props.workspace;
        },
        get config() {
          return props.config;
        },
        discardLines: discardLines,
        undoLastDiscard: undoLastDiscard,
        surfaceFileAtPath: surfaceFromFileAtPath
      });
    }
  }), solid.createComponent(lib_atom_paneItem.default, {
    get workspace() {
      return props.workspace;
    },
    get uriPattern() {
      return lib_items_commitPreviewItem.URI_PATTERN;
    },
    "class": "github-CommitPreview-root",
    get children() {
      return solid.createComponent(lib_items_commitPreviewItem.View, {
        get workdirContextPool() {
          return props.workdirContextPool;
        },
        get workspace() {
          return props.workspace;
        },
        get commands() {
          return props.commands;
        },
        get keymaps() {
          return props.keymaps;
        },
        get tooltips() {
          return props.tooltips;
        },
        get config() {
          return props.config;
        },
        discardLines: discardLines,
        undoLastDiscard: undoLastDiscard,
        surfaceToCommitPreviewButton: surfaceToCommitPreviewButton
      });
    }
  }), solid.createComponent(lib_atom_paneItem.default, {
    get workspace() {
      return props.workspace;
    },
    get uriPattern() {
      return lib_items_commitDetailItem.URI_PATTERN;
    },
    "class": "github-CommitDetail-root",
    get children() {
      return solid.createComponent(lib_items_commitDetailItem.View, {
        get workdirContextPool() {
          return props.workdirContextPool;
        },
        get workspace() {
          return props.workspace;
        },
        get commands() {
          return props.commands;
        },
        get keymaps() {
          return props.keymaps;
        },
        get tooltips() {
          return props.tooltips;
        },
        get config() {
          return props.config;
        },
        surfaceCommit: surfaceToRecentCommit
      });
    }
  }), solid.createComponent(lib_atom_paneItem.default, {
    get workspace() {
      return props.workspace;
    },
    get uriPattern() {
      return lib_views_gitTimingsView.default.URI_PATTERN;
    },
    get children() {
      return solid.createComponent(lib_views_gitTimingsView.default.View, {});
    }
  })], solid.createComponent(lib_controllers_dialogsController.default, {
    get loginModel() {
      return props.loginModel;
    },
    get currentWindow() {
      return props.currentWindow;
    },
    get workspace() {
      return props.workspace;
    },
    get commands() {
      return props.commands;
    },
    get config() {
      return props.config;
    },
    request: currentDialogRequest
  }), solid.createComponent(solid.Show, {
    get when() {
      return props.repository;
    },
    get children() {
      return [solid.createComponent(lib_controllers_repositoryConflictController, {
        get workspace() {
          return props.workspace;
        },
        get config() {
          return props.config;
        },
        get repository() {
          return props.repository;
        },
        get resolutionProgress() {
          return props.resolutionProgress;
        },
        refreshResolutionProgress: refreshResolutionProgress,
        get commands() {
          return props.commands;
        }
      }), solid.createComponent(lib_containers_commentDecorationsContainer, {
        get workspace() {
          return props.workspace;
        },
        get commands() {
          return props.commands;
        },
        get localRepository() {
          return props.repository;
        },
        get loginModel() {
          return props.loginModel;
        },
        reportRelayError: reportRelayError
      })];
    }
  }), (() => {
    var _el$ = _tmpl$();
    web.use(_node => setRendered(true), _el$);
    return _el$;
  })()];
}
class TabTracker {
  constructor(name, {
    getWorkspace,
    uri
  }) {
    lib_atom_atomTextEditor.autobind(this, 'toggle', 'toggleFocus', 'ensureVisible');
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
      let workspaceOrCenter = this.getWorkspace();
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
    return paneItem.getRealItem?.() ?? null;
  }
  getDOMElement() {
    const paneItem = this.getItem();
    if (!paneItem) return null;
    return paneItem.getElement?.() ?? null;
  }
  isRendered() {
    return !!this.getWorkspace().paneForURI(this.uri);
  }
  isVisible() {
    const workspace = this.getWorkspace();
    return workspace.getPaneContainers().filter(c => c === workspace.getCenter() || isDock(c) && c.isVisible()).some(container => container.getPanes().some(pane => {
      const item = pane.getActiveItem();
      return item && item.getURI?.() === this.uri;
    }));
  }
  hasFocus() {
    const root = this.getDOMElement();
    return root?.contains(document.activeElement) ?? false;
  }
}
function isDock(item) {
  return typeof item.show === 'function';
}

module.exports = RootController;
