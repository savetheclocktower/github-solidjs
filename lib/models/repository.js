// @ts-nocheck Cannot handle the dynamic method declarations
import * as fs from 'fs-extra';
import * as path from 'path';

import yubikiri from 'yubikiri';
import { Emitter } from 'event-kit';

import { getNullActionPipelineManager } from '../action-pipeline';
import CompositeGitStrategy from '../composite-git-strategy';

import Author, { NULL_AUTHOR } from './author';
import Branch from './branch';

import { Loading, Absent, LoadingGuess, AbsentGuess } from './repository-states';

const MERGE_MARKER_REGEX = /^(>|<){7} \S+$/m;

// Internal option keys used to designate the desired initial state of a
// Repository.
const INITIAL_STATE_SYMBOL = Symbol('initialState');

export default class Repository {

  static absent(options) {
    return new Repository(
      null,
      null,
      {
        [INITIAL_STATE_SYMBOL]: Absent,
        ...options
      }
    );
  }

  static loadingGuess(options) {
    return new Repository(
      null,
      null,
      {
        [INITIAL_STATE_SYMBOL]: LoadingGuess,
        ...options
      }
    );
  }

  static absentGuess(options) {
    return new Repository(
      null,
      null,
      {
        [INITIAL_STATE_SYMBOL]: AbsentGuess,
        ...options
      }
    );
  }

  constructor(workingDirectoryPath, gitStrategy = null, options = {}) {
    console.error('Repository constructor!', workingDirectoryPath, gitStrategy, options);
    this.workingDirectoryPath = workingDirectoryPath;
    this.git = gitStrategy ?? CompositeGitStrategy.create(workingDirectoryPath);

    this.emitter = new Emitter();

    this.loadPromise = new Promise((resolve) => {
      let sub = this.onDidChangeState(() => {
        if (!this.isLoading()) {
          resolve();
          sub.dispose();
        } else if (this.isDestroyed()) {
          sub.dispose();
        }
      });
    });

    this.pipelineManager = options.pipelineManager ?? getNullActionPipelineManager();

    this.transitionTo(options[INITIAL_STATE_SYMBOL] || Loading);
  }

  transition(currentState, StateConstructor, ...payload) {
    if (currentState !== this.state) {
      // Stale transition.
      return Promise.resolve();
    }

    console.warn('[GitHub!?] Repository', currentState, StateConstructor, payload);
    let nextState = new StateConstructor(this, ...payload);
    this.state = nextState;

    this.emitter.emit(
      'did-change-state',
      { from: currentState, to: this.state }
    );

    if (!this.isDestroyed()) {
      this.emitter.emit('did-update');
    }

    let result = this.state.start();
    result.then(() => {
      console.log('[GitHub!?] Finished updating:', performance.now());
      this.emitter.emit('did-finish-updating');
    });
    return result;
  }

  transitionTo(StateConstructor, ...payload) {
    return this.transition(this.state, StateConstructor, ...payload);
  }

  getLoadPromise() {
    if (this.isAbsent()) {
      return Promise.reject(new Error('An absent repository will never load'));
    }
    return this.loadPromise;
  }

  setPromptCallback(callback) {
    for (let strategy of this.git.getImplementers()) {
      strategy.setPromptCallback(callback);
    }
  }

  // PIPELINE
  getPipeline(actionName) {
    let actionKey = this.pipelineManager.actionKeys[actionName];
    return this.pipelineManager.getPipeline(actionKey);
  }

  executePipelineAction(actionName, fn, ...args) {
    let pipeline = this.getPipeline(actionName);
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

  onDidFinishUpdating () {
    return this.emitter.on('did-finish-updating', callback);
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
      const contents = await fs.readFile(
        path.join(this.getWorkingDirectoryPath(), relativePath),
        { encoding: 'utf8' }
      );
      return MERGE_MARKER_REGEX.test(contents);
    } catch (e) {
      if (e.code === 'ENOENT' || e.code === 'EISDIR') {
        return false;
      } else {
        throw e;
      }
    }
  }

