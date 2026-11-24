'use strict';

var atom = require('atom');
var path = require('path');
var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_compositeGitStrategy = require('../../git-shell-out-strategy.js');
var index = require('../../index4.js');
var lib_models_author = require('../models/author.js');
var lib_packageConfig = require('../package-config.js');
var lib_hooks_useConfig = require('../hooks/use-config.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_views_gitTabView = require('../views/git-tab-view.js');
require('@electron/remote');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../git-temp-dir.js');
require('../models/patch/file.js');
require('../views/git-timings-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../worker-manager.js');
require('electron');
require('querystring');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../../console.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('./commit-controller.js');
require('../hooks/use-is-active-pane-item.js');
require('../items/commit-preview-item.js');
require('../views/commit-view.js');
require('../../index6.js');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');
require('../atom/tooltip.js');
require('../focusable-group.js');
require('../views/co-author-form.js');
require('./git-tab-header-controller.js');
require('../views/git-tab-header-view.js');
require('./recent-commits-controller.js');
require('../items/commit-detail-item.js');
require('../views/recent-commits-view.js');
require('../../moment.js');
require('../../index5.js');
require('../views/time-ago.js');
require('../views/git-identity-view.js');
require('../views/staging-view.js');
require('../models/composite-list-selection.js');
require('../models/list-selection.js');
require('../models/conflicts/resolution-progress.js');
require('../items/git-tab-item-context.js');
require('../views/file-patch-list-item-view.js');
require('../views/merge-conflict-list-item-view.js');

// This is a guess about what a reasonable value is. Can adjust if performance
// is poor.
const MAX_COMMITS = 5000;
/**
 * The people who can be picked as co-authors in this repository: recent commit
 * authors, plus anyone added by hand, minus the committer, no-reply
 * addresses, and anyone in the `excludedUsers` setting. Sorted for display.
 *
 * TODO: When the GitHub API path is implemented, prefer the repository's
 * mentionable users (via a query keyed on its GitHub remotes) and fall back to
 * git log authors when it yields none, as the original `UserStore` did.
 */
function useMentionableUsers(repository) {
  const [repoData] = lib_hooks_useModelValue.useModelResource(repository, r => index.pProps({
    committer: r.getCommitter(),
    authors: r.getAuthors({
      max: MAX_COMMITS
    })
  }));
  const excludedSetting = lib_hooks_useConfig.useConfig(lib_packageConfig.configKey('excludedUsers'));
  const excludedEmails = solid.createMemo(() => new Set((excludedSetting() || '').split(/\s*,\s*/).filter(each => each.length > 0)));
  // Co-authors typed in by hand. They belong to one repository, so a switch
  // clears them, as the original's `addUsers` did.
  const [addedUsers, setAddedUsers] = solid.createSignal([]);
  solid.createEffect(solid.on(repository, () => setAddedUsers([]), {
    defer: true
  }));
  const users = solid.createMemo(() => {
    const data = repoData();
    if (!data) return [];
    // De-duplicate by email; a hand-added author replaces a git log one.
    const byEmail = new Map();
    for (const author of [...data.authors, ...addedUsers()]) {
      const email = author.getEmail();
      if (email) byEmail.set(email, author);
    }
    const excluded = excludedEmails();
    return Array.from(byEmail.values()).filter(author => !author.isEqual(data.committer) && !author.isNoReply() && !excluded.has(author.getEmail() ?? '')).sort(lib_models_author.default.compare);
  });
  const addUser = author => setAddedUsers(previous => [...previous, author]);
  return [users, {
    addUser
  }];
}

function GitTabController(props) {
  const [stagingOperationInProgress, setStagingOperationInProgress] = solid.createSignal(false);
  const [selectedCoAuthors, setSelectedCoAuthors] = solid.createSignal([]);
  const [isEditingIdentity, setIsEditingIdentity] = solid.createSignal(false);
  const {
    config,
    confirm,
    notifications,
    workspace
  } = lib_atomEnvironment.useAtom();
  solid.createEffect(() => {
    if (!isEditingIdentity()) {
      if ((props.username === '' || props.email === '') && !props.fetchInProgress && props.repository.isPresent() && !props.repositoryDrift) {
        setIsEditingIdentity(true);
      }
    }
  });
  const updateSelectedCoAuthors = (selectedCoAuthors, newAuthor) => {
    if (newAuthor) {
      addUser(newAuthor);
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
  const attemptFileStageOperation = async (filePaths, stageStatus) => {
    // Don't let two staging operations run in parallel.
    if (stagingOperationInProgress()) return;
    setStagingOperationInProgress(true);
    try {
      if (stageStatus === 'staged') {
        unstageFiles(filePaths);
      } else {
        stageFiles(filePaths);
      }
    } finally {
      setStagingOperationInProgress(false);
    }
  };
  const attemptStageAllOperation = stageStatus => {
    return attemptFileStageOperation(['.'], stageStatus);
  };
  const unstageFiles = filePaths => {
    return props.repository.unstageFiles(filePaths);
  };
  const stageFiles = async filePaths => {
    const pathsToStage = new Set(filePaths);
    const repository = props.repository;
    const mergeMarkers = await Promise.all(filePaths.map(async filePath => {
      return {
        filePath,
        hasMarkers: await repository.pathHasMergeMarkers(filePath)
      };
    }));
    for (const {
      filePath,
      hasMarkers
    } of mergeMarkers) {
      if (hasMarkers) {
        // TODO: This is overloaded to return the proper number type. Why
        // doesn't it?
        const choice = confirm({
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
    const repo = props.repository;
    const lastCommit = await repo.getLastCommit();
    if (lastCommit.isUnbornRef()) return null;
    await repo.undoLastCommit();
    repo.setCommitMessage(lastCommit.getFullMessage());
    updateSelectedCoAuthors(lastCommit.getCoAuthors());
    return null;
  };
  const abortMerge = async () => {
    const choice = confirm({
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
        notifications.addError(`Cannot abort because ${e.path} is both dirty and staged.`, {
          dismissable: true
        });
      } else {
        throw e;
      }
    }
  };
  /**
   * Begin (but don't await) an async conflict-counting task for each merge
   * conflict path that has no conflict marker count yet. Omit any path that's
   * already open in a TextEditor or that has already been counted.
   *
   * @param includeOption Whether to update marker counts for files that are
   *   currently open in {@link TextEditor}s.
   * @param includeCounted Whethter to update marker counts for files that have
   *   been counted before.
   */
  const refreshResolutionProgress = (includeOpen, includeCounted) => {
    const workdir = props.workingDirectoryPath;
    if (props.fetchInProgress || !workdir) return;
    const openPaths = new Set(workspace.getTextEditors().map(editor => editor.getPath()));
    for (let i = 0; i < props.mergeConflicts.length; i++) {
      const conflictPath = path.join(workdir, props.mergeConflicts[i].filePath);
      if (openPaths.has(conflictPath)) continue;
      if (!includeCounted && props.resolutionProgress.getRemaining(conflictPath) !== undefined) {
        continue;
      }
      props.refreshResolutionProgress(conflictPath);
    }
  };
  // Changes in any of these props mean we should re-check the status of the
  // conflict resolution.
  solid.createEffect(solid.on(() => [props.mergeConflicts, props.fetchInProgress, props.workingDirectoryPath], () => refreshResolutionProgress(false, false)));
  const resolveAsOurs = async paths => {
    if (props.fetchInProgress) return;
    const side = props.isRebasing ? 'theirs' : 'ours';
    await props.repository.checkoutSide(side, paths);
    refreshResolutionProgress(false, true);
  };
  const resolveAsTheirs = async paths => {
    if (props.fetchInProgress) return;
    const side = props.isRebasing ? 'ours' : 'theirs';
    await props.repository.checkoutSide(side, paths);
    refreshResolutionProgress(false, true);
  };
  const checkout = (branchName, options) => {
    return props.repository.checkout(branchName, options);
  };
  const usernameBuffer = new atom.TextBuffer({
    text: solid.untrack(() => props.username)
  });
  usernameBuffer.retain();
  solid.createEffect(solid.on([() => props.username, isEditingIdentity], ([v, editing]) => {
    if (!editing) usernameBuffer.setTextViaDiff(v);
  }, {
    defer: true
  }));
  const emailBuffer = new atom.TextBuffer({
    text: solid.untrack(() => props.email)
  });
  emailBuffer.retain();
  solid.createEffect(solid.on([() => props.email, isEditingIdentity], ([v, editing]) => {
    if (!editing) emailBuffer.setTextViaDiff(v);
  }, {
    defer: true
  }));
  solid.onCleanup(() => {
    usernameBuffer.release();
    emailBuffer.release();
  });
  const [mentionableUsers, {
    addUser
  }] = useMentionableUsers(() => props.repository);
  return solid.createComponent(lib_views_gitTabView, {
    get stagingOperationInProgress() {
      return stagingOperationInProgress();
    },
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
    get mentionableUsers() {
      return mentionableUsers();
    },
    get selectedCoAuthors() {
      return selectedCoAuthors();
    },
    updateSelectedCoAuthors: updateSelectedCoAuthors,
    get resolutionProgress() {
      return props.resolutionProgress;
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
