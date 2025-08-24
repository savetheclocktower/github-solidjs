'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var eventKit = require('../../../event-kit-C8-2dERA.js');
var index = require('../../../index-Bd1Ept0Z.js');
var path = require('path');
var lib_compositeGitStrategy = require('../../../git-shell-out-strategy-Chrx3bGS.js');
var lib_atom_atomTextEditor = require('../../../helpers-DimZuspN.js');
var lib_models_author = require('../author.js');
var lib_models_branch = require('../branch.js');
var lib_models_branchSet = require('../branch-set.js');
var lib_models_commit = require('../commit.js');
var lib_models_discardHistory = require('../discard-history.js');
var lib_models_operationStates = require('../operation-states.js');
var lib_models_patch_builder = require('../patch/builder.js');
var lib_models_remote = require('../remote.js');
var lib_models_remoteSet = require('../remote-set.js');
var lib_models_workspaceChangeObserver = require('../workspace-change-observer.js');
var lib_models_repositoryStates_cache_keys = require('./cache/keys.js');
require('../../../_commonjsHelpers-Cfy8GtE8.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../../../index-CIp3_uWr.js');
require('electron');
require('child_process');
require('dugite');
require('os');
require('what-the-status');
require('../../async-queue.js');
require('../../git-prompt-server.js');
require('net');
require('../../git-temp-dir.js');
require('../patch/file.js');
require('../../views/git-timings-view.js');
require('../../../web-A_fTijwr.js');
require('../../../solid-z-Hc6QoT.js');
require('atom');
require('../../atom/octicon.js');
require('../../../index-Br9Te2i6.js');
require('../../worker-manager.js');
require('querystring');
require('events');
require('../../atom/pane-item.js');
require('../../atom/uri-pattern.js');
require('url');
require('../../items/stub-item.js');
require('../../../index-Cpnpdtc7.js');
require('../../views/loading-view.js');
require('../../atom/commands.js');
require('../../atom/button.js');
require('../../views/file-patch-meta-view.js');
require('../../atom/keystroke.js');
require('../../items/commit-detail-item.js');
require('../../containers/commit-detail-container.js');
require('../../views/observe-model.js');
require('../model-observer.js');
require('../../controllers/commit-detail-controller.js');
require('../../views/commit-detail-view.js');
require('../../../index-CtnYcQC_.js');
require('../../../moment-CqgAsJ81.js');
require('../../items/issueish-detail-item.js');
require('../patch/patch-buffer.js');
require('../patch/multi-file-patch.js');
require('../discard-history-stores.js');
require('../patch/file-patch.js');
require('../patch/patch.js');
require('../patch/hunk.js');
require('../patch/region.js');
require('../endpoint.js');
require('../event-logger.js');

/**
 * State used when the working directory contains a valid git repository and
 * can be interacted with. Performs actual git operations, caching the results,
 * and broadcasts `onDidUpdate` events when write actions are performed.
 */
