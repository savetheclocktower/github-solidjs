import path from 'path';
import { Diff } from 'what-the-diff';

import CompositeGitStrategy from '../../composite-git-strategy';
import type { ObjectFormat } from '../../object-format';
import { AbstractAuthor } from '../author';
import BranchSet from '../branch-set';
import { AbstractCommit, NULL_COMMIT } from '../commit';
import { MergeResult } from '../discard-history';
import { HistorySnapshotWithFilePath } from '../discard-history-stores';
import OperationStates, { NULL_OPERATION_STATES } from '../operation-states';
import { BuildFilePatchOptions } from '../patch/builder';
import MultiFilePatch from '../patch/multi-file-patch';
import PatchBuffer from '../patch/patch-buffer';
import Remote, { AbstractRemote } from '../remote';
import RemoteSet from '../remote-set';
import Repository from '../repository';

import { AbstractCacheKey, CacheKey, Keys } from './cache/keys';

export interface GitGetFilePatchForPathOptions<TPayload = unknown> {
  staged?: boolean;
  patchBuffer?: PatchBuffer | null;
  builder?: BuildFilePatchOptions;
  before?: () => TPayload;
  after?: (patch: MultiFilePatch, payload: TPayload) => unknown;
}

export interface GitMethodOptions {
  init: {
    /** Omit to let git choose, as a bare `git init` would. */
    objectFormat?: ObjectFormat;
  };
  commit: {
    verbatim?: boolean;
    coAuthors?: AbstractAuthor[];
    amend?: boolean;
    allowEmpty?: boolean;
  };
  checkout: {
    createNew?: boolean;
    startPoint?: string;
    track?: boolean;
  };
  fetch: { remoteName?: string };
  pull: {
    remoteName?: string;
    refSpec?: string;
    ffOnly?: boolean;
  };
  push: {
    refSpec?: string;
    ffOnly?: boolean;
    setUpstream?: boolean;
    force?: boolean;
    remote?: AbstractRemote;
  };
  setConfig: {
    replaceAll?: boolean;
    global?: boolean;
    add?: boolean;
  };
  getFilePatchForPath: GitGetFilePatchForPathOptions;
  getStagedChangesPatch: {
    builder?: Partial<BuildFilePatchOptions>;
    patchBuffer?: PatchBuffer;
    before?: () => unknown;
    after?: (patch: MultiFilePatch, payload: unknown) => void;
  };
  getRecentCommits: {
    max?: number;
    ref?: string;
    includeUnborn?: boolean;
    includePatch?: boolean;
  };
  getAuthors: { max?: number; ref?: string };
  getConfig: { local?: boolean };
  directGetConfig: { local?: boolean };
  setCommitMessage: { suppressUpdate?: boolean };

  doClone: {
    noLocal?: boolean;
    bare?: boolean;
    recursive?: boolean;
    sourceRemoteName?: string;
    signal?: AbortSignal;
  };

  acceptInvalidation: { globally?: boolean };
}

export abstract class AbstractState {
  abstract fetchCommitMessageTemplate(): Promise<string>;

  abstract init(): Promise<void>;
  abstract clone(
    remoteUrl?: string,
    remoteName?: string,
    signal?: AbortSignal
  ): Promise<void>;
  abstract destroy(): Promise<void>;

  abstract stageFiles(paths: string[]): Promise<string>;
  abstract unstageFiles(paths: string[]): Promise<string>;
  abstract stageFilesFromParentCommit(paths: string[]): Promise<string>;
  // abstract stageFileModeChange(
  //   fileName: string,
  //   newMode: string
  // ): Promise<string>;

  abstract getCache(): Cache | null;
}

export type StatusCode = 'A' | 'M' | 'D' | 'U' | 'T' | 'R' | 'C';
export type StatusName =
  | 'added'
  | 'modified'
  | 'deleted'
  | 'unmerged'
  | 'typechange'
  | 'renamed'
  | 'created';

