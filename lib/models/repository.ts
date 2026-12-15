import { Disposable, Emitter } from 'event-kit';
import fs from 'fs-extra';
import pProps from 'p-props';
import path from 'path';

import ActionPipelineManager, {
  getNullActionPipelineManager
} from '../action-pipeline';
import CompositeGitStrategy, { GitStrategy } from '../composite-git-strategy';
import { PromptCallback } from '../git-prompt-server';
import { isErrorWithCode } from '../helpers';

import Author, { AbstractAuthor, NULL_AUTHOR } from './author';
import Branch, { AbstractBranch } from './branch';
import { AbstractRemote } from './remote';
import {
  Absent,
  AbsentGuess,
  Loading,
  LoadingGuess
} from './repository-states';
import { CacheKey } from './repository-states/cache/keys';
import type RepositoryState from './repository-states/state';
import type {
  SimpleMergeConflictItem,
  StateConstructor
} from './repository-states/state';
import type TrustedRepositoryStore from './trusted-repository-store';

const MERGE_MARKER_REGEX = /^(>|<){7} \S+$/m;

// Internal option keys used to designate the desired initial state of a Repository.
const initialStateSym = Symbol('initialState');

let uid = 0;

export type RepositoryConstructorOptions = {
  pipelineManager?: ActionPipelineManager;
  /**
   * Where the user's trust in repositories is recorded. Without one, a
   * repository whose config can run programs can't be trusted (and so never
   * loads).
   */
  trustStore?: TrustedRepositoryStore | null;
  [initialStateSym]?: StateConstructor;
};

type DidChangeStateEvent = {
  from: RepositoryState;
  to: RepositoryState;
};

export type SimpleFilePatch = {
  filePath: string;
  status: string;
};

// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging
class Repository {
  id: number;
  loadPromise: Promise<void>;
  git: GitStrategy;
  emitter = new Emitter();
  // Always set by the constructor's initial `transitionTo`.
  state!: RepositoryState;
  pipelineManager: ActionPipelineManager;
  trustStore: TrustedRepositoryStore | null;
  workingDirectoryPath: string | null;

  private _gitDirectoryPath?: string;

  constructor(
    workingDirectoryPath: string | null,
    gitStrategy: GitStrategy | undefined | null = undefined,
    options: RepositoryConstructorOptions = {}
  ) {
    this.id = uid++;
    this.workingDirectoryPath = workingDirectoryPath;
    this.git = gitStrategy || CompositeGitStrategy.create(workingDirectoryPath);

    this.loadPromise = new Promise<void>((resolve) => {
      const sub = this.onDidChangeState(() => {
        if (!this.isLoading()) {
          resolve();
          sub.dispose();
        } else if (this.isDestroyed()) {
          sub.dispose();
        }
      });
    });

    this.pipelineManager =
      options.pipelineManager || getNullActionPipelineManager();
    this.trustStore = options.trustStore ?? null;

    this.transitionTo(options[initialStateSym] || Loading);
  }

  static absent(options: RepositoryConstructorOptions = {}) {
    return new Repository(null, undefined, {
      [initialStateSym]: Absent,
      ...options
    });
  }

  static loadingGuess(options: RepositoryConstructorOptions = {}) {
    return new Repository(null, undefined, {
      [initialStateSym]: LoadingGuess,
      ...options
    });
  }

  static absentGuess(options: RepositoryConstructorOptions = {}) {
    return new Repository(null, undefined, {
      [initialStateSym]: AbsentGuess,
      ...options
    });
  }

  // STATE MANAGEMENT
  // ================

  transition(
    currentState: RepositoryState,
    StateConstructor: StateConstructor,
    ...payload: any[]
  ) {
    if (currentState !== this.state) {
      // Attempted transition from a non-active state, most likely from an asynchronous start() method.
      return Promise.resolve();
    }

    const nextState = new StateConstructor(this, ...payload);
    this.state = nextState;

    this.emitter.emit('did-change-state', {
      from: currentState,
      to: this.state
    });

    if (!this.isDestroyed()) {
      this.emitter.emit('did-update');
    }

    return this.state.start();
  }