class Present extends lib_compositeGitStrategy.State {
  constructor(repository, history) {
    super(repository);
    this.cache = new Cache();
    this.commitMessage = '';
    this.commitMessageTemplate = '';
    this.discardHistory = new lib_models_discardHistory(this.createBlob.bind(this), this.expandBlobToFile.bind(this), this.mergeFile.bind(this),
    // The fact that we're in the `Present` state is proof that this will
    // return a string rather than `null`.
    this.workdir(), {
      maxHistoryLength: 60
    });
    this.operationStates = new lib_models_operationStates.default({
      didUpdate: this.didUpdate.bind(this)
    });
    this.fetchInitialMessage();
    if (history) {
      this.discardHistory.updateHistory(history);
    }
  }
  async setCommitMessage(message, {
    suppressUpdate = false
  } = {}) {
    this.commitMessage = message;
    if (!suppressUpdate) {
      this.didUpdate();
    }
  }
  async start() {
    await super.start();
  }
  setCommitMessageTemplate(template) {
    this.commitMessageTemplate = template;
  }
  async fetchInitialMessage() {
    const mergeMessage = await this.repository.getMergeMessage();
    const template = await this.fetchCommitMessageTemplate();
    if (template) {
      this.commitMessageTemplate = template;
    }
    if (mergeMessage) {
      this.setCommitMessage(mergeMessage);
    } else if (template) {
      this.setCommitMessage(template);
    }
  }
  getCommitMessage() {
    return this.commitMessage;
  }
  async fetchCommitMessageTemplate() {
    return (await this.git().fetchCommitMessageTemplate()) ?? '';
  }
  getOperationStates() {
    return this.operationStates;
  }
  isPresent() {
    return true;
  }
  async destroy() {
    this.cache.destroy();
    super.destroy();
  }
  showStatusBarTiles() {
    return true;
  }
  isPublishable() {
    return true;
  }
  acceptInvalidation(spec, {
    globally
  } = {}) {
    this.cache.invalidate(spec());
    this.didUpdate();
    if (globally) {
      this.didGloballyInvalidate(spec);
    }
  }
  // TODO: Typedefs for filesystem change events
  invalidateCacheAfterFilesystemChange(events) {
    let workdir = this.workdir();
    if (!workdir) return;
    const paths = events.map(e => e.special || e.path);
    const keys = new Set();
    for (let i = 0; i < paths.length; i++) {
      const fullPath = paths[i];
      if (fullPath === lib_models_workspaceChangeObserver.FOCUS) {
        keys.add(lib_models_repositoryStates_cache_keys.Keys.statusBundle);
        for (const k of lib_models_repositoryStates_cache_keys.Keys.filePatch.eachWithOpts({
          staged: false
        })) {
          keys.add(k);
        }
        continue;
      }
      const includes = (...segments) => fullPath.includes(path.join(...segments));
      if (lib_atom_atomTextEditor.filePathEndsWith(fullPath, '.git', 'index')) {
        keys.add(lib_models_repositoryStates_cache_keys.Keys.stagedChanges);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.filePatch.all);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.index.all);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.statusBundle);
        continue;
      }
      if (lib_atom_atomTextEditor.filePathEndsWith(fullPath, '.git', 'HEAD')) {
        keys.add(lib_models_repositoryStates_cache_keys.Keys.branches);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.lastCommit);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.recentCommits);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.statusBundle);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.headDescription);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.authors);
        continue;
      }
      if (includes('.git', 'refs', 'heads')) {
        keys.add(lib_models_repositoryStates_cache_keys.Keys.branches);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.lastCommit);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.recentCommits);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.headDescription);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.authors);
        continue;
      }
      if (includes('.git', 'refs', 'remotes')) {
        keys.add(lib_models_repositoryStates_cache_keys.Keys.remotes);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.statusBundle);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.headDescription);
        continue;
      }
      if (lib_atom_atomTextEditor.filePathEndsWith(fullPath, '.git', 'config')) {
        keys.add(lib_models_repositoryStates_cache_keys.Keys.remotes);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.config.all);
        keys.add(lib_models_repositoryStates_cache_keys.Keys.statusBundle);
        continue;
      }
      // File change within the working directory
      const relativePath = path.relative(workdir, fullPath);
      let cacheKeys = lib_models_repositoryStates_cache_keys.Keys.filePatch.eachWithFileOpts([relativePath], [{
        staged: false
      }]);
      for (const key of cacheKeys) {
        keys.add(key);
      }
      keys.add(lib_models_repositoryStates_cache_keys.Keys.statusBundle);
    }
    /* istanbul ignore else */
    if (keys.size > 0) {
      this.cache.invalidate(Array.from(keys));
      this.didUpdate();
    }
  }
  isCommitMessageClean() {
    if (this.commitMessage.trim() === '') {
      return true;
    } else if (this.commitMessageTemplate) {
      return this.commitMessage === this.commitMessageTemplate;
    }
    return false;
  }
  async updateCommitMessageAfterFileSystemChange(events) {
    for (let i = 0; i < events.length; i++) {
      const event = events[i];
      if (!event.path) continue;
      if (lib_atom_atomTextEditor.filePathEndsWith(event.path, '.git', 'MERGE_HEAD')) {
        if (event.action === 'created') {
          if (this.isCommitMessageClean()) {
            let mergeMessage = await this.repository.getMergeMessage();
            this.setCommitMessage(mergeMessage ?? '');
          }
        } else if (event.action === 'deleted') {
          this.setCommitMessage(this.commitMessageTemplate || '');
        }
      }
      if (lib_atom_atomTextEditor.filePathEndsWith(event.path, '.git', 'config')) {
        // This won't catch changes made to the template file itself…
        const template = await this.fetchCommitMessageTemplate();
        if (template === null) {
          this.setCommitMessage('');
        } else if (this.commitMessageTemplate !== template) {
          this.setCommitMessage(template);
        }
        this.setCommitMessageTemplate(template);
      }
    }
  }
  observeFilesystemChange(events) {
    this.invalidateCacheAfterFilesystemChange(events);
    this.updateCommitMessageAfterFileSystemChange(events);
  }
  refresh() {
    this.cache.clear();
    this.didUpdate();
  }
  init() {
    return super.init().catch(e => {
      e.stdErr = 'This directory already contains a git repository';
      return Promise.reject(e);
    });
  }
  clone() {
    return super.clone().catch(e => {
      e.stdErr = 'This directory already contains a git repository';
      return Promise.reject(e);
    });
  }
  // GIT OPERATIONS
  // ==============
  // Staging and unstaging
  stageFiles(paths) {
    return this.invalidate(() => lib_models_repositoryStates_cache_keys.Keys.cacheOperationKeys(paths), () => this.git().stageFiles(paths));
  }
  unstageFiles(paths) {
    return this.invalidate(() => lib_models_repositoryStates_cache_keys.Keys.cacheOperationKeys(paths), () => this.git().unstageFiles(paths));
  }
  stageFilesFromParentCommit(paths) {
    return this.invalidate(() => lib_models_repositoryStates_cache_keys.Keys.cacheOperationKeys(paths), () => this.git().unstageFiles(paths, 'HEAD~'));
  }
  stageFileModeChange(filePath, fileMode) {
    return this.invalidate(() => lib_models_repositoryStates_cache_keys.Keys.cacheOperationKeys([filePath]), () => this.git().stageFileModeChange(filePath, fileMode));
  }
  stageFileSymlinkChange(filePath) {
    return this.invalidate(() => lib_models_repositoryStates_cache_keys.Keys.cacheOperationKeys([filePath]), () => this.git().stageFileSymlinkChange(filePath));
  }
  applyPatchToIndex(multiFilePatch) {
    return this.invalidate(() => lib_models_repositoryStates_cache_keys.Keys.cacheOperationKeys(Array.from(multiFilePatch.getPathSet())), () => {
      const patchStr = multiFilePatch.toString();
      return this.git().applyPatch(patchStr, {
        index: true
      });
    });
  }
  applyPatchToWorkdir(multiFilePatch) {
    return this.invalidate(() => lib_models_repositoryStates_cache_keys.Keys.workdirOperationKeys(Array.from(multiFilePatch.getPathSet())), () => {
      const patchStr = multiFilePatch.toString();
      return this.git().applyPatch(patchStr);
    });
  }
  // Committing
  commit(message, options = {}) {
    return this.invalidate(lib_models_repositoryStates_cache_keys.Keys.headOperationKeys,
    // eslint-disable-next-line no-shadow
    () => this.executePipelineAction('COMMIT', async (message, options = {}) => {
      const coAuthors = options.coAuthors ?? [];
      const opts = {
        ...options,
        coAuthors
      };
      await this.git().commit(message, opts);
      // Collect commit metadata metrics
      // note: in GitShellOutStrategy we have counters for all git commands, including `commit`, but here we have
      //       access to additional metadata (unstaged file count) so it makes sense to collect commit events here
      const {
        unstagedFiles,
        mergeConflictFiles
      } = await this.getStatusesForChangedFiles();
      Object.keys({
        ...unstagedFiles,
        ...mergeConflictFiles
      }).length;
    }, message, options));
  }
  // Merging
  merge(branchName) {
    return this.invalidate(() => [...lib_models_repositoryStates_cache_keys.Keys.headOperationKeys(), lib_models_repositoryStates_cache_keys.Keys.index.all, lib_models_repositoryStates_cache_keys.Keys.headDescription], () => this.git().merge(branchName));
  }
  abortMerge() {
    return this.invalidate(() => [lib_models_repositoryStates_cache_keys.Keys.statusBundle, lib_models_repositoryStates_cache_keys.Keys.stagedChanges, lib_models_repositoryStates_cache_keys.Keys.filePatch.all, lib_models_repositoryStates_cache_keys.Keys.index.all], async () => {
      await this.git().abortMerge();
      this.setCommitMessage(this.commitMessageTemplate || '');
    });
  }
  checkoutSide(side, paths) {
    return this.git().checkoutSide(side, paths);
  }
  mergeFile(oursPath, commonBasePath, theirsPath, resultPath) {
    return this.git().mergeFile(oursPath, commonBasePath, theirsPath, resultPath);
  }
  writeMergeConflictToIndex(filePath, commonBaseSha, oursSha, theirsSha) {
    return this.invalidate(() => [lib_models_repositoryStates_cache_keys.Keys.statusBundle, lib_models_repositoryStates_cache_keys.Keys.stagedChanges, ...lib_models_repositoryStates_cache_keys.Keys.filePatch.eachWithFileOpts([filePath], [{
      staged: false
    }, {
      staged: true
    }]), lib_models_repositoryStates_cache_keys.Keys.index.oneWith(filePath)], () => this.git().writeMergeConflictToIndex(filePath, commonBaseSha, oursSha, theirsSha));
  }
  // Checkout
  checkout(revision, options = {}) {
    return this.invalidate(() => [lib_models_repositoryStates_cache_keys.Keys.stagedChanges, lib_models_repositoryStates_cache_keys.Keys.lastCommit, lib_models_repositoryStates_cache_keys.Keys.recentCommits, lib_models_repositoryStates_cache_keys.Keys.authors, lib_models_repositoryStates_cache_keys.Keys.statusBundle, lib_models_repositoryStates_cache_keys.Keys.index.all, ...lib_models_repositoryStates_cache_keys.Keys.filePatch.eachWithOpts({
      staged: true
    }), lib_models_repositoryStates_cache_keys.Keys.filePatch.allAgainstNonHead, lib_models_repositoryStates_cache_keys.Keys.headDescription, lib_models_repositoryStates_cache_keys.Keys.branches],
    // eslint-disable-next-line no-shadow
    () => this.executePipelineAction('CHECKOUT', (revision, options = {}) => {
      return this.git().checkout(revision, options);
    }, revision, options));
  }
  checkoutPathsAtRevision(paths, revision = 'HEAD') {
    return this.invalidate(() => [lib_models_repositoryStates_cache_keys.Keys.statusBundle, lib_models_repositoryStates_cache_keys.Keys.stagedChanges, ...paths.map(fileName => lib_models_repositoryStates_cache_keys.Keys.index.oneWith(fileName)), ...lib_models_repositoryStates_cache_keys.Keys.filePatch.eachWithFileOpts(paths, [{
      staged: true
    }]), ...lib_models_repositoryStates_cache_keys.Keys.filePatch.eachNonHeadWithFiles(paths)], () => this.git().checkoutFiles(paths, revision));
  }
  // Reset
  undoLastCommit() {
    return this.invalidate(() => [lib_models_repositoryStates_cache_keys.Keys.stagedChanges, lib_models_repositoryStates_cache_keys.Keys.lastCommit, lib_models_repositoryStates_cache_keys.Keys.recentCommits, lib_models_repositoryStates_cache_keys.Keys.authors, lib_models_repositoryStates_cache_keys.Keys.statusBundle, lib_models_repositoryStates_cache_keys.Keys.index.all, ...lib_models_repositoryStates_cache_keys.Keys.filePatch.eachWithOpts({
      staged: true
    }), lib_models_repositoryStates_cache_keys.Keys.headDescription], async () => {
      try {
        await this.git().reset('soft', 'HEAD~');
      } catch (e) {
        if (!lib_compositeGitStrategy.GitError.is(e)) throw e;
        if (/unknown revision/.test(e.stdErr)) {
          // Initial commit
          await this.git().deleteRef('HEAD');
        } else {
          throw e;
        }
      }
    });
  }
  // Remote interactions
  fetch(branchName, options = {}) {
    return this.invalidate(() => [lib_models_repositoryStates_cache_keys.Keys.statusBundle, lib_models_repositoryStates_cache_keys.Keys.headDescription], () => this.executePipelineAction('FETCH', async branchName => {
      let finalRemoteName = options.remoteName;
      if (!finalRemoteName) {
        const remote = await this.getRemoteForBranch(branchName);
        if (!remote?.isPresent()) return null;
        finalRemoteName = remote.getName();
      }
      return this.git().fetch(finalRemoteName, branchName);
    }, branchName));
  }
  pull(branchName, options = {}) {
    return this.invalidate(() => [...lib_models_repositoryStates_cache_keys.Keys.headOperationKeys(), lib_models_repositoryStates_cache_keys.Keys.index.all, lib_models_repositoryStates_cache_keys.Keys.headDescription, lib_models_repositoryStates_cache_keys.Keys.branches],
    // eslint-disable-next-line no-shadow
    () => this.executePipelineAction('PULL', async branchName => {
      let finalRemoteName = options.remoteName;
      if (!finalRemoteName) {
        const remote = await this.getRemoteForBranch(branchName);
        if (!remote?.isPresent()) return null;
        finalRemoteName = remote.getName();
      }
      return this.git().pull(finalRemoteName, branchName, options);
    }, branchName));
  }
  push(branchName, options = {}) {
    return this.invalidate(() => {
      const keys = [lib_models_repositoryStates_cache_keys.Keys.statusBundle, lib_models_repositoryStates_cache_keys.Keys.headDescription];
      if (options.setUpstream) {
        keys.push(lib_models_repositoryStates_cache_keys.Keys.branches);
        keys.push(...lib_models_repositoryStates_cache_keys.Keys.config.eachWithSetting(`branch.${branchName}.remote`));
      }
      return keys;
    },
    // eslint-disable-next-line no-shadow
    () => this.executePipelineAction('PUSH', async (branchName, options) => {
      const remote = options.remote || (await this.getRemoteForBranch(branchName));
      if (!remote) throw new lib_compositeGitStrategy.GitError('Unable to obtain Remote', {});
      return this.git().push(remote.getNameOr('origin'), branchName, options);
    }, branchName, options));
  }
  // Configuration
  setConfig(setting, value, options = {}) {
    return this.invalidate(() => lib_models_repositoryStates_cache_keys.Keys.config.eachWithSetting(setting), () => this.git().setConfig(setting, value, options), {
      globally: options.global
    });
  }
  unsetConfig(setting) {
    return this.invalidate(() => lib_models_repositoryStates_cache_keys.Keys.config.eachWithSetting(setting), () => this.git().unsetConfig(setting));
  }
  // Direct blob interactions
  createBlob(options = {}) {
    return this.git().createBlob(options);
  }
  expandBlobToFile(absFilePath, sha) {
    return this.git().expandBlobToFile(absFilePath, sha);
  }
  // Discard history
  createDiscardHistoryBlob() {
    return this.discardHistory.createHistoryBlob();
  }
  async updateDiscardHistory() {
    const history = await this.loadHistoryPayload();
    this.discardHistory.updateHistory(history);
  }
  async storeBeforeAndAfterBlobs(filePaths, isSafe, destructiveAction, partialDiscardFilePath = null) {
    const snapshots = await this.discardHistory.storeBeforeAndAfterBlobs(filePaths, isSafe, destructiveAction, partialDiscardFilePath);
    /* istanbul ignore else */
    if (snapshots) {
      await this.saveDiscardHistory();
    }
    return snapshots;
  }
  async restoreLastDiscardInTempFiles(isSafe, partialDiscardFilePath = null) {
    return await this.discardHistory.restoreLastDiscardInTempFiles(isSafe, partialDiscardFilePath);
  }
  async popDiscardHistory(partialDiscardFilePath = null) {
    const removed = await this.discardHistory.popHistory(partialDiscardFilePath);
    if (removed) {
      await this.saveDiscardHistory();
    }
  }
  clearDiscardHistory(partialDiscardFilePath = null) {
    this.discardHistory.clearHistory(partialDiscardFilePath);
    return this.saveDiscardHistory();
  }
  discardWorkDirChangesForPaths(paths) {
    return this.invalidate(() => [lib_models_repositoryStates_cache_keys.Keys.statusBundle, ...paths.map(filePath => lib_models_repositoryStates_cache_keys.Keys.filePatch.oneWith(filePath, {
      staged: false
    })), ...lib_models_repositoryStates_cache_keys.Keys.filePatch.eachNonHeadWithFiles(paths)], async () => {
      const untrackedFiles = await this.git().getUntrackedFiles();
      const [filesToRemove, filesToCheckout] = partition(paths, f => untrackedFiles.includes(f));
      await this.git().checkoutFiles(filesToCheckout);
      await Promise.all(filesToRemove.map(filePath => {
        const absPath = path.join(this.workdir(), filePath);
        return index.fs.remove(absPath);
      }));
    });
  }
  // ACCESSORS
  // =========
  // Index queries
  getStatusBundle() {
    return this.cache.getOrSet(lib_models_repositoryStates_cache_keys.Keys.statusBundle, async () => {
      try {
        const bundle = await this.git().getStatusBundle();
        const results = await this.formatChangedFiles(bundle);
        results.branch = bundle.branch;
        return results;
      } catch (err) {
        if (err instanceof lib_compositeGitStrategy.LargeRepoError) {
          this.transitionTo('TooLarge');
          return {
            branch: {
              oid: null,
              head: null,
              upstream: null,
              aheadBehind: {
                ahead: null,
                behind: null
              }
            },
            stagedFiles: {},
            unstagedFiles: {},
            mergeConflictFiles: {}
          };
        } else {
          throw err;
        }
      }
    });
  }
  async formatChangedFiles({
    changedEntries,
    untrackedEntries,
    renamedEntries,
    unmergedEntries
  }) {
    const statusMap = {
      A: 'added',
      M: 'modified',
      D: 'deleted',
      U: 'modified',
      T: 'typechange',
      // Added for completeness, but these are unusual cases that we handle
      // specially below.
      R: 'added',
      C: 'added'
    };
    const stagedFiles = {};
    const unstagedFiles = {};
    const mergeConflictFiles = {};
    (changedEntries ?? []).forEach(entry => {
      if (entry.stagedStatus) {
        stagedFiles[entry.filePath] = statusMap[entry.stagedStatus];
      }
      if (entry.unstagedStatus) {
        unstagedFiles[entry.filePath] = statusMap[entry.unstagedStatus];
      }
    });
    (untrackedEntries ?? []).forEach(entry => {
      unstagedFiles[entry.filePath] = statusMap.A;
    });
    (renamedEntries ?? []).forEach(entry => {
      if (entry.stagedStatus === 'R') {
        stagedFiles[entry.filePath] = statusMap.A;
        stagedFiles[entry.origFilePath] = statusMap.D;
      }
      if (entry.unstagedStatus === 'R') {
        unstagedFiles[entry.filePath] = statusMap.A;
        unstagedFiles[entry.origFilePath] = statusMap.D;
      }
      if (entry.stagedStatus === 'C') {
        stagedFiles[entry.filePath] = statusMap.A;
      }
      if (entry.unstagedStatus === 'C') {
        unstagedFiles[entry.filePath] = statusMap.A;
      }
    });
    let statusToHead;
    for (let i = 0; i < (unmergedEntries ?? []).length; i++) {
      const {
        stagedStatus,
        unstagedStatus,
        filePath
      } = unmergedEntries[i];
      if (stagedStatus === 'U' || unstagedStatus === 'U' || stagedStatus === 'A' && unstagedStatus === 'A') {
        // Skipping this check here because we only run a single `await`
        // and we only run it in the main, synchronous body of the for loop.
        // eslint-disable-next-line no-await-in-loop
        if (!statusToHead) {
          statusToHead = await this.git().diffFileStatus({
            target: 'HEAD'
          });
        }
        mergeConflictFiles[filePath] = {
          ours: statusMap[stagedStatus],
          theirs: statusMap[unstagedStatus],
          file: statusToHead[filePath] || 'equivalent'
        };
      }
    }
    return {
      stagedFiles,
      unstagedFiles,
      mergeConflictFiles
    };
  }
  async getStatusesForChangedFiles() {
    const {
      stagedFiles,
      unstagedFiles,
      mergeConflictFiles
    } = await this.getStatusBundle();
    return {
      stagedFiles,
      unstagedFiles,
      mergeConflictFiles
    };
  }
  getFilePatchForPath(filePath, options = {}) {
    const opts = {
      staged: false,
      patchBuffer: null,
      builder: {},
      before: () => {},
      after: () => {},
      ...options
    };
    return this.cache.getOrSet(lib_models_repositoryStates_cache_keys.Keys.filePatch.oneWith(filePath, {
      staged: opts.staged
    }), async () => {
      const diffs = await this.git().getDiffsForFilePath(filePath, {
        staged: opts.staged
      });
      const payload = opts.before();
      const patch = lib_models_patch_builder.buildFilePatch(diffs, opts.builder);
      if (opts.patchBuffer !== null) {
        patch.adoptBuffer(opts.patchBuffer);
      }
      // TODO: This is a hack.
      opts.after(patch, payload);
      return patch;
    });
  }
  getDiffsForFilePath(filePath, baseCommit) {
    return this.cache.getOrSet(lib_models_repositoryStates_cache_keys.Keys.filePatch.oneWith(filePath, {
      baseCommit
    }), () => {
      return this.git().getDiffsForFilePath(filePath, {
        baseCommit
      });
    });
  }
  getStagedChangesPatch(options = {}) {
    const opts = {
      builder: {},
      patchBuffer: null,
      before: () => {},
      after: () => {},
      ...options
    };
    return this.cache.getOrSet(lib_models_repositoryStates_cache_keys.Keys.stagedChanges, async () => {
      const diffs = await this.git().getStagedChangesPatch();
      const payload = opts.before();
      const patch = lib_models_patch_builder.buildMultiFilePatch(diffs, opts.builder);
      if (opts.patchBuffer !== null) {
        patch.adoptBuffer(opts.patchBuffer);
      }
      opts.after(patch, payload);
      return patch;
    });
  }
  readFileFromIndex(filePath) {
    return this.cache.getOrSet(lib_models_repositoryStates_cache_keys.Keys.index.oneWith(filePath), () => {
      return this.git().readFileFromIndex(filePath);
    });
  }
  // Commit access
  getLastCommit() {
    return this.cache.getOrSet(lib_models_repositoryStates_cache_keys.Keys.lastCommit, async () => {
      const headCommit = await this.git().getHeadCommit();
      return lib_models_commit.default.createFromRaw(headCommit);
    });
  }
  getCommit(sha) {
    return this.cache.getOrSet(lib_models_repositoryStates_cache_keys.Keys.blob.oneWith(sha), async () => {
      const [rawCommit] = await this.git().getCommits({
        max: 1,
        ref: sha,
        includePatch: true
      });
      return lib_models_commit.default.createFromRaw(rawCommit);
    });
  }
  getRecentCommits(options = {}) {
    return this.cache.getOrSet(lib_models_repositoryStates_cache_keys.Keys.recentCommits, async () => {
      const commits = await this.git().getCommits({
        ref: 'HEAD',
        ...options
      });
      return commits.map(commit => lib_models_commit.default.createFromRaw(commit));
    });
  }
  async isCommitPushed(sha) {
    const currentBranch = await this.repository.getCurrentBranch();
    const upstream = currentBranch.getPush();
    if (!upstream.isPresent()) {
      return false;
    }
    const contained = await this.git().getBranchesWithCommit(sha, {
      showLocal: false,
      showRemote: true,
      pattern: upstream.getShortRef()
    });
    return contained.some(ref => ref.length > 0);
  }
  // Author information
  getAuthors(options = {}) {
    // For now we'll do the naive thing and invalidate whenever HEAD moves.
    // This ensures that we get new authors introduced by newly created commits
    // or pulled commits. This means that we are constantly re-fetching data.
    // If performance becomes a concern,  we can optimize.
    return this.cache.getOrSet(lib_models_repositoryStates_cache_keys.Keys.authors, async () => {
      const authorMap = await this.git().getAuthors(options);
      return Object.keys(authorMap).map(email => new lib_models_author.default(email, authorMap[email]));
    });
  }
  // Branches
  getBranches() {
    return this.cache.getOrSet(lib_models_repositoryStates_cache_keys.Keys.branches, async () => {
      const payloads = await this.git().getBranches();
      const branches = new lib_models_branchSet();
      for (const payload of payloads) {
        let upstream = lib_models_branch.NULL_BRANCH;
        if (payload.upstream && payload.upstream.trackingRef) {
          upstream = payload.upstream.remoteName ? lib_models_branch.default.createRemoteTracking(payload.upstream.trackingRef, payload.upstream.remoteName, payload.upstream.remoteRef) : new lib_models_branch.default(payload.upstream.trackingRef);
        }
        let push = upstream;
        if (payload.push && payload.push.trackingRef) {
          push = payload.push.remoteName ? lib_models_branch.default.createRemoteTracking(payload.push.trackingRef, payload.push.remoteName, payload.push.remoteRef) : new lib_models_branch.default(payload.push.trackingRef);
        }
        branches.add(new lib_models_branch.default(payload.name, upstream, push, payload.head, {
          sha: payload.sha
        }));
      }
      return branches;
    });
  }
  getHeadDescription() {
    return this.cache.getOrSet(lib_models_repositoryStates_cache_keys.Keys.headDescription, () => {
      return this.git().describeHead();
    });
  }
  // Merging and rebasing status
  async isMerging() {
    const workdir = this.repository.getGitDirectoryPath();
    if (!workdir) return false;
    return this.git().isMerging(workdir);
  }
  async isRebasing() {
    const workdir = this.repository.getGitDirectoryPath();
    if (!workdir) return false;
    return this.git().isRebasing(workdir);
  }
  // Remotes
  getRemotes() {
    return this.cache.getOrSet(lib_models_repositoryStates_cache_keys.Keys.remotes, async () => {
      const remotesInfo = await this.git().getRemotes();
      let instances = remotesInfo.map(({
        name,
        url
      }) => new lib_models_remote.default(name, url));
      return new lib_models_remoteSet(instances);
    });
  }
  addRemote(name, url) {
    return this.invalidate(() => [...lib_models_repositoryStates_cache_keys.Keys.config.eachWithSetting(`remote.${name}.url`), ...lib_models_repositoryStates_cache_keys.Keys.config.eachWithSetting(`remote.${name}.fetch`), lib_models_repositoryStates_cache_keys.Keys.remotes],
    // eslint-disable-next-line no-shadow
    () => this.executePipelineAction('ADDREMOTE', async (name, url) => {
      await this.git().addRemote(name, url);
      return new lib_models_remote.default(name, url);
    }, name, url));
  }
  async getAheadCount(_branchName) {
    const bundle = await this.getStatusBundle();
    return bundle.branch?.aheadBehind.ahead ?? -1;
  }
  async getBehindCount(_branchName) {
    const bundle = await this.getStatusBundle();
    return bundle.branch?.aheadBehind.behind ?? -1;
  }
  getConfig(option, {
    local = false
  } = {}) {
    return this.cache.getOrSet(lib_models_repositoryStates_cache_keys.Keys.config.oneWith(option, {
      local
    }), () => {
      return this.git().getConfig(option, {
        local
      });
    });
  }
  directGetConfig(key, options = {}) {
    return this.getConfig(key, options);
  }
  // Direct blob access
  getBlobContents(sha) {
    return this.cache.getOrSet(lib_models_repositoryStates_cache_keys.Keys.blob.oneWith(sha), () => {
      return this.git().getBlobContents(sha);
    });
  }
  directGetBlobContents(sha) {
    return this.getBlobContents(sha);
  }
  // Discard history
  hasDiscardHistory(partialDiscardFilePath = null) {
    return this.discardHistory.hasHistory(partialDiscardFilePath);
  }
  getDiscardHistory(partialDiscardFilePath = null) {
    return this.discardHistory.getHistory(partialDiscardFilePath);
  }
  getLastHistorySnapshots(partialDiscardFilePath = null) {
    if (partialDiscardFilePath === null) {
      return this.discardHistory.getLastSnapshots(null);
    } else {
      return this.discardHistory.getLastSnapshots(partialDiscardFilePath);
    }
  }
  // Cache
  getCache() {
    return this.cache;
  }
  invalidate(spec, body, options = {}) {
    return body().then(result => {
      this.acceptInvalidation(spec, options);
      return result;
    }, err => {
      this.acceptInvalidation(spec, options);
      return Promise.reject(err);
    });
  }
}
lib_compositeGitStrategy.State.register(Present);
function partition(array, predicate) {
  const matches = [];
  const nonmatches = [];
  array.forEach(item => {
    if (predicate(item)) {
      matches.push(item);
    } else {
      nonmatches.push(item);
    }
  });
  return [matches, nonmatches];
}
class Cache {
  constructor() {
    this.storage = new Map();
    this.byGroup = new Map();
    this.emitter = new eventKit.eventKitExports.Emitter();
  }
  getOrSet(key, operation) {
    const primary = key.getPrimary();
    const existing = this.storage.get(primary);
    if (existing !== undefined) {
      existing.hits++;
      // TODO: Fix?
      return existing.promise;
    }
    const created = operation();
    this.storage.set(primary, {
      createdAt: performance.now(),
      hits: 0,
      promise: created
    });
    const groups = key.getGroups();
    for (let i = 0; i < groups.length; i++) {
      const group = groups[i];
      let groupSet = this.byGroup.get(group);
      if (groupSet === undefined) {
        groupSet = new Set();
        this.byGroup.set(group, groupSet);
      }
      groupSet.add(key);
    }
    this.didUpdate();
    return created;
  }
  invalidate(keys) {
    for (let i = 0; i < keys.length; i++) {
      keys[i].removeFromCache(this);
    }
    if (keys.length > 0) {
      this.didUpdate();
    }
  }
  keysInGroup(group) {
    return this.byGroup.get(group) || [];
  }
  removePrimary(primary) {
    this.storage.delete(primary);
    this.didUpdate();
  }
  removeFromGroup(group, key) {
    const groupSet = this.byGroup.get(group);
    groupSet && groupSet.delete(key);
    this.didUpdate();
  }
  [Symbol.iterator]() {
    return this.storage[Symbol.iterator]();
  }
  clear() {
    this.storage.clear();
    this.byGroup.clear();
    this.didUpdate();
  }
  didUpdate() {
    this.emitter.emit('did-update');
  }
  /* istanbul ignore next */
  onDidUpdate(callback) {
    return this.emitter.on('did-update', callback);
  }
  destroy() {
    this.emitter.dispose();
  }
}

exports.Cache = Cache;
exports.default = Present;