const STATUS_MAP: Record<StatusCode, StatusName> = {
  A: 'added',
  M: 'modified',
  D: 'deleted',
  U: 'unmerged',
  T: 'typechange',
  R: 'renamed',
  C: 'created'
};

export function statusNameForStatusCode(code: StatusCode) {
  return STATUS_MAP[code];
}

export function isStatusCode(item: any): item is StatusCode {
  if (typeof item !== 'string') return false;
  return item in STATUS_MAP;
}

export type RawStatusEntry = {
  filePath: string;
  origFilePath?: string;
  stagedStatus: StatusCode;
  unstagedStatus: StatusCode;
};

type RawStatusEntryWithOrigFilePath = RawStatusEntry & {
  origFilePath: string;
};

export type RawStatusParseResult = {
  branch?: {
    aheadBehind: {
      ahead: number | null;
      behind: number | null;
    };
  };
  changedEntries?: RawStatusEntry[];
  untrackedEntries?: RawStatusEntry[];
  renamedEntries?: RawStatusEntryWithOrigFilePath[];
  unmergedEntries?: RawStatusEntry[];
  ignoredEntries?: RawStatusEntry[];
};

type MergeConflictStatus = {
  file: string;
  ours: StatusName;
  theirs: StatusName;
};

export type SimpleMergeConflictItem = {
  filePath: string;
  status: MergeConflictStatus;
};

export type StatusBundle = RawStatusParseResult & {
  unstagedFiles: Record<string, string>;
  stagedFiles: Record<string, string>;
  mergeConflictFiles: Record<string, MergeConflictStatus>;
  branch?: {
    oid?: string | null;
    head?: string | null;
    upstream?: string | null;
    aheadBehind: {
      ahead: number | null;
      behind: number | null;
    };
  };
};

export type Statuses = Pick<
  StatusBundle,
  'stagedFiles' | 'unstagedFiles' | 'mergeConflictFiles'
>;

/** What to tell the user about a repository that isn't trusted yet. */
export interface UnsafeRisk {
  /** Completes the sentence "The repository at <path> …". */
  summary: string;
  /** The body of the dialog that asks the user to trust it. */
  detail: string;
}

export interface StateConstructor {
  name: string;
  new (repository: Repository, ...rest: any[]): State;
}

/**
 * Map of registered subclasses to allow states to transition to one another without circular dependencies.
 * Subclasses of `State` should call `State.register` to add themselves here.
 */
const stateConstructors = new Map<string, StateConstructor>();

/**
 * Base class for Repository states. Implements default "null" behavior.
 */
export default class State implements AbstractState {
  repository: Repository;

  constructor(repository: Repository) {
    this.repository = repository;
  }

  static register(Subclass: StateConstructor) {
    stateConstructors.set(Subclass.name, Subclass);
  }

  // This state has just been entered. Perform any asynchronous initialization that needs to occur.
  start() {
    return Promise.resolve();
  }

  // STATE PROBE PREDICATES
  // ======================
  //
  // Allow external callers to identify which state a `Repository` is in, if
  // necessary.

  isLoadingGuess() {
    return false;
  }

  isAbsentGuess() {
    return false;
  }

  isAbsent() {
    return false;
  }

  isLoading() {
    return false;
  }

  isEmpty() {
    return false;
  }

  isPresent() {
    return false;
  }

  isTooLarge() {
    return false;
  }

  /**
   * Whether the package won't run Git in the repository until the user trusts
   * it; see `Untrusted`.
   */
  isUnsafe() {
    return false;
  }

  isDestroyed() {
    return false;
  }

  // BEHAVIOR PROBE PREDICATES
  // =========================
  //
  // Determine specific rendering behavior based on the current state.

  isUndetermined() {
    return false;
  }

  showGitTabInit() {
    return false;
  }

  showGitTabInitInProgress() {
    return false;
  }

  showGitTabLoading() {
    return false;
  }

