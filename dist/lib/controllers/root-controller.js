'use strict';

var web = require('../../web.js');
var index = require('../../index.js');
var index$1 = require('../../index4.js');
var path = require('path');
var solid = require('../../solid.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_atom_paneItemHost = require('../atom/pane-item-host.js');
var lib_atom_statusBar = require('../atom/status-bar.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_models_conflicts_conflict = require('../models/conflicts/conflict.js');
var lib_models_endpoint = require('../models/endpoint.js');
var lib_containers_commentDecorationsContainer = require('../containers/comment-decorations-container.js');
var lib_compositeGitStrategy = require('../../git-shell-out-strategy.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_items_changedFileItem = require('../items/changed-file-item.js');
var lib_items_changedFileItemView = require('../items/changed-file-item-view.js');
var lib_items_commitDetailItem = require('../items/commit-detail-item.js');
var lib_items_commitDetailItemView = require('../items/commit-detail-item-view.js');
var lib_items_commitPreviewItem = require('../items/commit-preview-item.js');
var lib_items_commitPreviewItemView = require('../items/commit-preview-item-view.js');
var lib_items_gitTabItem = require('../items/git-tab-item.js');
var lib_items_gitTabItemView = require('../items/git-tab-item-view.js');
var lib_items_gitTimingsItem = require('../items/git-timings-item.js');
var lib_items_githubTabItem = require('../items/github-tab-item.js');
var lib_items_githubTabItemView = require('../items/github-tab-item-view.js');
var lib_items_issueishDetailItem = require('../items/issueish-detail-item.js');
var lib_items_issueishDetailItemView = require('../items/issueish-detail-item-view.js');
var lib_items_reviewsItem = require('../items/reviews-item.js');
var lib_items_reviewsItemView = require('../items/reviews-item-view.js');
var lib_packageConfig = require('../package-config.js');
var lib_utils_console = require('../../console.js');
var lib_views_createDialog = require('../views/create-dialog.js');
var lib_views_gitTimingsView = require('../views/git-timings-view.js');
var lib_views_openCommitDialog = require('../views/open-commit-dialog.js');
var lib_views_openIssueishDialog = require('../views/open-issueish-dialog.js');
var lib_controllers_dialogsController = require('./dialogs-controller.js');
var lib_controllers_repositoryConflictController = require('./repository-conflict-controller.js');
var lib_controllers_statusBarTileController = require('./status-bar-tile-controller.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../../event-kit.js');
require('../models/conflicts/banner.js');
require('../models/conflicts/marker-tools.js');
require('../models/conflicts/parser/index.js');
require('../models/conflicts/position.js');
require('../models/conflicts/parser/noop-visitor.js');
require('../models/conflicts/parser/adapter.js');
require('../models/conflicts/separator.js');
require('../models/conflicts/side.js');
require('../models/conflicts/source.js');
require('../../index3.js');
require('./comment-decorations-controller.js');
require('atom');
require('../atom/gutter.js');
require('../atom/atom-text-editor.js');
require('../models/pull-request-checkout.js');
require('./editor-comment-decorations-controller.js');
require('../atom/decoration.js');
require('../../index2.js');
require('../../marker.js');
require('../models/comment-position.js');
require('crypto');
require('whats-my-line');
require('../models/patch/file.js');
require('./comment-gutter-decoration-controller.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../hooks/use-comment-translations.js');
require('../hooks/use-github-client.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
require('../atom/octicon.js');
require('../queries/keys.js');
require('../containers/aggregated-reviews-container.js');
require('../accumulators/review-comments-accumulator.js');
require('./emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../atom/tooltip.js');
require('./reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/review-summaries-accumulator.js');
require('../../moment.js');
require('../accumulators/review-threads-accumulator.js');
require('../containers/pr-patch-container.js');
require('what-the-diff');
require('../models/patch/builder.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/patch/filter.js');
require('@electron/remote');
require('dugite');
require('os');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../models/author.js');
require('../worker-manager.js');
require('electron');
require('querystring');
require('events');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/repository-states/cache/keys.js');
require('../containers/changed-file-container.js');
require('./changed-file-controller.js');
require('./multi-file-patch-controller.js');
require('../views/multi-file-patch-view.js');
require('../hooks/use-config.js');
require('../views/file-patch-header-view.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../views/hunk-header-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');
require('../hooks/use-workdir-repository.js');
require('../containers/commit-detail-container.js');
require('./commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index5.js');
require('../containers/commit-preview-container.js');
require('./commit-preview-controller.js');
require('../focusable-group.js');
require('../views/commit-view.js');
require('../../index6.js');
require('../views/co-author-form.js');
require('../views/recent-commits-view.js');
require('../views/time-ago.js');
require('../views/staging-view.js');
require('../models/composite-list-selection.js');
require('../models/list-selection.js');
require('../models/conflicts/resolution-progress.js');
require('../items/git-tab-item-context.js');
require('../views/file-patch-list-item-view.js');
require('../views/merge-conflict-list-item-view.js');
require('../containers/git-tab-container.js');
require('./git-tab-controller.js');
require('../hooks/use-mentionable-users.js');
require('../views/git-tab-view.js');
require('./commit-controller.js');
require('../hooks/use-is-active-pane-item.js');
require('./git-tab-header-controller.js');
require('../views/git-tab-header-view.js');
require('./recent-commits-controller.js');
require('../views/git-identity-view.js');
require('../containers/github-tab-container.js');
require('../models/operation-state-observer.js');
require('../models/refresher.js');
require('./github-tab-controller.js');
require('../views/github-tab-view.js');
require('../containers/github-tab-header-container.js');
require('./github-tab-header-controller.js');
require('../views/github-tab-header-view.js');
require('../containers/remote-container.js');
require('./remote-controller.js');
require('./issueish-searches-controller.js');
require('../models/search.js');
require('../containers/current-pull-request-container.js');
require('./issueish-list-controller.js');
require('../models/issueish.js');
require('../models/build-status.js');
require('../hooks/use-pr-checks.js');
require('../views/check-run-view.js');
require('../views/github-dotcom-markdown.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../views/issueish-link.js');
require('../views/check-suite-view.js');
require('../views/issueish-list-view.js');
require('../views/accordion.js');
require('../views/query-error-tile.js');
require('../views/status-donut-chart.js');
require('../views/donut-chart.js');
require('../views/create-pull-request-tile.js');
require('../containers/issueish-search-container.js');
require('../views/github-blank-nolocal.js');
require('../views/github-blank-noremote.js');
require('../views/github-blank-uninitialized.js');
require('../views/remote-selector-view.js');
require('../models/repository.js');
require('../action-pipeline.js');
require('../models/repository-states/absent.js');
require('../models/repository-states/absent-guess.js');
require('../models/repository-states/loading.js');
require('../models/repository-states/loading-guess.js');
require('../models/repository-states/cloning.js');
require('../models/repository-states/destroyed.js');
require('../models/repository-states/empty.js');
require('../models/repository-states/initializing.js');
require('../models/repository-states/present.js');
require('../models/discard-history.js');
require('../models/discard-history-stores.js');
require('../models/workspace-change-observer.js');
require('../models/event-logger.js');
require('../models/repository-states/too-large.js');
require('../containers/issueish-detail-container.js');
require('./issueish-detail-controller.js');
require('../views/issue-detail-view.js');
require('./issue-timeline-controller.js');
require('../views/timeline-items/cross-referenced-events-view.js');
require('../views/timeline-items/cross-referenced-event-view.js');
require('../views/issueish-badge.js');
require('../views/timeline-items/issue-comment-view.js');
require('../periodic-refresher.js');
require('../views/pr-detail-view.js');
require('./pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('./pr-timeline-controller.js');
require('../views/timeline-items/commit-comment-thread-view.js');
require('../views/timeline-items/commit-comment-view.js');
require('../views/timeline-items/commits-view.js');
require('../views/timeline-items/commit-view.js');
require('../views/timeline-items/head-ref-force-pushed-event-view.js');
require('../views/timeline-items/merged-event-view.js');
require('../views/timeline-items/pull-request-review-view.js');
require('../models/review-state.js');
require('../containers/pr-changed-files-container.js');
require('../views/checkout-button.js');
require('../views/issueish-timeline-view.js');
require('../views/pr-commits-view.js');
require('../views/pr-commit-view.js');
require('../views/pr-statuses-view.js');
require('../views/pr-status-context-view.js');
require('../views/reviews-footer-view.js');
require('../containers/reviews-container.js');
require('./reviews-controller.js');
require('../mutations/add-pr-review.js');
require('../mutations/add-pr-review-comment.js');
require('../mutations/delete-pr-review.js');
require('../mutations/resolve-review-thread.js');
require('../mutations/submit-pr-review.js');
require('../mutations/unresolve-review-thread.js');
require('../mutations/update-pr-review-comment.js');
require('../mutations/update-pr-review-summary.js');
require('../views/reviews-view.js');
require('../views/actionable-review-view.js');
require('../views/patch-preview-view.js');
require('../views/review-comment-view.js');
require('../hooks/use-github-login.js');
require('../containers/create-dialog-container.js');
require('./create-dialog-controller.js');
require('../views/create-dialog-view.js');
require('../tab-group.js');
require('../views/dialog-view.js');
require('../atom/panel.js');
require('../views/tabbable.js');
require('../views/directory-select.js');
require('../views/remote-configuration-view.js');
require('../views/repository-home-selection-view.js');
require('../views/clone-dialog.js');
require('../views/credential-dialog.js');
require('../views/init-dialog.js');
require('./editor-conflict-controller.js');
require('../../compare-sets.js');
require('./conflict-controller.js');
require('../views/branch-menu-view.js');
require('../views/branch-view.js');
require('../views/changed-files-count-view.js');
require('../views/github-tile-view.js');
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

var _tmpl$ = /*#__PURE__*/web.template(`<span>`);
const DEBUG = true;
new lib_utils_console.Console('[RootController]', {
  enabled: DEBUG
});
function RootController(props) {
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
  } = lib_atomEnvironment.useAtom();
  // const [dialogRequest, setDialogRequest] = createSignal<AbstractDialogRequest>(DialogRequests.null);
  const gitTabTracker = new TabTracker('git', {
    uri: lib_items_gitTabItem.buildURI(),
    getWorkspace: () => workspace
  });
  const githubTabTracker = new TabTracker('github', {
    uri: lib_items_githubTabItem.buildURI(),
    getWorkspace: () => workspace
  });
  // Whether to offer the "publish repository" command: the repository can be
  // published and has no GitHub remote yet. Refetched whenever it updates.
  const fetchPublishData = async repository => {
    return await index$1.pProps({
      isPublishable: repository.isPublishable,
      remotes: repository.getRemotes()
    });
  };
  const [publishData, {
    refetch: refetchPublishData
  }] = solid.createResource(() => props.repository, fetchPublishData);
  solid.createEffect(() => {
    const sub = props.repository.onDidUpdate(() => refetchPublishData());
    solid.onCleanup(() => sub.dispose());
  });
  const canPublish = () => {
    let data = publishData();
    return data?.isPublishable && data.remotes.filter(r => r.isGithubRepo()).isEmpty();
  };
  const closeDialog = () => setCurrentDialogRequest(lib_controllers_dialogsController.DialogRequests.null);
  const [currentDialogRequest, setCurrentDialogRequest] = solid.createSignal(lib_controllers_dialogsController.DialogRequests.null);
  const openInitializeDialog = async (dirPath = undefined) => {
    if (!dirPath) {
      // A project can have multiple roots. Start by favoring the root that
      // contains the path of the buffer in current editor.
      const activeEditor = workspace.getActiveTextEditor();
      if (activeEditor && activeEditor.getPath()) {
        const [projectPath] = project.relativizePath(activeEditor.getPath());
        if (projectPath) dirPath = projectPath;
      }
    }
    if (!dirPath) {
      // If that fails, loop through the project directories and choose the
      // first one that doesn't have a git repo.
      const directories = project.getDirectories();
      const withRepositories = await Promise.all(directories.map(async d => [d, await project.repositoryForDirectory(d)]));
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
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.init({
      dirPath: dirPath
    });
    dialogRequest.onProgressingAccept(async chosenPath => {
      await props.initialize(chosenPath, dialogRequest.signal);
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    setCurrentDialogRequest(dialogRequest);
  };
  const openCloneDialog = (opts = {}) => {
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.clone(opts);
    const clone = props.clone;
    dialogRequest.onProgressingAccept(async (url, chosenPath) => {
      await clone(url, chosenPath, undefined, dialogRequest.signal);
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    setCurrentDialogRequest(dialogRequest);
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
      setCurrentDialogRequest(dialogRequest);
    });
  };
  solid.createEffect(solid.on(() => props.registerCredentialsDialog, register => register(openCredentialsDialog)));
  const openIssueishDialog = () => {
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.issueish();
    const repo = props.repository;
    dialogRequest.onProgressingAccept(async url => {
      const workdir = repo.getWorkingDirectoryPath() ?? '';
      await lib_views_openIssueishDialog.useOpenIssueishItem(url, workdir);
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    setCurrentDialogRequest(dialogRequest);
  };
  const openCommitDialog = () => {
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.commit();
    const repository = props.repository;
    dialogRequest.onProgressingAccept(async ref => {
      await lib_views_openCommitDialog.useOpenCommitDetailItem(ref, repository);
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    setCurrentDialogRequest(dialogRequest);
  };
  const openCreateDialog = () => {
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.create();
    const clone = props.clone;
    dialogRequest.onProgressingAccept(async result => {
      lib_models_endpoint.getEndpoint('github.com');
      await lib_views_createDialog.createRepository(result, {
        clone
      });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    setCurrentDialogRequest(dialogRequest);
  };
  const openPublishDialog = repository => {
    const workdir = repository.getWorkingDirectoryPath();
    if (!workdir) return;
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.publish({
      localDir: workdir
    });
    dialogRequest.onProgressingAccept(async result => {
      lib_models_endpoint.getEndpoint('github.com');
      // const relayEnvironment =
      //   RelayNetworkLayerManager.getEnvironmentForHost(dotcom);
      await lib_views_createDialog.publishRepository(result, {
        repository
      });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    setCurrentDialogRequest(dialogRequest);
  };
  const toggleCommitPreviewItem = () => {
    const workdir = props.repository.getWorkingDirectoryPath();
    return workspace.toggle(lib_items_commitPreviewItem.buildURI(workdir ?? ''));
  };
  const showWaterfallDiagnostics = () => {
    // workspace.open(GitTimings.buildURI());
  };
  const showCacheDiagnostics = () => {
    // workspace.open(GitCache.buildURI());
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
    lib_helpers.destroyFilePatchPaneItems({
      onlyStaged: false
    }, workspace);
  };
  const destroyEmptyFilePatchPaneItems = () => {
    lib_helpers.destroyEmptyFilePatchPaneItems(workspace);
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
    const editor = workspace.getActiveTextEditor();
    const editorPath = editor?.getPath();
    if (!editor || !editorPath) return;
    const absFilePath = await index.libExports.realpath(editorPath);
    const repoPath = props.repository.getWorkingDirectoryPath();
    if (repoPath === null) {
      // const [projectPath] = project.relativizePath(editorPath);
      const notification = notifications.addInfo("Hmm, there's nothing to compare this file to", {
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
      const splitDirection = config.get(lib_packageConfig.configKey('viewChangesForCurrentFileDiffPaneSplitDirection'));
      const pane = workspace.getActivePane();
      if (splitDirection === 'right') {
        pane.splitRight();
      } else if (splitDirection === 'down') {
        pane.splitDown();
      }
      const item = await workspace.open(lib_items_changedFileItem.buildURI(filePath, repoPath, stagingStatus), {
        pending: true,
        activatePane: true,
        activateItem: true
      });
      // TODO: Jump to the diff line matching the editor's cursor. The
      // original package called `getFilePatchLoadedPromise()` and
      // `goToDiffLine()` here, but neither was ever defined.
      // const lineNum = editor.getCursorBufferPosition().row + 1;
      if (item instanceof lib_items_changedFileItem) item.focus();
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
    const workdirPath = repository.getWorkingDirectoryPath();
    if (!workdirPath) throw new Error('No workdir');
    const promises = filePaths.map(filePath => {
      const absolutePath = path__namespace.join(workdirPath, filePath);
      return workspace.open(absolutePath, {
        pending: filePaths.length === 1
      });
    });
    return Promise.all(promises);
  };
  const getUnsavedFiles = (filePaths, workdirPath) => {
    const isModifiedByPath = new Map();
    workspace.getTextEditors().forEach(editor => {
      isModifiedByPath.set(editor.getPath(), editor.isModified());
    });
    return filePaths.filter(filePath => {
      const absFilePath = path__namespace.join(workdirPath, filePath);
      return isModifiedByPath.get(absFilePath);
    });
  };
  const ensureNoUnsavedFiles = (filePaths, message, workdirPath) => {
    if (!workdirPath) return true;
    const unsavedFiles = getUnsavedFiles(filePaths, workdirPath).map(filePath => `\`${filePath}\``).join('<br>');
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
  const discardWorkDirChangesForPaths = async filePaths => {
    const repo = props.repository;
    await repo.storeBeforeAndAfterBlobs(filePaths, () => ensureNoUnsavedFiles(filePaths, 'Cannot discard changes in selected files.', repo.getWorkingDirectoryPath()), () => repo.discardWorkDirChangesForPaths(filePaths));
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
      const lastSnapshot = props.repository.getLastHistorySnapshots(partialDiscardFilePath);
      if (!lastSnapshot) return [];
      return [lastSnapshot.filePath];
    } else {
      const lastSnapshots = props.repository.getLastHistorySnapshots(null);
      return lastSnapshots.map(snapshot => snapshot.filePath);
    }
  };
  const undoLastDiscard = async (partialDiscardFilePath = null, repository = props.repository) => {
    const filePaths = getFilePathsForLastDiscard(partialDiscardFilePath);
    try {
      const workdir = repository.getWorkingDirectoryPath();
      const results = await repository.restoreLastDiscardInTempFiles(() => ensureNoUnsavedFiles(filePaths, 'Cannot undo last discard.', workdir), partialDiscardFilePath);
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
    const choice = confirm({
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
    notifications.addError('Discard history has expired.', {
      description: `Cannot undo discard for<br>${filePathsStr}<br>Stale discard history has been deleted.`,
      dismissable: true
    });
  };
  const proceedWithLastDiscardUndo = async (results, partialDiscardFilePath = null) => {
    const repo = props.repository;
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
      const workdirPath = repo.getWorkingDirectoryPath();
      if (!workdirPath) {
        return Promise.reject(new Error('Could not get workdir path'));
      }
      const absFilePath = path__namespace.join(workdirPath, filePath);
      if (deleted && resultPath === null) {
        await index.libExports.remove(absFilePath);
      } else {
        await index.libExports.copy(resultPath, absFilePath);
      }
      if (!currentSha) {
        throw new Error('Missing currentSha');
      }
      if (conflict) {
        await repo.writeMergeConflictToIndex(filePath, commonBaseSha, currentSha, theirsSha);
      }
    });
    await Promise.all(promises);
    await repo.popDiscardHistory(partialDiscardFilePath);
  };
  const openConflictsInNewEditors = async resultPaths => {
    const editorPromises = resultPaths.map(resultPath => {
      return workspace.open(resultPath);
    });
    return await Promise.all(editorPromises);
  };
  /**
   * Asynchronously count the conflict markers present in the file specified by
   * the full path.
   */
  const refreshResolutionProgress = fullPath => {
    const readStream = index.libExports.createReadStream(fullPath, {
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
      const uris = [lib_items_gitTabItem.buildURI()
      // GithubTabItem.buildURI()
      ];
      const docks = new Set(uris.map(uri => workspace.paneContainerForURI(uri)).filter(container => isDock(container)));
      for (const dock of docks) dock.show();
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
  // activation; but if we act too soon, the `PaneItem` components declared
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
  // Keep repository state synchronized.
  const repositoryState = lib_hooks_useModelValue.useModelValue(() => props.repository, repo => repo.state, (repo, onChange) => repo.onDidChangeState(onChange));
  // Put the Git tab in the foreground whenever an error occurs during a pull.
  solid.createEffect(solid.on(() => props.repository, repo => {
    const sub = repo.onPullError(() => gitTabTracker.ensureVisible());
    solid.onCleanup(() => sub.dispose());
  }));
  const getCurrentWorkDirs = () => {
    return props.workdirContextPool.getCurrentWorkDirs();
  };
  const onDidChangeWorkDirs = callback => {
    return props.workdirContextPool.onDidChangePoolContexts(callback);
  };
  // Hide the status bar's built-in git tile; ours replaces it.
  // `onConsumeStatusBar` runs every time a tile is (re)created, and the
  // built-in tile's `destroy` isn't idempotent (a second call removes an
  // unrelated tile), so do this only once per status bar.
  const disabledGitInfoFor = new WeakSet();
  const onConsumeStatusBar = statusBar => {
    if (disabledGitInfoFor.has(statusBar)) return;
    disabledGitInfoFor.add(statusBar);
    statusBar.disableGitInfoTile?.();
  };
  return [[solid.createComponent(lib_atom_commands.default, {
    target: "atom-workspace",
    get children() {
      return [solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('toggle-commit-preview');
        },
        callback: toggleCommitPreviewItem
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('logout');
        },
        callback: clearGithubToken
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('show-waterfall-diagnostics');
        },
        callback: showWaterfallDiagnostics
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('show-cache-diagnostics');
        },
        callback: showCacheDiagnostics
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('toggle-git-tab');
        },
        get callback() {
          return gitTabTracker.toggle;
        }
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('toggle-git-tab-focus');
        },
        get callback() {
          return gitTabTracker.toggleFocus;
        }
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('toggle-github-tab');
        },
        get callback() {
          return githubTabTracker.toggle;
        }
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('toggle-github-tab-focus');
        },
        get callback() {
          return githubTabTracker.toggleFocus;
        }
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('initialize');
        },
        callback: () => openInitializeDialog()
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('clone');
        },
        callback: () => openCloneDialog()
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('open-issue-or-pull-request');
        },
        callback: () => openIssueishDialog()
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('open-commit');
        },
        callback: () => openCommitDialog()
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('create-repository');
        },
        callback: () => openCreateDialog()
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('view-unstaged-changes-for-current-file');
        },
        callback: viewUnstagedChangesForCurrentFile
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('view-staged-changes-for-current-file');
        },
        callback: viewStagedChangesForCurrentFile
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('close-all-diff-views');
        },
        callback: destroyFilePatchPaneItems
      }), solid.createComponent(lib_atom_commands.Command, {
        get command() {
          return lib_packageConfig.commandName('close-empty-diff-views');
        },
        callback: destroyEmptyFilePatchPaneItems
      })];
    }
  }), solid.createComponent(solid.Show, {
    get when() {
      return canPublish();
    },
    get children() {
      return solid.createComponent(lib_atom_commands.default, {
        target: "atom-workspace",
        get children() {
          return solid.createComponent(lib_atom_commands.Command, {
            get command() {
              return lib_packageConfig.commandName('publish-repository');
            },
            callback: () => openPublishDialog(props.repository)
          });
        }
      });
    }
  })], solid.createComponent(lib_atom_statusBar, {
    "class": "github-StatusBarTileController",
    get statusBar() {
      return props.statusBar;
    },
    onConsumeStatusBar: onConsumeStatusBar,
    get children() {
      return solid.createComponent(lib_controllers_statusBarTileController, {
        get repository() {
          return props.repository;
        },
        get toggleGitTab() {
          return gitTabTracker.toggle;
        },
        get toggleGithubTab() {
          return githubTabTracker.toggle;
        }
      });
    }
  }), [solid.createComponent(lib_atom_paneItemHost, {
    type: lib_items_gitTabItem,
    children: item => solid.createComponent(lib_items_gitTabItemView, {
      item: item,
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
    })
  }), solid.createComponent(lib_atom_paneItemHost, {
    type: lib_items_githubTabItem,
    children: item => solid.createComponent(lib_items_githubTabItemView, {
      item: item,
      get repository() {
        return props.repository;
      },
      get loginModel() {
        return props.loginModel;
      },
      get currentWorkDir() {
        return props.currentWorkDir;
      },
      getCurrentWorkDirs: getCurrentWorkDirs,
      onDidChangeWorkDirs: onDidChangeWorkDirs,
      get contextLocked() {
        return props.contextLocked;
      },
      get setContextLock() {
        return props.setContextLock;
      },
      get changeWorkingDirectory() {
        return props.changeWorkingDirectory;
      },
      openCreateDialog: openCreateDialog,
      openPublishDialog: openPublishDialog,
      openCloneDialog: openCloneDialog,
      get openGitTab() {
        return gitTabTracker.toggleFocus;
      }
    })
  }), solid.createComponent(lib_atom_paneItemHost, {
    type: lib_items_changedFileItem,
    children: item => solid.createComponent(lib_items_changedFileItemView, {
      item: item,
      get workdirContextPool() {
        return props.workdirContextPool;
      },
      discardLines: discardLines,
      undoLastDiscard: undoLastDiscard,
      surfaceFileAtPath: surfaceFromFileAtPath
    })
  }), solid.createComponent(lib_atom_paneItemHost, {
    type: lib_items_commitPreviewItem,
    children: item => solid.createComponent(lib_items_commitPreviewItemView, {
      item: item,
      get workdirContextPool() {
        return props.workdirContextPool;
      },
      discardLines: discardLines,
      undoLastDiscard: undoLastDiscard,
      surfaceToCommitPreviewButton: surfaceToCommitPreviewButton
    })
  }), solid.createComponent(lib_atom_paneItemHost, {
    type: lib_items_commitDetailItem,
    children: item => solid.createComponent(lib_items_commitDetailItemView, {
      item: item,
      get workdirContextPool() {
        return props.workdirContextPool;
      },
      surfaceCommit: surfaceToRecentCommit
    })
  }), solid.createComponent(lib_atom_paneItemHost, {
    type: lib_items_issueishDetailItem.default,
    children: item => solid.createComponent(lib_items_issueishDetailItemView, {
      item: item,
      get workdirContextPool() {
        return props.workdirContextPool;
      },
      get loginModel() {
        return props.loginModel;
      }
    })
  }), solid.createComponent(lib_atom_paneItemHost, {
    type: lib_items_reviewsItem,
    children: item => solid.createComponent(lib_items_reviewsItemView, {
      item: item,
      get workdirContextPool() {
        return props.workdirContextPool;
      },
      get loginModel() {
        return props.loginModel;
      }
    })
  }), solid.createComponent(lib_atom_paneItemHost, {
    type: lib_items_gitTimingsItem,
    children: () => solid.createComponent(lib_views_gitTimingsView.default.View, {})
  })], solid.createComponent(lib_controllers_dialogsController.default, {
    get loginModel() {
      return props.loginModel;
    },
    get request() {
      return currentDialogRequest();
    }
  }), solid.createComponent(solid.Show, {
    get when() {
      return props.repository;
    },
    get children() {
      return [solid.createComponent(lib_controllers_repositoryConflictController, {
        get repository() {
          return props.repository;
        },
        get resolutionProgress() {
          return props.resolutionProgress;
        },
        refreshResolutionProgress: refreshResolutionProgress
      }), solid.createComponent(lib_containers_commentDecorationsContainer, {
        get localRepository() {
          return props.repository;
        },
        get loginModel() {
          return props.loginModel;
        }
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
    lib_helpers.autobind(this, 'toggle', 'toggleFocus', 'ensureVisible');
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
    return this.getItem();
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
