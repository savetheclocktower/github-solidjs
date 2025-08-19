import path from 'path';
import {NULL_COMMIT} from '../commit';
import BranchSet from '../branch-set';
import RemoteSet from '../remote-set';
import {NULL_OPERATION_STATES} from '../operation-states';
import MultiFilePatch from '../patch/multi-file-patch';
import CompositeGitStrategy from '../../composite-git-strategy';
import {Keys} from './cache/keys';
import Repository from '../repository';
import { AbstractAuthor } from '../author';
import { GitError } from '../../git-shell-out-strategy';

interface StateConstructor {
  new(): State;
}

/**
 * Map of registered subclasses to allow states to transition to one another without circular dependencies.
 * Subclasses of State should call `State.register` to add themselves here.
 */
const stateConstructors = new Map<string, StateConstructor>();

/**
 * Base class for Repository states. Implements default "null" behavior.
 */
export default class State {
  repository: Repository

  constructor(repository: Repository) {
    this.repository = repository;
  }

  static register(Subclass) {
    stateConstructors.set(Subclass.name, Subclass);
  }

  // This state has just been entered. Perform any asynchronous initialization
  // that needs to occur.
  start() {
    return Promise.resolve();
  }

  // STATE PROBE PREDICATES
  // ======================
  //
  // Allow external callers to identify which state a `Repository` is in if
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
  // These generally default to rejecting a Promise with an error.

  init() {
    return unsupportedOperationPromise(this, 'init');
  }

  clone(_remoteUrl: string) {
    return unsupportedOperationPromise(this, 'clone');
  }

  destroy() {
    return this.transitionTo('Destroyed');
  }

  refresh() {
    // No-op
  }

  observeFilesystemChange(_events: unknown) {
    this.repository.refresh();
  }

  updateCommitMessageAfterFileSystemChange() {
    // this is only used in unit tests, we don't need no stinkin coverage
    this.repository.refresh();
  }

  // GIT OPERATIONS
  // ==============
  //
  // These default to rejecting a Promise with an error stating that the
  // operation is not supported in the current state.

  // Staging and unstaging

  stageFiles(_paths: string[]) {
    return unsupportedOperationPromise(this, 'stageFiles');
  }

  unstageFiles(_paths: string[]) {
    return unsupportedOperationPromise(this, 'unstageFiles');
  }

  stageFilesFromParentCommit(_paths: string[]) {
    return unsupportedOperationPromise(this, 'stageFilesFromParentCommit');
  }

  applyPatchToIndex(_patch: MultiFilePatch) {
    return unsupportedOperationPromise(this, 'applyPatchToIndex');
  }

  applyPatchToWorkdir(_patch: MultiFilePatch) {
    return unsupportedOperationPromise(this, 'applyPatchToWorkdir');
  }

  // Committing

  commit(
    _message: string,
    _options: {
      verbatim?: boolean
      coAuthors?: AbstractAuthor[]
      amend?: boolean
      allowEmpty?: boolean
    } = {}
  ) {
    return unsupportedOperationPromise(this, 'commit');
  }

  // Merging

  merge(_branchName: string) {
    return unsupportedOperationPromise(this, 'merge');
  }

  abortMerge() {
    return unsupportedOperationPromise(this, 'abortMerge');
  }

  checkoutSide(_side: string, _paths: string[]) {
    return unsupportedOperationPromise(this, 'checkoutSide');
  }

  mergeFile(
    _oursPath: string,
    _commonBasePath: string,
    _theirsPath: string,
    _resultPath: string
) {
    return unsupportedOperationPromise(this, 'mergeFile');
  }

  writeMergeConflictToIndex(
    _filePath: string,
    _commonBaseSha: string,
    _oursSha: string,
    _theirsSha: string
  ) {
    return unsupportedOperationPromise(this, 'writeMergeConflictToIndex');
  }

  // Checkout

  checkout(
    _revision: string,
    _options = {}
) {
    return unsupportedOperationPromise(this, 'checkout');
  }

  checkoutPathsAtRevision(
    _paths: string[],
    _revision = 'HEAD'
  ) {
    return unsupportedOperationPromise(this, 'checkoutPathsAtRevision');
  }

  // Reset

  undoLastCommit() {
    return unsupportedOperationPromise(this, 'undoLastCommit');
  }