  showStatusBarTiles() {
    return false;
  }

  hasDirectory() {
    return true;
  }

  isPublishable() {
    return false;
  }

  // LIFECYCLE ACTIONS
  // =================
  //
  // These generally default to rejecting a `Promise` with an error.

  async init(_options: GitMethodOptions['init'] = {}) {
    return unsupportedOperationPromise<void>(this, 'init');
  }

  async clone(
    _remoteUrl?: string,
    _remoteName?: string,
    _signal?: AbortSignal
  ) {
    return unsupportedOperationPromise<void>(this, 'clone');
  }

  /** Records the user's trust in an `Untrusted` repository, then reloads it. */
  async trustRepository() {
    return unsupportedOperationPromise<void>(this, 'trustRepository');
  }

  /** The path of an `Untrusted` repository; otherwise `null`. */
  getUnsafePath(): string | null {
    return null;
  }

  /** Why an `Untrusted` repository isn't trusted; otherwise `null`. */
  getUnsafeRisk(): UnsafeRisk | null {
    return null;
  }

  destroy() {
    return this.transitionTo('Destroyed');
  }

  refresh() {
    // No-op
  }

  observeFilesystemChange(_events: unknown[]) {
    this.repository.refresh();
  }

  updateCommitMessageAfterFileSystemChange(_events: unknown[]) {
    // This is only used in unit tests.
    this.repository.refresh();
  }

  // GIT OPERATIONS
  // ==============
  //
  // These default to rejecting a `Promise` with an error stating that the
  // operation is not supported in the current state.

  // Staging and unstaging

  async stageFiles(_paths: string[]) {
    return unsupportedOperationPromise<string>(this, 'stageFiles');
  }

  async unstageFiles(_paths: string[]) {
    return unsupportedOperationPromise<string>(this, 'unstageFiles');
  }

  async stageFilesFromParentCommit(_paths: string[]) {
    return unsupportedOperationPromise<string>(
      this,
      'stageFilesFromParentCommit'
    );
  }

  async stageFileModeChange(_fileName: string, _newMode: string): Promise<any> {
    return unsupportedOperationPromise(this, 'stageFileModeChange');
  }

  async stageFileSymlinkChange(_relPath: string) {
    return unsupportedOperationPromise(this, 'stageFileSymlinkChange');
  }

  async applyPatchToIndex(_patch: MultiFilePatch) {
    return unsupportedOperationPromise(this, 'applyPatchToIndex');
  }

  async applyPatchToWorkdir(_patch: MultiFilePatch) {
    return unsupportedOperationPromise(this, 'applyPatchToWorkdir');
  }

  // Committing

  async commit(
    _message: string,
    _options: GitMethodOptions['commit'] = {}
  ): Promise<any> {
    return unsupportedOperationPromise(this, 'commit');
  }

  // Merging

  async merge(_branchName: string) {
    return unsupportedOperationPromise(this, 'merge');
  }

  async abortMerge() {
    return unsupportedOperationPromise(this, 'abortMerge');
  }

  async checkoutSide(_side: string, _paths: string[]) {
    return unsupportedOperationPromise(this, 'checkoutSide');
  }

  async mergeFile(
    _oursPath: string,
    _commonBasePath: string,
    _theirsPath: string,
    _resultPath: string
  ) {
    return unsupportedOperationPromise(this, 'mergeFile');
  }

  writeMergeConflictToIndex(
    _filePath: string,
    _commonBaseSha: string | null | undefined,
    _oursSha: string | null | undefined,
    _theirsSha: string | null | undefined
  ) {
    return unsupportedOperationPromise(this, 'writeMergeConflictToIndex');
  }

  // Checkout

  checkout(_revision: string, _options = {}) {
    return unsupportedOperationPromise(this, 'checkout');
  }

  checkoutPathsAtRevision(_paths: string[], _revision = 'HEAD') {
    return unsupportedOperationPromise(this, 'checkoutPathsAtRevision');
  }