  transitionTo(StateConstructor: StateConstructor, ...payload: unknown[]) {
    return this.transition(this.state, StateConstructor, ...payload);
  }

  getLoadPromise() {
    return this.isAbsent()
      ? Promise.reject(new Error('An absent repository will never load'))
      : this.loadPromise;
  }

  /**
   * Use `callback` to request user input from all git strategies.
   */
  setPromptCallback(callback: PromptCallback) {
    let implementers = this.git.getImplementers();
    for (let strategy of implementers) {
      strategy.setPromptCallback(callback);
    }
  }

  // Pipeline
  getPipeline(actionName: string) {
    const actionKey = this.pipelineManager.actionKeys[actionName];
    return this.pipelineManager.getPipeline(actionKey);
  }

  executePipelineAction<T, P extends unknown[] = unknown[]>(
    actionName: string,
    fn: (repo: Repository, ...args: P) => T,
    ...args: P
  ) {
    const pipeline = this.getPipeline(actionName);
    // @ts-ignore We know the repo will be the first parameter of fn, even if
    // we can't easily prove it.
    return pipeline.run<T, P>(fn, this, ...args);
  }

  // EVENT SUBSCRIPTION
  // ==================

  onDidDestroy(callback: () => unknown) {
    return this.emitter.on('did-destroy', callback);
  }

  onDidChangeState(callback: (event: DidChangeStateEvent) => unknown) {
    return this.emitter.on('did-change-state', callback);
  }

  onDidUpdate(callback: () => unknown): Disposable {
    return this.emitter.on('did-update', callback);
  }

  onDidGloballyInvalidate(callback: (spec: () => CacheKey[]) => unknown) {
    return this.emitter.on('did-globally-invalidate', callback);
  }