  // Remote interactions

  fetch(
    _branchName: string,
    _options: unknown
  ) {
    return unsupportedOperationPromise(this, 'fetch');
  }

  pull(_branchName: string) {
    return unsupportedOperationPromise(this, 'pull');
  }

  push(_branchName: string) {
    return unsupportedOperationPromise(this, 'push');
  }

  // Configuration

  async setConfig(
    optionName: string,
    value: string,
    options: { global?: boolean } = {}
  ) {
    await this.workdirlessGit().setConfig(optionName, value, options);
    this.didUpdate();
    if (options.global) {
      this.didGloballyInvalidate(() => Keys.config.eachWithSetting(optionName));
    }
  }

  unsetConfig(_option: string) {
    return unsupportedOperationPromise(this, 'unsetConfig');
  }

  // Direct blob interactions

  createBlob(
    _params: { filePath?: string, stdin?: string } = {}
  ) {
    return unsupportedOperationPromise(this, 'createBlob');
  }

  expandBlobToFile(_absFilePath: string, _sha: string) {
    return unsupportedOperationPromise(this, 'expandBlobToFile');
  }

  // Discard history

  createDiscardHistoryBlob() {
    return unsupportedOperationPromise(this, 'createDiscardHistoryBlob');
  }

  updateDiscardHistory() {
    return unsupportedOperationPromise(this, 'updateDiscardHistory');
  }

  storeBeforeAndAfterBlobs(
    _filePaths: string[],
    _isSafe: () => boolean,
    _destructiveAction: () => void,
    _partialDiscardFilePath: string | null = null
  ) {
    return unsupportedOperationPromise(this, 'storeBeforeAndAfterBlobs');
  }

  restoreLastDiscardInTempFiles(
    _isSafe: () => boolean,
    _partialDiscardFilePath: string | null = null
  ) {
    return unsupportedOperationPromise(this, 'restoreLastDiscardInTempFiles');
  }

  popDiscardHistory(
    _partialDiscardFilePath: string | null = null
  ) {
    return unsupportedOperationPromise(this, 'popDiscardHistory');
  }

  clearDiscardHistory(
    _partialDiscardFilePath: string | null = null
  ) {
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
    return Promise.resolve({
      stagedFiles: {},
      unstagedFiles: {},
      mergeConflictFiles: {},
      branch: {
        oid: null,
        head: null,
        upstream: null,
        aheadBehind: {ahead: null, behind: null},
      },
    });
  }

  getStatusesForChangedFiles() {
    return Promise.resolve({
      stagedFiles: [],
      unstagedFiles: [],
      mergeConflictFiles: [],
    });
  }

  getFilePatchForPath(_filePath: string, _options = {}) {
    return Promise.resolve(MultiFilePatch.createNull());
  }

  getDiffsForFilePath(_filePath: string, _options = {}) {
    return Promise.resolve([]);
  }

  getStagedChangesPatch() {
    return Promise.resolve(MultiFilePatch.createNull());
  }

  readFileFromIndex(filePath: string) {
    return Promise.reject(
      new Error(`fatal: Path ${filePath} does not exist (neither on disk nor in the index).`)
    );
  }

  // Commit access

  getLastCommit() {
    return Promise.resolve(NULL_COMMIT);
  }

  getCommit() {
    return Promise.resolve(NULL_COMMIT);
  }

  getRecentCommits() {
    return Promise.resolve([]);
  }

  isCommitPushed(_sha: string) {
    return false;
  }

  // Author information

  getAuthors() {
    return Promise.resolve([]);
  }

  // Branches

  getBranches() {
    return Promise.resolve(new BranchSet());
  }

  getHeadDescription() {
    return Promise.resolve('(no repository)');
  }

  // Merging and rebasing status

  isMerging() {
    return Promise.resolve(false);
  }

  isRebasing() {
    return Promise.resolve(false);
  }

  // Remotes

  getRemotes() {
    return Promise.resolve(new RemoteSet([]));
  }

  addRemote() {
    return unsupportedOperationPromise(this, 'addRemote');
  }

  getAheadCount(_branchName: string) {
    return Promise.resolve(0);
  }

  getBehindCount(_branchName: string) {
    return Promise.resolve(0);
  }