  // Reset

  undoLastCommit() {
    return unsupportedOperationPromise(this, 'undoLastCommit');
  }

  // Remote interactions

  fetch(_branchName: string, _options: { remoteName?: string } = {}) {
    return unsupportedOperationPromise(this, 'fetch');
  }

  pull(_branchName: string, _options: GitMethodOptions['pull'] = {}) {
    return unsupportedOperationPromise(this, 'pull');
  }

  push(_branchName: string, _options: GitMethodOptions['push'] = {}) {
    return unsupportedOperationPromise(this, 'push');
  }

  // Configuration

  async setConfig(
    optionName: string,
    value: string,
    options: GitMethodOptions['setConfig'] = {}
  ): Promise<any> {
    let result = await this.workdirlessGit().setConfig(
      optionName,
      value,
      options
    );
    this.didUpdate();
    if (options.global) {
      this.didGloballyInvalidate(() => Keys.config.eachWithSetting(optionName));
    }
    return result;
  }

  unsetConfig(_option: string) {
    return unsupportedOperationPromise(this, 'unsetConfig');
  }

  // Direct blob interactions

  createBlob(_options: { filePath?: string; stdin?: string } = {}): any {
    return unsupportedOperationPromise(this, 'createBlob');
  }

  expandBlobToFile(_absFilePath: string, _sha: string) {
    return unsupportedOperationPromise(this, 'expandBlobToFile');
  }

  // Discard history

  createDiscardHistoryBlob(): Promise<any> {
    return unsupportedOperationPromise(this, 'createDiscardHistoryBlob');
  }

  updateDiscardHistory() {
    return unsupportedOperationPromise(this, 'updateDiscardHistory');
  }

  storeBeforeAndAfterBlobs(
    _filePaths: string[],
    _isSafe: () => boolean | Promise<boolean>,
    _destructiveAction: () => unknown,
    _partialDiscardFilePath: string | null = null
  ) {
    return unsupportedOperationPromise(this, 'storeBeforeAndAfterBlobs');
  }

  async restoreLastDiscardInTempFiles(
    _isSafe: () => boolean,
    _partialDiscardFilePath: string | null = null
  ): Promise<MergeResult[]> {
    return unsupportedOperationPromise(this, 'restoreLastDiscardInTempFiles');
  }

  popDiscardHistory(_partialDiscardFilePath: string | null = null) {
    return unsupportedOperationPromise(this, 'popDiscardHistory');
  }

  clearDiscardHistory(_partialDiscardFilePath: string | null = null) {
    return unsupportedOperationPromise(this, 'clearDiscardHistory');
  }

  discardWorkDirChangesForPaths(_paths: string[]) {
    return unsupportedOperationPromise(this, 'discardWorkDirChangesForPaths');
  }

  // ACCESSORS
  // =========
  //
  // When possible, these default to "empty" results when invoked in states
  // that don't have information available, or fail in a way that's consistent
  // with the requested information not being found.

  // Index queries

  getStatusBundle() {
    return Promise.resolve<StatusBundle>({
      stagedFiles: {},
      unstagedFiles: {},
      mergeConflictFiles: {},
      branch: {
        oid: null,
        head: null,
        upstream: null,
        aheadBehind: { ahead: null, behind: null }
      }
    });
  }

  getStatusesForChangedFiles() {
    return Promise.resolve<Statuses>({
      stagedFiles: {},
      unstagedFiles: {},
      mergeConflictFiles: {}
    });
  }

  getFilePatchForPath(
    _filePath: string,
    _options?: GitMethodOptions['getFilePatchForPath']
  ) {
    return Promise.resolve(MultiFilePatch.createNull());
  }

  getDiffsForFilePath(_filePath: string, _options?: unknown) {
    return Promise.resolve<Diff[]>([]);
  }