  onPullError(callback: () => unknown) {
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

  async pathHasMergeMarkers(relativePath: string) {
    try {
      let workdirPath = this.getWorkingDirectoryPath();
      if (workdirPath === null) {
        throw new Error(`No working directory path`);
      }
      const contents = await fs.readFile(path.join(workdirPath, relativePath), {
        encoding: 'utf8'
      });
      return MERGE_MARKER_REGEX.test(contents);
    } catch (error: unknown) {
      // EISDIR implies this is a submodule
      if (
        isErrorWithCode(error) &&
        (error.code === 'ENOENT' || error.code === 'EISDIR')
      ) {
        return false;
      }
      throw error;
    }
  }

  async getMergeMessage() {
    try {
      if (!this.getGitDirectoryPath()) {
        throw new Error('Expected git directory path');
      }
      const contents = await fs.readFile(
        path.join(this.getGitDirectoryPath()!, 'MERGE_MSG'),
        { encoding: 'utf8' }
      );
      return contents
        .split(/\n/)
        .filter((line) => line.length > 0 && !line.startsWith('#'))
        .join('\n');
    } catch (e) {
      return null;
    }
  }

  // STATE-INDEPENDENT ACCESSORS
  // ===========================

  getWorkingDirectoryPath() {
    return this.workingDirectoryPath;
  }

  setGitDirectoryPath(gitDirectoryPath: string) {
    this._gitDirectoryPath = gitDirectoryPath;
  }

  getGitDirectoryPath() {
    if (this._gitDirectoryPath) {
      return this._gitDirectoryPath;
    } else if (this.getWorkingDirectoryPath()) {
      return path.join(this.getWorkingDirectoryPath()!, '.git');
    } else {
      // Absent/Loading/etc.
      return null;
    }
  }

  isInState(stateName: string) {
    return this.state.constructor.name === stateName;
  }

  toString() {
    return `Repository(state=${
      this.state.constructor.name
    }, workdir="${this.getWorkingDirectoryPath()}")`;
  }

  // COMPOUND GETTERS
  // ================
  //
  // Accessor methods for data derived from other, state-provided getters.

  async getCurrentBranch(): Promise<AbstractBranch> {
    const branches = await this.getBranches();
    const head = branches.getHeadBranch();
    if (head.isPresent()) {
      return head;
    }

    const description = await this.getHeadDescription();
    return Branch.createDetached(description || 'no branch');
  }

  async getUnstagedChanges(): Promise<SimpleFilePatch[]> {
    const { unstagedFiles } = await this.getStatusBundle();
    return Object.keys(unstagedFiles)
      .sort()
      .map((filePath) => {
        return { filePath, status: unstagedFiles[filePath] };
      });
  }

  async getStagedChanges(): Promise<SimpleFilePatch[]> {
    const { stagedFiles } = await this.getStatusBundle();
    return Object.keys(stagedFiles)
      .sort()
      .map((filePath) => {
        return { filePath, status: stagedFiles[filePath] };
      });
  }

  async getMergeConflicts(): Promise<SimpleMergeConflictItem[]> {
    const { mergeConflictFiles } = await this.getStatusBundle();
    return Object.keys(mergeConflictFiles).map((filePath) => {
      return { filePath, status: mergeConflictFiles[filePath] };
    });
  }

  async isPartiallyStaged(fileName: string) {
    const { unstagedFiles, stagedFiles } = await this.getStatusBundle();
    const u = unstagedFiles[fileName];
    const s = stagedFiles[fileName];
    return (
      (u === 'modified' && s === 'modified') ||
      (u === 'modified' && s === 'added') ||
      (u === 'added' && s === 'deleted') ||
      (u === 'deleted' && s === 'modified')
    );
  }

  async getRemoteForBranch(branchName: string): Promise<AbstractRemote> {
    const name: string | null = await this.getConfig(
      `branch.${branchName}.remote`
    );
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

  async getCommitter(options = {}): Promise<AbstractAuthor> {
    const committer = await pProps({
      email: this.getConfig('user.email', options),
      name: this.getConfig('user.name', options)
    });

    return committer.name !== null && committer.email !== null
      ? new Author(committer.email, committer.name)
      : NULL_AUTHOR;
  }

  // todo (@annthurium, 3/2019): refactor GitHubTabController etc to use this method.
  async getCurrentGitHubRemote() {
    let currentRemote = null;

    const remotes = await this.getRemotes();

    const gitHubRemotes = remotes.filter((remote) => remote.isGithubRepo());
    const selectedRemoteName = await this.getConfig('atomGithub.currentRemote');
    currentRemote = gitHubRemotes.withName(selectedRemoteName);

    if (!currentRemote.isPresent() && gitHubRemotes.size() === 1) {
      currentRemote = Array.from(gitHubRemotes)[0];
    }
    // todo: handle the case where multiple remotes are available and no chosen remote is set.
    return currentRemote;
  }

  async hasGitHubRemote(_host: string, owner: string, name: string) {
    const remotes = await this.getRemotes();
    return remotes.matchingGitHubRepository(owner, name).length > 0;
  }
}

// The methods named here will be delegated to the current State.
//
// Duplicated here rather than just using `expectedDelegates` directly so that this file is grep-friendly for answering
// the question of "what all can a Repository do exactly".
const DELEGATES = [
  'isLoadingGuess',
  'isAbsentGuess',
  'isAbsent',
  'isLoading',
  'isEmpty',
  'isPresent',
  'isTooLarge',
  'isUnsafe',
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
  'trustRepository',
  'getUnsafePath',
  'getUnsafeRisk',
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
  'acceptInvalidation'
] as const;

type Delegate = (typeof DELEGATES)[number];

// Declaration merging tells TypeScript about the delegated methods, which are
// installed on the prototype below.
// eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unsafe-declaration-merging
interface Repository extends Pick<RepositoryState, Delegate> {}

export default Repository;

// The delegate names are computed, which TypeScript can't check, so index the
// prototype as a plain record.
const proto = Repository.prototype as unknown as Record<
  string,
  ((this: Repository, ...args: unknown[]) => unknown) & { displayName?: string }
>;

for (const delegate of DELEGATES) {
  proto[delegate] = function (...args: unknown[]) {
    const method = this.state[delegate] as (...args: unknown[]) => unknown;
    return method.apply(this.state, args);
  };
  proto[delegate].displayName = delegate;
}