  async getMergeMessage() {
    try {
      const contents = await fs.readFile(
        path.join(this.getGitDirectoryPath(), 'MERGE_MSG'),
        { encoding: 'utf8' }
      );
      return contents.split(/\n/).filter((line) => {
        return line.length > 0 && !line.startsWith('#')
      }).join('\n');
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
    return this.state.constructor.name === stateName;
  }

  toString() {
    return `Repository(state=${this.state.constructor.name}, workdir="${this.getWorkingDirectoryPath()}")`;
  }

  // COMPOUND GETTERS
  // ================
  //
  // Accessor methods for data derived from other state-provided getters.

  async getCurrentBranch() {
    let branches = await this.getBranches();
    let head = branches.getHeadBranch();
    if (head.isPresent()) return head;

    let description = await this.getHeadDescription();
    return Branch.createDetached(description || 'no branch');
  }

  async getUnstagedChanges() {
    let { unstagedFiles } = await this.getStatusBundle();

    let result = Object.keys(unstagedFiles)
      .sort()
      .map(filePath => ({
        filePath,
        status: unstagedFiles[filePath]
      }));

    console.warn('[Repository][wtf] getUnstagedChanges:', result, performance.now());
    return result;
  }

  async getStagedChanges() {
    let { stagedFiles } = await this.getStatusBundle();

    return Object.keys(stagedFiles)
      .sort()
      .map(filePath => ({
        filePath,
        status: stagedFiles[filePath]
      }));
  }

  async getMergeConflicts() {
    let { mergeConflictFiles } = await this.getStatusBundle();
    return Object.keys(mergeConflictFiles).map(filePath => {
      return { filePath, status: mergeConflictFiles[filePath] };
    });
  }

  async isPartiallyStaged(fileName) {
    let { unstagedFiles, stagedFiles } = await this.getStatusBundle();
    let u = unstagedFiles[fileName];
    let s = stagedFiles[fileName];
    return (u === 'modified' && s === 'modified') ||
      (u === 'modified' && s === 'added') ||
      (u === 'added' && s === 'deleted') ||
      (u === 'deleted' && s === 'modified');
  }

  async getRemoteForBranch(branchName) {
    let name = await this.getConfig(`branch.${branchName}.remote`);
    return (await this.getRemotes()).withName(name);
  }

  async saveDiscardHistory() {
    if (this.isDestroyed()) return;
    let historySha = await this.createDiscardHistoryBlob();
    if (this.isDestroyed()) return;
    await this.setConfig('atomGithub.historySha', historySha);
  }

  async getCommitter(options = {}) {
    let committer = await yubikiri({
      email: this.getConfig('user.email', options),
      name: this.getConfig('user.name', options)
    });

    return committer.name !== null && committer.email !== null
      ? new Author(committer.email, committer.name)
      : NULL_AUTHOR;
  }

  async getCurrentGitHubRemote() {
    let currentRemote = null;
    let remotes = await this.getRemotes();
    let gitHubRemotes = remotes.filter(remote => remote.isGithubRepo());
    let selectedRemoteName = await this.getConfig('atomGithub.currentRemote');
    currentRemote = gitHubRemotes.withName(selectedRemoteName);

    if (!currentRemote.isPresent() && gitHubRemotes.size() === 1) {
      currentRemote = Array.from(gitHubRemotes)[0];
    }

    // TODO: handle the case where multiple remotes are available and no chosen
    // remote is set.
    return currentRemote;
  }

  async hasGitHubRemote(_host, owner, name) {
    const remotes = await this.getRemotes();
    return remotes.matchingGitHubRepository(owner, name).length > 0;
  }

}

// The methods named here will be delegated to the current State.
//
// Duplicated here rather than just using `expectedDelegates` directly so that
// this file is grep-friendly for answering the question of "what all can a
// Repository do exactly?".
const delegates = [
  'isLoadingGuess',
  'isAbsentGuess',
  'isAbsent',
  'isLoading',
  'isEmpty',
  'isPresent',
  'isTooLarge',
  'isDestroyed',

  'isUndetermined',
  'showGitTabInit',
  'showGitTabInitInProgress',
  'showGitTabLoading',
  'showStatusBarTiles',
  'hasDirectory',
  'isPublishable',

  'init',
  'clone',
  'destroy',
  'refresh',
  'observeFilesystemChange',
  'updateCommitMessageAfterFileSystemChange',

  'stageFiles',
  'unstageFiles',
  'stageFilesFromParentCommit',
  'stageFileModeChange',
  'stageFileSymlinkChange',
  'applyPatchToIndex',
  'applyPatchToWorkdir',

  'commit',

  'merge',
  'abortMerge',
  'checkoutSide',
  'mergeFile',
  'writeMergeConflictToIndex',

  'checkout',
  'checkoutPathsAtRevision',

  'undoLastCommit',

  'fetch',
  'pull',
  'push',

  'setConfig',

  'createBlob',
  'expandBlobToFile',

  'createDiscardHistoryBlob',
  'updateDiscardHistory',
  'storeBeforeAndAfterBlobs',
  'restoreLastDiscardInTempFiles',
  'popDiscardHistory',
  'clearDiscardHistory',
  'discardWorkDirChangesForPaths',

  'getStatusBundle',
  'getStatusesForChangedFiles',
  'getFilePatchForPath',
  'getDiffsForFilePath',
  'getStagedChangesPatch',
  'readFileFromIndex',

  'getLastCommit',
  'getCommit',
  'getRecentCommits',
  'isCommitPushed',

  'getAuthors',

  'getBranches',
  'getHeadDescription',

  'isMerging',
  'isRebasing',

  'getRemotes',
  'addRemote',

  'getAheadCount',
  'getBehindCount',

  'getConfig',
  'unsetConfig',

  'getBlobContents',

  'hasDiscardHistory',
  'getDiscardHistory',
  'getLastHistorySnapshots',

  'getOperationStates',

  'setCommitMessage',
  'getCommitMessage',
  'fetchCommitMessageTemplate',
  'getCache',
  'acceptInvalidation',
];

for (let i = 0; i < delegates.length; i++) {
  const delegate = delegates[i];

  Repository.prototype[delegate] = function (...args) {
    return this.state[delegate](...args);
  };
  Repository.prototype[delegate].displayName = delegate;
}
