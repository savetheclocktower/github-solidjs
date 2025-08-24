'use strict';

var solid = require('../../solid-z-Hc6QoT.js');
var path = require('path');
var atom = require('atom');
var lib_views_gitTabView = require('../views/git-tab-view.js');
var lib_models_userStore = require('../models/user-store.js');
var lib_compositeGitStrategy = require('../../git-shell-out-strategy-Chrx3bGS.js');
require('../../web-A_fTijwr.js');
require('../../index-Br9Te2i6.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../views/staging-view.js');
require('../../index-CIp3_uWr.js');
require('electron');
require('../../event-kit-C8-2dERA.js');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../atom/commands.js');
require('../models/composite-list-selection.js');
require('../models/list-selection.js');
require('../../helpers-DimZuspN.js');
require('os');
require('events');
require('../atom/pane-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../views/loading-view.js');
require('../models/author.js');
require('../atom/octicon.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../items/commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('../views/observe-model.js');
require('../models/model-observer.js');
require('./commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../items/issueish-detail-item.js');
require('../models/patch/file.js');
require('../models/patch/patch-buffer.js');
require('../models/conflicts/resolution-progress.js');
require('../views/file-patch-list-item-view.js');
require('../views/merge-conflict-list-item-view.js');
require('../views/git-identity-view.js');
require('./git-tab-header-controller.js');
require('../views/git-tab-header-view.js');
require('./commit-controller.js');
require('../hooks/use-is-active-pane-item.js');
require('../items/commit-preview-item.js');
require('../containers/commit-preview-container.js');
require('./commit-preview-controller.js');
require('../views/commit-view.js');
require('./recent-commits-controller.js');
require('../views/recent-commits-view.js');
require('../views/time-ago.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../views/git-timings-view.js');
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
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');

function GitTabController(props) {
  const [stagingOperationInProgress, setStagingOperationInProgress] = solid.createSignal(false);
  const [selectedCoAuthors, setSelectedCoAuthors] = solid.createSignal([]);
  const [isEditingIdentity, setIsEditingIdentity] = solid.createSignal(false);
  // TEMP
  // createEffect(() => debugComputation());
  solid.createEffect(() => {
    console.log('[GitTabController] unstagedChanges are:', props.unstagedChanges);
  });
  solid.createEffect(() => {
    console.error(`[GitTabController] props.repository __actually changed__ to`, props.repository, props.repository.state, 'at', performance.now());
  });
  // createEffect(async () => {
  //   console.error('[GitHub!?] repository prop:', props.repository);
  //   console.log('[GitHub!?] Before waiting:', (await props.repository.getUnstagedChanges()));
  //   await wait(2000);
  //   console.log('[GitHub!?] After waiting:', (await props.repository.getUnstagedChanges()));
  // });
  solid.createEffect(() => {
    if (!isEditingIdentity) {
      if ((props.username === '' || props.email === '') && !props.fetchInProgress && props.repository.isPresent() && !props.repositoryDrift) {
        setIsEditingIdentity(true);
      }
    }
  });
  const usernameBuffer = new atom.TextBuffer({
    text: props.username
  });
  usernameBuffer.retain();
  solid.createEffect(() => usernameBuffer.setText(props.username));
  const emailBuffer = new atom.TextBuffer({
    text: props.email
  });
  emailBuffer.retain();
  solid.createEffect(() => emailBuffer.setText(props.email));
  let userStore = solid.createMemo(() => {
    return new lib_models_userStore.default({
      repository: props.repository,
      login: props.loginModel,
      config: props.config
    });
  });
  const updateSelectedCoAuthors = (selectedCoAuthors, newAuthor) => {
    if (newAuthor) {
      userStore().addUsers([newAuthor]);
      selectedCoAuthors = selectedCoAuthors.concat([newAuthor]);
    }
    setSelectedCoAuthors(selectedCoAuthors);
  };
  const setIdentity = async (options = {}) => {
    const newUsername = usernameBuffer.getText();
    const newEmail = emailBuffer.getText();
    if (newUsername.length > 0 || options.global) {
      await props.repository.setConfig('user.name', newUsername, options);
    } else {
      await props.repository.unsetConfig('user.name');
    }
    if (newEmail.length > 0 || options.global) {
      await props.repository.setConfig('user.email', newEmail, options);
    } else {
      await props.repository.unsetConfig('user.email');
    }
    closeIdentityEditor();
  };
  const attemptFileStageOperation = (filePaths, stageStatus) => {
    if (stagingOperationInProgress()) {
      return {
        stageOperationPromise: Promise.resolve(),
        selectionUpdatePromise: Promise.resolve()
      };
    }
    setStagingOperationInProgress(true);
    // let fileListUpdatePromise = refStagingView ? refStagingView.getNextListUpdatePromise() : Promise.resolve();
    let stageOperationPromise;
    if (stageStatus === 'staged') {
      unstageFiles(filePaths);
    } else {
      stageFiles(filePaths);
    }
    let selectionUpdatePromise = Promise.resolve().then(() => setStagingOperationInProgress(false));
    return {
      stageOperationPromise,
      selectionUpdatePromise
    };
  };
  const attemptStageAllOperation = stageStatus => {
    return attemptFileStageOperation(['.'], stageStatus);
  };
  const unstageFiles = filePaths => {
    return props.repository.unstageFiles(filePaths);
  };
  const stageFiles = async filePaths => {
    const pathsToStage = new Set(filePaths);
    const mergeMarkers = await Promise.all(filePaths.map(async filePath => {
      return {
        filePath,
        hasMarkers: await props.repository.pathHasMergeMarkers(filePath)
      };
    }));
    for (const {
      filePath,
      hasMarkers
    } of mergeMarkers) {
      if (hasMarkers) {
        // TODO: This is overloaded to return the proper number type. Why
        // doesn't it?
        const choice = props.confirm({
          message: 'File contains merge markers: ',
          detailedMessage: `Do you still want to stage this file?\n${filePath}`,
          buttons: ['Stage', 'Cancel']
        });
        if (choice !== 0) pathsToStage.delete(filePath);
      }
    }
    return props.repository.stageFiles(Array.from(pathsToStage));
  };
  const toggleIdentityEditor = () => setIsEditingIdentity(prev => !prev);
  const closeIdentityEditor = () => setIsEditingIdentity(false);
  const setLocalIdentity = () => setIdentity({});
  const setGlobalIdentity = () => setIdentity({
    global: true
  });
  const prepareToCommit = async () => !(await props.ensureGitTab());
  const commit = (message, options) => {
    return props.repository.commit(message, options);
  };
  const undoLastCommit = async () => {
    let repo = props.repository;
    const lastCommit = await repo.getLastCommit();
    if (lastCommit.isUnbornRef()) return null;
    await repo.undoLastCommit();
    repo.setCommitMessage(lastCommit.getFullMessage());
    updateSelectedCoAuthors(lastCommit.getCoAuthors());
    return null;
  };
  const abortMerge = async () => {
    const choice = props.confirm({
      message: 'Abort merge',
      detailedMessage: 'Are you sure?',
      buttons: ['Abort', 'Cancel']
    });
    // @ts-ignore Bad type definition
    if (choice !== 0) return;
    try {
      await props.repository.abortMerge();
    } catch (e) {
      if (!lib_compositeGitStrategy.GitError.is(e)) throw e;
      if (e.code === 'EDIRTYSTAGED') {
        props.notificationManager.addError(`Cannot abort because ${e.path} is both dirty and staged.`, {
          dismissable: true
        });
      } else {
        throw e;
      }
    }
  };
  /**
   * Begin (but don't await) an async conflict-counting task for each merge conflict path that has no conflict
   * marker count yet. Omit any path that's already open in a TextEditor or that has already been counted.
   *
   * includeOpen - update marker counts for files that are currently open in TextEditors
   * includeCounted - update marker counts for files that have been counted before
   */
  const refreshResolutionProgress = (includeOpen, includeCounted) => {
    if (props.fetchInProgress) return;
    if (!props.workingDirectoryPath) {
      throw new Error('No working directory for repository');
    }
    const openPaths = new Set(props.workspace.getTextEditors().map(editor => editor.getPath()));
    for (let i = 0; i < props.mergeConflicts.length; i++) {
      const conflictPath = path.join(props.workingDirectoryPath, props.mergeConflicts[i].filePath);
      if (openPaths.has(conflictPath)) continue;
      props.refreshResolutionProgress(conflictPath);
    }
  };
  const resolveAsOurs = async paths => {
    if (props.fetchInProgress) return;
    const side = props.isRebasing ? 'theirs' : 'ours';
    await props.repository.checkoutSide(side, paths);
    refreshResolutionProgress();
  };
  const resolveAsTheirs = async paths => {
    if (props.fetchInProgress) return;
    const side = props.isRebasing ? 'ours' : 'theirs';
    await props.repository.checkoutSide(side, paths);
    refreshResolutionProgress();
  };
  const checkout = (branchName, options) => {
    return props.repository.checkout(branchName, options);
  };
  let [refRoot, setRefRoot] = solid.createSignal();
  let [refStagingView, setRefStagingView] = solid.createSignal();
  // let tabViewRef;
  // let otherTabViewRef;
  return solid.createComponent(lib_views_gitTabView, {
    refRoot: setRefRoot,
    refStagingView: setRefStagingView,
    get isLoading() {
      return props.fetchInProgress;
    },
    get editingIdentity() {
      return isEditingIdentity();
    },
    get repository() {
      return props.repository;
    },
    usernameBuffer: usernameBuffer,
    emailBuffer: emailBuffer,
    get lastCommit() {
      return props.lastCommit;
    },
    get recentCommits() {
      return props.recentCommits;
    },
    get isMerging() {
      return props.isMerging;
    },
    get isRebasing() {
      return props.isRebasing;
    },
    get hasUndoHistory() {
      return props.hasUndoHistory;
    },
    get currentBranch() {
      return props.currentBranch;
    },
    get unstagedChanges() {
      return props.unstagedChanges;
    },
    get stagedChanges() {
      return props.stagedChanges;
    },
    get mergeConflicts() {
      return props.mergeConflicts;
    },
    get workingDirectoryPath() {
      return props.workingDirectoryPath || props.currentWorkDir;
    },
    get mergeMessage() {
      return props.mergeMessage ?? undefined;
    },
    get userStore() {
      return userStore();
    },
    get selectedCoAuthors() {
      return selectedCoAuthors();
    },
    updateSelectedCoAuthors: updateSelectedCoAuthors,
    get resolutionProgress() {
      return props.resolutionProgress;
    },
    get workspace() {
      return props.workspace;
    },
    get commands() {
      return props.commands;
    },
    get grammars() {
      return props.grammars;
    },
    get tooltips() {
      return props.tooltips;
    },
    get notificationManager() {
      return props.notificationManager;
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
    toggleIdentityEditor: toggleIdentityEditor,
    closeIdentityEditor: closeIdentityEditor,
    setLocalIdentity: setLocalIdentity,
    setGlobalIdentity: setGlobalIdentity,
    get openInitializeDialog() {
      return props.openInitializeDialog;
    },
    get openFiles() {
      return props.openFiles;
    },
    get discardWorkDirChangesForPaths() {
      return props.discardWorkDirChangesForPaths;
    },
    get undoLastDiscard() {
      return props.undoLastDiscard;
    },
    get contextLocked() {
      return props.contextLocked;
    },
    get changeWorkingDirectory() {
      return props.changeWorkingDirectory;
    },
    get setContextLock() {
      return props.setContextLock;
    },
    get getCurrentWorkDirs() {
      return props.getCurrentWorkDirs;
    },
    get onDidChangeWorkDirs() {
      return props.onDidChangeWorkDirs;
    },
    attemptFileStageOperation: attemptFileStageOperation,
    attemptStageAllOperation: attemptStageAllOperation,
    prepareToCommit: prepareToCommit,
    commit: commit,
    undoLastCommit: undoLastCommit,
    checkout: checkout,
    abortMerge: abortMerge,
    resolveAsOurs: resolveAsOurs,
    resolveAsTheirs: resolveAsTheirs
  });
}

module.exports = GitTabController;