  getStagedChangesPatch(
    _options: GitMethodOptions['getStagedChangesPatch'] = {}
  ) {
    return Promise.resolve(MultiFilePatch.createNull());
  }

  readFileFromIndex(filePath: string): Promise<string> {
    return Promise.reject(
      new Error(
        `fatal: Path ${filePath} does not exist (neither on disk nor in the index).`
      )
    );
  }

  // Commit access

  async getLastCommit(): Promise<AbstractCommit> {
    return NULL_COMMIT;
  }

  async getCommit(_sha: string): Promise<AbstractCommit> {
    return NULL_COMMIT;
  }

  async getRecentCommits(
    _options: GitMethodOptions['getRecentCommits'] = {}
  ): Promise<AbstractCommit[]> {
    return [];
  }

  async isCommitPushed(_sha: string) {
    return false;
  }

  // Author information

  async getAuthors(
    _options: GitMethodOptions['getAuthors'] = {}
  ): Promise<AbstractAuthor[]> {
    return [];
  }

  // Branches

  async getBranches() {
    return new BranchSet();
  }

  async getHeadDescription() {
    return '(no repository)';
  }

  // Merging and rebasing status

  async isMerging() {
    return Promise.resolve(false);
  }

  isRebasing() {
    return Promise.resolve(false);
  }

  // Remotes

  getRemotes() {
    return Promise.resolve(new RemoteSet([]));
  }

  addRemote(_name: string, _url: string): Promise<Remote> {
    return unsupportedOperationPromise(this, 'addRemote');
  }

  getAheadCount(_branchName: string) {
    return Promise.resolve(0);
  }

  getBehindCount(_branchName: string) {
    return Promise.resolve(0);
  }

  getConfig(optionName: string, options: GitMethodOptions['getConfig'] = {}) {
    return this.workdirlessGit().getConfig(optionName, options);
  }

  // Direct blob access

  getBlobContents(sha: string): any {
    return Promise.reject(new Error(`fatal: Not a valid object name ${sha}`));
  }

  // Discard history

  hasDiscardHistory(_partialDiscardFilePath: string | null = null): any {
    return false;
  }

  getDiscardHistory(_partialDiscardFilePath: string | null = null): any {
    return [];
  }

  getLastHistorySnapshots(
    _partialDiscardFilePath: string
  ): HistorySnapshotWithFilePath | null;
  getLastHistorySnapshots(
    _partialDiscardFilePath: null
  ): HistorySnapshotWithFilePath[];
  getLastHistorySnapshots(
    _partialDiscardFilePath: string | null = null
  ): HistorySnapshotWithFilePath | HistorySnapshotWithFilePath[] | null {
    return null;
  }

  // Atom repo state

  getOperationStates(): OperationStates {
    return NULL_OPERATION_STATES;
  }

  async setCommitMessage(
    _message: string,
    _options: GitMethodOptions['setCommitMessage'] = {}
  ) {
    return unsupportedOperationPromise<void>(this, 'setCommitMessage');
  }

  getCommitMessage() {
    return '';
  }

  fetchCommitMessageTemplate(): Promise<any> {
    return unsupportedOperationPromise(this, 'fetchCommitMessageTemplate');
  }

  // Cache

  getCache(): any {
    return null;
  }

  acceptInvalidation(
    _spec: () => CacheKey[],
    _options: { globally?: boolean } = {}
  ) {
    return;
  }

  // INTERNAL
  // ========
  //
  // Non-delegated methods that provide subclasses with convenient access to
  // `Repository` properties.

  git() {
    return this.repository.git;
  }

  workdir(): string {
    // The fact that we're in the `Present` state is proof that this will be a
    // string.
    return this.repository.getWorkingDirectoryPath()!;
  }

  // Call methods on the active Repository state, even if the state has transitioned beneath you.
  // Use this to perform operations within `start()` methods to guard against interrupted state transitions.
  current() {
    return this.repository.state;
  }