  getConfig(optionName: string, options: { local?: boolean } = {}) {
    return this.workdirlessGit().getConfig(optionName, options);
  }

  // Direct blob access

  getBlobContents(sha) {
    return Promise.reject(new Error(`fatal: Not a valid object name ${sha}`));
  }

  // Discard history

  hasDiscardHistory(_partialDiscardFilePath: string | null = null) {
    return false;
  }

  getDiscardHistory(_partialDiscardFilePath: string | null = null) {
    return [];
  }

  getLastHistorySnapshots(_partialDiscardFilePath: string | null = null) {
    return null;
  }

  // Atom repo state

  getOperationStates() {
    return NULL_OPERATION_STATES;
  }

  setCommitMessage(_message: string) {
    return unsupportedOperationPromise(this, 'setCommitMessage');
  }

  getCommitMessage() {
    return '';
  }

  fetchCommitMessageTemplate() {
    return unsupportedOperationPromise(this, 'fetchCommitMessageTemplate');
  }

  // Cache

  getCache() {
    return null;
  }

  acceptInvalidation() {
    return null;
  }

  // INTERNAL
  // ========
  //
  // Non-delegated methods that provide subclasses with convenient access to
  // `Repository` properties.

  git() {
    return this.repository.git;
  }

  workdir() {
    return this.repository.getWorkingDirectoryPath();
  }

  // Call methods on the active Repository state, even if the state has transitioned beneath you.
  // Use this to perform operations within `start()` methods to guard against interrupted state transitions.
  current() {
    return this.repository.state!;
  }

  // pipeline
  executePipelineAction(
    actionName: string,
    fn: () => unknown,
    ...args: unknown[]
  ) {
    return this.repository.executePipelineAction(actionName, fn, ...args);
  }

  // Return a Promise that will resolve once the state transitions from Loading.
  getLoadPromise() {
    return this.repository.getLoadPromise();
  }

  getRemoteForBranch(branchName) {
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
      throw new Error(`Attempt to transition to unrecognized state ${stateName}`);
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

  didGloballyInvalidate(spec) {
    return this.repository.emitter.emit('did-globally-invalidate', spec);
  }

  // Direct git access
  // Non-delegated git operations for internal use within states.

  workdirlessGit() {
    // We want to report config values from the global or system level, but never local ones (unless we're in the
    // present state, which overrides this).
    // The filesystem root is the most likely and convenient place for this to be true.
    const {root} = path.parse(process.cwd());
    return CompositeGitStrategy.create(root);
  }

  /* istanbul ignore next */
  directResolveDotGitDir() {
    return Promise.resolve(null);
  }

  directGetConfig(_key, _options = {}) {
    return Promise.resolve(null);
  }

  /* istanbul ignore next */
  directGetBlobContents() {
    return Promise.reject(new Error('Not a valid object name'));
  }

  /* istanbul ignore next */
  directInit() {
    return Promise.resolve();
  }

  /* istanbul ignore next */
  directClone(
    _remoteUrl: string,
    _options?: {
      noLocal?: boolean
      bare?: boolean
      recursive?: boolean
      sourceRemoteName?: string
    }
  ) {
    return Promise.resolve();
  }

  // Deferred operations
  // Direct raw git operations to the current state, even if the state has been changed. Use these methods within
  // start() methods.

  resolveDotGitDir() {
    return this.current().directResolveDotGitDir();
  }

  doInit(workdir: string) {
    return this.current().directInit(workdir);
  }

  doClone(
    remoteUrl: string,
    options: {
      noLocal?: boolean
      bare?: boolean
      recursive?: boolean
      sourceRemoteName?: string
    }
  ) {
    return this.current().directClone(remoteUrl, options);
  }

  // Parse a DiscardHistory payload from the SHA recorded in config.
  async loadHistoryPayload() {
    const historySha = await this.current().directGetConfig('atomGithub.historySha');
    if (!historySha) {
      return {};
    }

    let blob;
    try {
      blob = await this.current().directGetBlobContents(historySha);
    } catch (e) {
      if (!GitError.is(e)) throw e;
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

function unsupportedOperationPromise(self, opName) {
  return Promise.reject(
    new Error(`${opName} is not available in ${self} state`)
  );
}
