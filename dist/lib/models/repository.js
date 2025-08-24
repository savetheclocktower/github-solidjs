'use strict';

var eventKit = require('../../event-kit-C8-2dERA.js');
var index = require('../../index-Bd1Ept0Z.js');
var index$1 = require('../../index-Cpnpdtc7.js');
var path = require('path');
var lib_actionPipeline = require('../action-pipeline.js');
var lib_compositeGitStrategy = require('../../git-shell-out-strategy-Chrx3bGS.js');
var lib_atom_atomTextEditor = require('../../helpers-DimZuspN.js');
var lib_models_author = require('./author.js');
var lib_models_branch = require('./branch.js');
var lib_models_repositoryStates_loading = require('./repository-states/loading.js');
var lib_models_repositoryStates_loadingGuess = require('./repository-states/loading-guess.js');
var lib_models_repositoryStates_absent = require('./repository-states/absent.js');
var lib_models_repositoryStates_absentGuess = require('./repository-states/absent-guess.js');
require('./repository-states/cloning.js');
require('./repository-states/destroyed.js');
require('./repository-states/empty.js');
require('./repository-states/initializing.js');
require('./repository-states/present.js');
require('./repository-states/too-large.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../../index-CIp3_uWr.js');
require('electron');
require('child_process');
require('dugite');
require('os');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('./patch/file.js');
require('../views/git-timings-view.js');
require('../../web-A_fTijwr.js');
require('../../solid-z-Hc6QoT.js');
require('atom');
require('../atom/octicon.js');
require('../../index-Br9Te2i6.js');
require('../worker-manager.js');
require('querystring');
require('events');
require('../atom/pane-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../views/loading-view.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../items/commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('../views/observe-model.js');
require('./model-observer.js');
require('../controllers/commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../items/issueish-detail-item.js');
require('./patch/patch-buffer.js');
require('./branch-set.js');
require('./commit.js');
require('./patch/builder.js');
require('./patch/file-patch.js');
require('./patch/patch.js');
require('./patch/hunk.js');
require('./patch/region.js');
require('./patch/multi-file-patch.js');
require('./operation-states.js');
require('./remote-set.js');
require('./remote.js');
require('./endpoint.js');
require('./repository-states/cache/keys.js');
require('./discard-history.js');
require('./discard-history-stores.js');
require('./workspace-change-observer.js');
require('./event-logger.js');

const MERGE_MARKER_REGEX = /^(>|<){7} \S+$/m;
// Internal option keys used to designate the desired initial state of a Repository.
const initialStateSym = Symbol('initialState');
let uid = 0;
class Repository {
  constructor(workingDirectoryPath, gitStrategy = undefined, options = {}) {
    this.emitter = new eventKit.eventKitExports.Emitter();
    this.id = uid++;
    this.workingDirectoryPath = workingDirectoryPath;
    this.git = gitStrategy || lib_compositeGitStrategy.CompositeGitStrategy.create(workingDirectoryPath);
    this.loadPromise = new Promise(resolve => {
      const sub = this.onDidChangeState(() => {
        if (!this.isLoading()) {
          resolve();
          sub.dispose();
        } else if (this.isDestroyed()) {
          sub.dispose();
        }
      });
    });
    this.pipelineManager = options.pipelineManager || lib_actionPipeline.getNullActionPipelineManager();
    this.transitionTo(options[initialStateSym] || lib_models_repositoryStates_loading);
    if (typeof this.state === 'undefined') {
      throw new Error('Impossible!');
    }
  }
  static absent(options = {}) {
    return new Repository(null, undefined, {
      [initialStateSym]: lib_models_repositoryStates_absent,
      ...options
    });
  }
  static loadingGuess(options = {}) {
    return new Repository(null, undefined, {
      [initialStateSym]: lib_models_repositoryStates_loadingGuess,
      ...options
    });
  }
  static absentGuess(options = {}) {
    return new Repository(null, undefined, {
      [initialStateSym]: lib_models_repositoryStates_absentGuess,
      ...options
    });
  }
  // STATE MANAGEMENT
  // ================
  transition(currentState, StateConstructor, ...payload) {
    if (currentState !== this.state) {
      // Attempted transition from a non-active state, most likely from an asynchronous start() method.
      return Promise.resolve();
    }
    // @ts-ignore TODO
    const nextState = new StateConstructor(this, ...payload);
    this.state = nextState;
    this.emitter.emit('did-change-state', {
      from: currentState,
      to: this.state
    });
    if (!this.isDestroyed()) {
      this.emitter.emit('did-update');
    }
    if (!this.state) {
      throw new Error(`Expected state`);
    }
    return this.state.start();
  }
  transitionTo(StateConstructor, ...payload) {
    return this.transition(this.state, StateConstructor, ...payload);
  }
  getLoadPromise() {
    return this.isAbsent() ? Promise.reject(new Error('An absent repository will never load')) : this.loadPromise;
  }
  /**
   * Use `callback` to request user input from all git strategies.
   */
  setPromptCallback(callback) {
    // @ts-ignore
    let implementers = this.git.getImplementers();
    for (let strategy of implementers) {
      strategy.setPromptCallback(callback);
    }
  }
  // Pipeline
  getPipeline(actionName) {
    const actionKey = this.pipelineManager.actionKeys[actionName];
    return this.pipelineManager.getPipeline(actionKey);
  }
  executePipelineAction(actionName, fn, ...args) {
    const pipeline = this.getPipeline(actionName);
    // @ts-ignore We know the repo will be the first parameter of fn, even if
    // we can't easily prove it.
    return pipeline.run(fn, this, ...args);
  }
  // EVENT SUBSCRIPTION
  // ==================
  onDidDestroy(callback) {
    return this.emitter.on('did-destroy', callback);
  }
  onDidChangeState(callback) {
    return this.emitter.on('did-change-state', callback);
  }
  onDidUpdate(callback) {
    return this.emitter.on('did-update', callback);
  }
  onDidGloballyInvalidate(callback) {
    return this.emitter.on('did-globally-invalidate', callback);
  }
  onPullError(callback) {
    return this.emitter.on('pull-error', callback);
  }
  didPullError() {
    return this.emitter.emit('pull-error');
  }
  // STATE-INDEPENDENT ACTIONS
  // =========================
  //
  // Actions that use direct filesystem access or otherwise don't need
  // `this.git` to be available.
  async pathHasMergeMarkers(relativePath) {
    try {
      let workdirPath = this.getWorkingDirectoryPath();
      if (workdirPath === null) {
        throw new Error(`No working directory path`);
      }
      const contents = await index.fs.readFile(path.join(workdirPath, relativePath), {
        encoding: 'utf8'
      });
      return MERGE_MARKER_REGEX.test(contents);
    } catch (error) {
      if (!lib_atom_atomTextEditor.isErrorWithCode(error)) return;
      // EISDIR implies this is a submodule
      if (error.code === 'ENOENT' || error.code === 'EISDIR') {
        return false;
      } else {
        throw error;
      }
    }
  }
  async getMergeMessage() {
    try {
      if (!this.getGitDirectoryPath()) {
        throw new Error('Expected git directory path');
      }
      const contents = await index.fs.readFile(path.join(this.getGitDirectoryPath(), 'MERGE_MSG'), {
        encoding: 'utf8'
      });
      return contents.split(/\n/).filter(line => line.length > 0 && !line.startsWith('#')).join('\n');
    } catch (e) {
      return null;
    }
  }
  // STATE-INDEPENDENT ACCESSORS
  // ===========================
  getWorkingDirectoryPath() {
    return this.workingDirectoryPath;
  }
  setGitDirectoryPath(gitDirectoryPath) {
    this._gitDirectoryPath = gitDirectoryPath;
  }
  getGitDirectoryPath() {
    if (this._gitDirectoryPath) {
      return this._gitDirectoryPath;
    } else if (this.getWorkingDirectoryPath()) {
      return path.join(this.getWorkingDirectoryPath(), '.git');
    } else {
      // Absent/Loading/etc.
      return null;
    }
  }
  isInState(stateName) {
    if (!this.state) return false;
    return this.state.constructor.name === stateName;
  }
  toString() {
    return `Repository(state=${this.state?.constructor.name ?? 'Invalid'}, workdir="${this.getWorkingDirectoryPath()}")`;
  }
  // COMPOUND GETTERS
  // ================
  //
  // Accessor methods for data derived from other, state-provided getters.
  async getCurrentBranch() {
    const branches = await this.getBranches();
    const head = branches.getHeadBranch();
    if (head.isPresent()) {
      return head;
    }
    const description = await this.getHeadDescription();
    return lib_models_branch.default.createDetached(description || 'no branch');
  }
  async getUnstagedChanges() {
    const {
      unstagedFiles
    } = await this.getStatusBundle();
    return Object.keys(unstagedFiles).sort().map(filePath => {
      return {
        filePath,
        status: unstagedFiles[filePath]
      };
    });
  }
  async getStagedChanges() {
    const {
      stagedFiles
    } = await this.getStatusBundle();
    return Object.keys(stagedFiles).sort().map(filePath => {
      return {
        filePath,
        status: stagedFiles[filePath]
      };
    });
  }
  async getMergeConflicts() {
    const {
      mergeConflictFiles
    } = await this.getStatusBundle();
    return Object.keys(mergeConflictFiles).map(filePath => {
      return {
        filePath,
        status: mergeConflictFiles[filePath]
      };
    });
  }
  async isPartiallyStaged(fileName) {
    const {
      unstagedFiles,
      stagedFiles
    } = await this.getStatusBundle();
    const u = unstagedFiles[fileName];
    const s = stagedFiles[fileName];
    return u === 'modified' && s === 'modified' || u === 'modified' && s === 'added' || u === 'added' && s === 'deleted' || u === 'deleted' && s === 'modified';
  }
  async getRemoteForBranch(branchName) {
    const name = await this.getConfig(`branch.${branchName}.remote`);
    return (await this.getRemotes()).withName(name);
  }
  async saveDiscardHistory() {
    if (this.isDestroyed()) {
      return;
    }
    const historySha = await this.createDiscardHistoryBlob();
    if (this.isDestroyed()) {
      return;
    }
    await this.setConfig('atomGithub.historySha', historySha);
  }
  async getCommitter(options = {}) {
    const committer = await index$1.pProps({
      email: this.getConfig('user.email', options),
      name: this.getConfig('user.name', options)
    });
    return committer.name !== null && committer.email !== null ? new lib_models_author.default(committer.email, committer.name) : lib_models_author.NULL_AUTHOR;
  }
  // todo (@annthurium, 3/2019): refactor GitHubTabController etc to use this method.
  async getCurrentGitHubRemote() {
    let currentRemote = null;
    const remotes = await this.getRemotes();
    const gitHubRemotes = remotes.filter(remote => remote.isGithubRepo());
    const selectedRemoteName = await this.getConfig('atomGithub.currentRemote');
    currentRemote = gitHubRemotes.withName(selectedRemoteName);
    if (!currentRemote.isPresent() && gitHubRemotes.size() === 1) {
      currentRemote = Array.from(gitHubRemotes)[0];
    }
    // todo: handle the case where multiple remotes are available and no chosen remote is set.
    return currentRemote;
  }
  async hasGitHubRemote(_host, owner, name) {
    const remotes = await this.getRemotes();
    return remotes.matchingGitHubRepository(owner, name).length > 0;
  }
}
// The methods named here will be delegated to the current State.
//
// Duplicated here rather than just using `expectedDelegates` directly so that this file is grep-friendly for answering
// the question of "what all can a Repository do exactly".
const delegates = ['isLoadingGuess', 'isAbsentGuess', 'isAbsent', 'isLoading', 'isEmpty', 'isPresent', 'isTooLarge', 'isDestroyed', 'isUndetermined', 'showGitTabInit', 'showGitTabInitInProgress', 'showGitTabLoading', 'showStatusBarTiles', 'hasDirectory', 'isPublishable', 'init', 'clone', 'destroy', 'refresh', 'observeFilesystemChange', 'updateCommitMessageAfterFileSystemChange', 'stageFiles', 'unstageFiles', 'stageFilesFromParentCommit', 'stageFileModeChange', 'stageFileSymlinkChange', 'applyPatchToIndex', 'applyPatchToWorkdir', 'commit', 'merge', 'abortMerge', 'checkoutSide', 'mergeFile', 'writeMergeConflictToIndex', 'checkout', 'checkoutPathsAtRevision', 'undoLastCommit', 'fetch', 'pull', 'push', 'setConfig', 'createBlob', 'expandBlobToFile', 'createDiscardHistoryBlob', 'updateDiscardHistory', 'storeBeforeAndAfterBlobs', 'restoreLastDiscardInTempFiles', 'popDiscardHistory', 'clearDiscardHistory', 'discardWorkDirChangesForPaths', 'getStatusBundle', 'getStatusesForChangedFiles', 'getFilePatchForPath', 'getDiffsForFilePath', 'getStagedChangesPatch', 'readFileFromIndex', 'getLastCommit', 'getCommit', 'getRecentCommits', 'isCommitPushed', 'getAuthors', 'getBranches', 'getHeadDescription', 'isMerging', 'isRebasing', 'getRemotes', 'addRemote', 'getAheadCount', 'getBehindCount', 'getConfig', 'unsetConfig', 'getBlobContents', 'hasDiscardHistory', 'getDiscardHistory', 'getLastHistorySnapshots', 'getOperationStates', 'setCommitMessage', 'getCommitMessage', 'fetchCommitMessageTemplate', 'getCache', 'acceptInvalidation'];
for (let i = 0; i < delegates.length; i++) {
  const delegate = delegates[i];
  Repository.prototype[delegate] = function (...args) {
    // @ts-ignore
    return this.state[delegate](...args);
  };
  // @ts-ignore
  Repository.prototype[delegate].displayName = delegate;
}

module.exports = Repository;