  // pipeline
  executePipelineAction<T = unknown, P extends unknown[] = unknown[]>(
    actionName: string,
    fn: (...args: P) => T,
    ...args: P
  ) {
    // @ts-ignore (fix later)
    return this.repository.executePipelineAction(actionName, fn, ...args);
  }

  // Return a Promise that will resolve once the state transitions from Loading.
  getLoadPromise() {
    return this.repository.getLoadPromise();
  }

  getRemoteForBranch(branchName: string) {
    return this.repository.getRemoteForBranch(branchName);
  }

  saveDiscardHistory() {
    return this.repository.saveDiscardHistory();
  }

  // Initiate a transition to another state.
  transitionTo(stateName: string, ...payload: unknown[]) {
    const StateConstructor = stateConstructors.get(stateName);
    /* istanbul ignore if */
    if (StateConstructor === undefined) {
      throw new Error(
        `Attempt to transition to unrecognized state ${stateName}`
      );
    }
    return this.repository.transition(this, StateConstructor, ...payload);
  }

  // Event broadcast

  didDestroy() {
    return this.repository.emitter.emit('did-destroy');
  }

  didUpdate() {
    return this.repository.emitter.emit('did-update');
  }

  didGloballyInvalidate(spec: () => AbstractCacheKey[]) {
    return this.repository.emitter.emit('did-globally-invalidate', spec);
  }

  // Direct git access
  // Non-delegated git operations for internal use within states.

  workdirlessGit() {
    // We want to report config values from the global or system level, but
    // never local ones (unless we're in the present state, which overrides
    // this). The filesystem root is the most likely and convenient place for
    // this to be true.
    const { root } = path.parse(process.cwd());
    return CompositeGitStrategy.create(root);
  }

  directResolveDotGitDir(): any {
    return Promise.resolve(null);
  }

  directGetConfig(
    _key: string,
    _options: GitMethodOptions['getConfig'] = {}
  ): Promise<any> {
    return Promise.resolve(null);
  }

  async directGetBlobContents(_historySha: string): Promise<any> {
    throw new Error('Not a valid object name');
  }

  directInit(_workdir: string, _options: GitMethodOptions['init'] = {}) {
    return Promise.resolve();
  }

  async directClone(
    _remoteUrl: string,
    _options?: {
      noLocal?: boolean;
      bare?: boolean;
      recursive?: boolean;
      sourceRemoteName?: string;
    }
  ): Promise<any> {
    // No-op
  }

  // Deferred operations
  // Direct raw git operations to the current state, even if the state has been changed. Use these methods within
  // start() methods.

  resolveDotGitDir() {
    return this.current()?.directResolveDotGitDir();
  }

  doInit(workdir: string, options: GitMethodOptions['init'] = {}) {
    return this.current()?.directInit(workdir, options);
  }

  doClone(remoteUrl: string, options: GitMethodOptions['doClone']) {
    return this.current()?.directClone(remoteUrl, options);
  }

  // Parse a DiscardHistory payload from the SHA recorded in config.
  async loadHistoryPayload() {
    const historySha = await this.current()?.directGetConfig(
      'atomGithub.historySha'
    );
    if (!historySha) {
      return {};
    }

    let blob: string;
    try {
      blob = (await this.current()?.directGetBlobContents(historySha)) ?? '';
      if (blob === '') {
        throw new Error('Invalid blob');
      }
    } catch (e) {
      // @ts-ignore
      if (/Not a valid object name/.test(e.stdErr)) {
        return {};
      }

      throw e;
    }

    try {
      return JSON.parse(blob);
    } catch (e) {
      return {};
    }
  }

  // Debugging assistance.

  toString() {
    return this.constructor.name;
  }
}

function unsupportedOperationPromise<TReturnType = unknown>(
  self: State,
  opName: string
): Promise<TReturnType> {
  return Promise.reject(
    new Error(`${opName} is not available in ${self} state`)
  );
}
