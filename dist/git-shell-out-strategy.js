'use strict';

var remote = require('@electron/remote');
var require$$0 = require('child_process');
var dugite = require('dugite');
var eventKit = require('./event-kit.js');
var index = require('./index.js');
var os = require('os');
var path = require('path');
var _commonjsHelpers = require('./_commonjsHelpers.js');
var util = require('util');
var whatTheDiff = require('what-the-diff');
var whatTheStatus = require('what-the-status');
var lib_asyncQueue = require('./lib/async-queue.js');
var lib_gitPromptServer = require('./lib/git-prompt-server.js');
var lib_gitTempDir = require('./lib/git-temp-dir.js');
var lib_helpers = require('./helpers.js');
var lib_models_author = require('./lib/models/author.js');
var lib_models_patch_file = require('./lib/models/patch/file.js');
var lib_packageConfig = require('./lib/package-config.js');
var lib_views_gitTimingsView = require('./lib/views/git-timings-view.js');
var lib_models_branchSet = require('./lib/models/branch-set.js');
var lib_models_commit = require('./lib/models/commit.js');
var lib_models_operationStates = require('./lib/models/operation-states.js');
var lib_models_patch_multiFilePatch = require('./lib/models/patch/multi-file-patch.js');
var lib_models_remoteSet = require('./lib/models/remote-set.js');
var lib_models_repositoryStates_cache_keys = require('./lib/models/repository-states/cache/keys.js');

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

var require$$0__namespace = /*#__PURE__*/_interopNamespaceDefault(require$$0);
var os__namespace = /*#__PURE__*/_interopNamespaceDefault(os);
var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);
var util__namespace = /*#__PURE__*/_interopNamespaceDefault(util);

var treeKill$1;
var hasRequiredTreeKill;

function requireTreeKill () {
	if (hasRequiredTreeKill) return treeKill$1;
	hasRequiredTreeKill = 1;

	var childProcess = require$$0;
	var spawn = childProcess.spawn;
	var exec = childProcess.exec;

	treeKill$1 = function (pid, signal, callback) {
	    if (typeof signal === 'function' && callback === undefined) {
	        callback = signal;
	        signal = undefined;
	    }

	    pid = parseInt(pid);
	    if (Number.isNaN(pid)) {
	        if (callback) {
	            return callback(new Error("pid must be a number"));
	        } else {
	            throw new Error("pid must be a number");
	        }
	    }

	    var tree = {};
	    var pidsToProcess = {};
	    tree[pid] = [];
	    pidsToProcess[pid] = 1;

	    switch (process.platform) {
	    case 'win32':
	        exec('taskkill /pid ' + pid + ' /T /F', callback);
	        break;
	    case 'darwin':
	        buildProcessTree(pid, tree, pidsToProcess, function (parentPid) {
	          return spawn('pgrep', ['-P', parentPid]);
	        }, function () {
	            killAll(tree, signal, callback);
	        });
	        break;
	    // case 'sunos':
	    //     buildProcessTreeSunOS(pid, tree, pidsToProcess, function () {
	    //         killAll(tree, signal, callback);
	    //     });
	    //     break;
	    default: // Linux
	        buildProcessTree(pid, tree, pidsToProcess, function (parentPid) {
	          return spawn('ps', ['-o', 'pid', '--no-headers', '--ppid', parentPid]);
	        }, function () {
	            killAll(tree, signal, callback);
	        });
	        break;
	    }
	};

	function killAll (tree, signal, callback) {
	    var killed = {};
	    try {
	        Object.keys(tree).forEach(function (pid) {
	            tree[pid].forEach(function (pidpid) {
	                if (!killed[pidpid]) {
	                    killPid(pidpid, signal);
	                    killed[pidpid] = 1;
	                }
	            });
	            if (!killed[pid]) {
	                killPid(pid, signal);
	                killed[pid] = 1;
	            }
	        });
	    } catch (err) {
	        if (callback) {
	            return callback(err);
	        } else {
	            throw err;
	        }
	    }
	    if (callback) {
	        return callback();
	    }
	}

	function killPid(pid, signal) {
	    try {
	        process.kill(parseInt(pid, 10), signal);
	    }
	    catch (err) {
	        if (err.code !== 'ESRCH') throw err;
	    }
	}

	function buildProcessTree (parentPid, tree, pidsToProcess, spawnChildProcessesList, cb) {
	    var ps = spawnChildProcessesList(parentPid);
	    var allData = '';
	    ps.stdout.on('data', function (data) {
	        var data = data.toString('ascii');
	        allData += data;
	    });

	    var onClose = function (code) {
	        delete pidsToProcess[parentPid];

	        if (code != 0) {
	            // no more parent processes
	            if (Object.keys(pidsToProcess).length == 0) {
	                cb();
	            }
	            return;
	        }

	        allData.match(/\d+/g).forEach(function (pid) {
	          pid = parseInt(pid, 10);
	          tree[parentPid].push(pid);
	          tree[pid] = [];
	          pidsToProcess[pid] = 1;
	          buildProcessTree(pid, tree, pidsToProcess, spawnChildProcessesList, cb);
	        });
	    };

	    ps.on('close', onClose);
	}
	return treeKill$1;
}

var treeKillExports = requireTreeKill();
var treeKill = /*@__PURE__*/_commonjsHelpers.getDefaultExportFromCjs(treeKillExports);

/** Restarts allowed within {@link CRASH_WINDOW_MS} before giving up. */
const MAX_RECENT_CRASHES = 3;
const CRASH_WINDOW_MS = 60 * 1000;
/**
 * Runs `git` commands in a separate Node process, so that spawning them
 * doesn't block Pulsar's UI thread.
 *
 * The worker (`worker/node-worker.js`) is started on first use. If it exits
 * unexpectedly, the commands it was running are rejected (not retried: a
 * write like `commit` may already have happened) and a new worker starts on
 * the next request. If it can't be started, or keeps crashing, the worker is
 * marked unavailable and callers should run `git` themselves.
 */
class GitWorker {
  constructor() {
    this.child = null;
    this.unavailable = false;
    this.destroyed = false;
    this.nextId = 0;
    this.pending = new Map();
    this.recentCrashes = [];
  }
  static getInstance() {
    this.instance ?? (this.instance = new GitWorker());
    return this.instance;
  }
  /** Stops the worker, if one is running. Called on package deactivation. */
  static reset() {
    this.instance?.destroy();
    this.instance = null;
  }
  /** Whether requests should go to the worker at all. */
  isAvailable() {
    return !this.destroyed && !this.unavailable;
  }
  request({
    args,
    workingDir,
    options
  }) {
    let id = this.nextId++;
    let operation;
    let promise = new Promise((resolve, reject) => {
      operation = {
        resolve,
        reject,
        startTime: performance.now(),
        cancelWaiters: []
      };
    });
    this.pending.set(id, operation);
    try {
      this.send({
        type: 'git-exec',
        id,
        args,
        workingDir,
        options: serializableOptions(options)
      });
    } catch (err) {
      this.settle(id)?.reject(err);
    }
    let cancel = () => {
      let current = this.pending.get(id);
      // Already finished; nothing to cancel.
      if (!current || !this.child) return Promise.resolve();
      return new Promise(resolve => {
        current.cancelWaiters.push(resolve);
        // Settling the operation also counts as confirmation.
        promise.then(() => resolve(), () => resolve());
        this.send({
          type: 'git-cancel',
          id
        });
      });
    };
    return {
      promise,
      cancel
    };
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    let child = this.child;
    this.child = null;
    this.rejectAll(new Error('The git worker was shut down'));
    child?.removeAllListeners();
    // Closing the channel makes the worker kill its commands and exit.
    if (child?.connected) child.disconnect();
  }
  send(message) {
    if (this.destroyed) throw new Error('The git worker was shut down');
    this.ensureStarted().send(message);
  }
  ensureStarted() {
    if (this.child) return this.child;
    let child = require$$0.fork(path__namespace.join(lib_helpers.getPackageRoot(), 'worker', 'node-worker.js'), [], {
      // Run Pulsar's Electron binary as plain Node, as Pulsar's own
      // `WatcherTask` does.
      env: {
        ...process.env,
        ELECTRON_RUN_AS_NODE: '1',
        ELECTRON_NO_ATTACH_CONSOLE: '1'
      },
      silent: true,
      // Not in `ForkOptions`' type, but passed through to `spawn`; keeps a
      // console window from flashing up on Windows.
      windowsHide: true
    });
    let started = false;
    child.on('spawn', () => started = true);
    child.on('message', message => this.handleMessage(message));
    child.on('error', err => {
      if (this.child !== child) return;
      if (!started) {
        // The worker can't run here at all; let callers run git directly.
        console.error('[git worker] Unable to start; running git inline.', err);
        this.unavailable = true;
      }
      this.handleExit(child, err);
    });
    child.on('exit', (code, signal) => {
      if (this.child !== child) return;
      this.handleExit(child, new Error(`The git worker exited unexpectedly (${signal ?? `code ${code}`})`));
    });
    // `silent` pipes the worker's output here instead of to the terminal.
    child.stderr?.on('data', data => console.error('[git worker]', String(data).trimEnd()));
    this.child = child;
    return child;
  }
  handleExit(child, error) {
    child.removeAllListeners();
    this.child = null;
    this.rejectAll(error);
    let now = Date.now();
    this.recentCrashes = this.recentCrashes.filter(time => now - time < CRASH_WINDOW_MS).concat(now);
    if (this.recentCrashes.length > MAX_RECENT_CRASHES) {
      console.error('[git worker] Crashed repeatedly; running git inline from now on.');
      this.unavailable = true;
    }
  }
  handleMessage(message) {
    switch (message.type) {
      case 'git-data':
        {
          let operation = this.settle(message.id);
          if (!operation) return;
          let {
            timing,
            ...result
          } = message.result;
          let elapsed = performance.now() - operation.startTime;
          operation.resolve({
            ...result,
            timing: {
              ...timing,
              ipcTime: elapsed - timing.spawnTime - timing.execTime
            }
          });
          break;
        }
      case 'git-error':
        {
          let operation = this.settle(message.id);
          if (!operation) return;
          let {
            message: text,
            stack,
            ...details
          } = message.error;
          // Same shape as a rejection from `GitProcess.exec` itself, so `exec`
          // handles both alike (e.g. `signal` means the command was killed).
          let error = Object.assign(new Error(text), details);
          if (stack) error.stack = stack;
          operation.reject(error);
          break;
        }
      case 'git-cancelled':
        {
          let operation = this.pending.get(message.id);
          operation?.cancelWaiters.splice(0).forEach(resolve => resolve());
          break;
        }
      case 'log':
        console[message.level]('[git worker]', ...message.args);
        break;
    }
  }
  /** Removes an operation from the pending set and returns it. */
  settle(id) {
    let operation = this.pending.get(id);
    this.pending.delete(id);
    operation?.cancelWaiters.splice(0).forEach(resolve => resolve());
    return operation;
  }
  rejectAll(error) {
    for (let id of Array.from(this.pending.keys())) {
      this.settle(id)?.reject(error);
    }
  }
}
GitWorker.instance = null;
/** Drops anything that can't cross a process boundary (e.g. callbacks). */
function serializableOptions(options) {
  return Object.fromEntries(Object.entries(options).filter(([, value]) => typeof value !== 'function'));
}

/**
 * In theory, this lets us define a number of strategies for obtaining git
 * metadata.
 *
 * In practice, we have one strategy: shelling out via `dugite`.
 */
function withStrategies(strategies) {
  return function createForStrategies(workingDir, options = {}) {
    const parallelism = options.parallelism || Math.max(3, os__namespace.cpus().length);
    const strategyOptions = {
      ...options,
      queue: new lib_asyncQueue({
        parallelism
      })
    };
    const strategyInstances = strategies.map(Strategy => new Strategy(workingDir, strategyOptions));
    return lib_helpers.firstImplementer(...strategyInstances);
  };
}
const CompositeGitStrategy = {
  create(workingDir, options = {}) {
    let composite = withStrategies([GitShellOutStrategy]);
    return composite(workingDir, options);
  }
};

class AbstractState {}
const STATUS_MAP = {
  A: 'added',
  M: 'modified',
  D: 'deleted',
  U: 'unmerged',
  T: 'typechange',
  R: 'renamed',
  C: 'created'
};
function statusNameForStatusCode(code) {
  return STATUS_MAP[code];
}
function isStatusCode(item) {
  if (typeof item !== 'string') return false;
  return item in STATUS_MAP;
}
/**
 * Map of registered subclasses to allow states to transition to one another without circular dependencies.
 * Subclasses of `State` should call `State.register` to add themselves here.
 */
const stateConstructors = new Map();
/**
 * Base class for Repository states. Implements default "null" behavior.
 */
class State {
  constructor(repository) {
    this.repository = repository;
  }
  static register(Subclass) {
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
  async init() {
    return unsupportedOperationPromise(this, 'init');
  }
  async clone(_remoteUrl, _remoteName, _signal) {
    return unsupportedOperationPromise(this, 'clone');
  }
  destroy() {
    return this.transitionTo('Destroyed');
  }
  refresh() {
    // No-op
  }
  observeFilesystemChange(_events) {
    this.repository.refresh();
  }
  updateCommitMessageAfterFileSystemChange(_events) {
    // This is only used in unit tests.
    this.repository.refresh();
  }
  // GIT OPERATIONS
  // ==============
  //
  // These default to rejecting a `Promise` with an error stating that the
  // operation is not supported in the current state.
  // Staging and unstaging
  async stageFiles(_paths) {
    return unsupportedOperationPromise(this, 'stageFiles');
  }
  async unstageFiles(_paths) {
    return unsupportedOperationPromise(this, 'unstageFiles');
  }
  async stageFilesFromParentCommit(_paths) {
    return unsupportedOperationPromise(this, 'stageFilesFromParentCommit');
  }
  async stageFileModeChange(_fileName, _newMode) {
    return unsupportedOperationPromise(this, 'stageFileModeChange');
  }
  async stageFileSymlinkChange(_relPath) {
    return unsupportedOperationPromise(this, 'stageFileSymlinkChange');
  }
  async applyPatchToIndex(_patch) {
    return unsupportedOperationPromise(this, 'applyPatchToIndex');
  }
  async applyPatchToWorkdir(_patch) {
    return unsupportedOperationPromise(this, 'applyPatchToWorkdir');
  }
  // Committing
  async commit(_message, _options = {}) {
    return unsupportedOperationPromise(this, 'commit');
  }
  // Merging
  async merge(_branchName) {
    return unsupportedOperationPromise(this, 'merge');
  }
  async abortMerge() {
    return unsupportedOperationPromise(this, 'abortMerge');
  }
  async checkoutSide(_side, _paths) {
    return unsupportedOperationPromise(this, 'checkoutSide');
  }
  async mergeFile(_oursPath, _commonBasePath, _theirsPath, _resultPath) {
    return unsupportedOperationPromise(this, 'mergeFile');
  }
  writeMergeConflictToIndex(_filePath, _commonBaseSha, _oursSha, _theirsSha) {
    return unsupportedOperationPromise(this, 'writeMergeConflictToIndex');
  }
  // Checkout
  checkout(_revision, _options = {}) {
    return unsupportedOperationPromise(this, 'checkout');
  }
  checkoutPathsAtRevision(_paths, _revision = 'HEAD') {
    return unsupportedOperationPromise(this, 'checkoutPathsAtRevision');
  }
  // Reset
  undoLastCommit() {
    return unsupportedOperationPromise(this, 'undoLastCommit');
  }
  // Remote interactions
  fetch(_branchName, _options = {}) {
    return unsupportedOperationPromise(this, 'fetch');
  }
  pull(_branchName, _options = {}) {
    return unsupportedOperationPromise(this, 'pull');
  }
  push(_branchName, _options = {}) {
    return unsupportedOperationPromise(this, 'push');
  }
  // Configuration
  async setConfig(optionName, value, options = {}) {
    let result = await this.workdirlessGit().setConfig(optionName, value, options);
    this.didUpdate();
    if (options.global) {
      this.didGloballyInvalidate(() => lib_models_repositoryStates_cache_keys.Keys.config.eachWithSetting(optionName));
    }
    return result;
  }
  unsetConfig(_option) {
    return unsupportedOperationPromise(this, 'unsetConfig');
  }
  // Direct blob interactions
  createBlob(_options = {}) {
    return unsupportedOperationPromise(this, 'createBlob');
  }
  expandBlobToFile(_absFilePath, _sha) {
    return unsupportedOperationPromise(this, 'expandBlobToFile');
  }
  // Discard history
  createDiscardHistoryBlob() {
    return unsupportedOperationPromise(this, 'createDiscardHistoryBlob');
  }
  updateDiscardHistory() {
    return unsupportedOperationPromise(this, 'updateDiscardHistory');
  }
  storeBeforeAndAfterBlobs(_filePaths, _isSafe, _destructiveAction, _partialDiscardFilePath = null) {
    return unsupportedOperationPromise(this, 'storeBeforeAndAfterBlobs');
  }
  async restoreLastDiscardInTempFiles(_isSafe, _partialDiscardFilePath = null) {
    return unsupportedOperationPromise(this, 'restoreLastDiscardInTempFiles');
  }
  popDiscardHistory(_partialDiscardFilePath = null) {
    return unsupportedOperationPromise(this, 'popDiscardHistory');
  }
  clearDiscardHistory(_partialDiscardFilePath = null) {
    return unsupportedOperationPromise(this, 'clearDiscardHistory');
  }
  discardWorkDirChangesForPaths(_paths) {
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
        aheadBehind: {
          ahead: null,
          behind: null
        }
      }
    });
  }
  getStatusesForChangedFiles() {
    return Promise.resolve({
      stagedFiles: {},
      unstagedFiles: {},
      mergeConflictFiles: {}
    });
  }
  getFilePatchForPath(_filePath, _options) {
    return Promise.resolve(lib_models_patch_multiFilePatch.createNull());
  }
  getDiffsForFilePath(_filePath, _options) {
    return Promise.resolve([]);
  }
  getStagedChangesPatch(_options = {}) {
    return Promise.resolve(lib_models_patch_multiFilePatch.createNull());
  }
  readFileFromIndex(filePath) {
    return Promise.reject(new Error(`fatal: Path ${filePath} does not exist (neither on disk nor in the index).`));
  }
  // Commit access
  async getLastCommit() {
    return lib_models_commit.NULL_COMMIT;
  }
  async getCommit(_sha) {
    return lib_models_commit.NULL_COMMIT;
  }
  async getRecentCommits(_options = {}) {
    return [];
  }
  async isCommitPushed(_sha) {
    return false;
  }
  // Author information
  async getAuthors(_options = {}) {
    return [];
  }
  // Branches
  async getBranches() {
    return new lib_models_branchSet();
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
    return Promise.resolve(new lib_models_remoteSet([]));
  }
  addRemote(_name, _url) {
    return unsupportedOperationPromise(this, 'addRemote');
  }
  getAheadCount(_branchName) {
    return Promise.resolve(0);
  }
  getBehindCount(_branchName) {
    return Promise.resolve(0);
  }
  getConfig(optionName, options = {}) {
    return this.workdirlessGit().getConfig(optionName, options);
  }
  // Direct blob access
  getBlobContents(sha) {
    return Promise.reject(new Error(`fatal: Not a valid object name ${sha}`));
  }
  // Discard history
  hasDiscardHistory(_partialDiscardFilePath = null) {
    return false;
  }
  getDiscardHistory(_partialDiscardFilePath = null) {
    return [];
  }
  getLastHistorySnapshots(_partialDiscardFilePath = null) {
    return null;
  }
  // Atom repo state
  getOperationStates() {
    return lib_models_operationStates.NULL_OPERATION_STATES;
  }
  async setCommitMessage(_message, _options = {}) {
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
  acceptInvalidation(_spec, _options = {}) {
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
  workdir() {
    // The fact that we're in the `Present` state is proof that this will be a
    // string.
    return this.repository.getWorkingDirectoryPath();
  }
  // Call methods on the active Repository state, even if the state has transitioned beneath you.
  // Use this to perform operations within `start()` methods to guard against interrupted state transitions.
  current() {
    return this.repository.state;
  }
  // pipeline
  executePipelineAction(actionName, fn, ...args) {
    // @ts-ignore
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
  transitionTo(stateName, ...payload) {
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
    // We want to report config values from the global or system level, but
    // never local ones (unless we're in the present state, which overrides
    // this). The filesystem root is the most likely and convenient place for
    // this to be true.
    const {
      root
    } = path.parse(process.cwd());
    return CompositeGitStrategy.create(root);
  }
  directResolveDotGitDir() {
    return Promise.resolve(null);
  }
  directGetConfig(_key, _options = {}) {
    return Promise.resolve(null);
  }
  async directGetBlobContents(_historySha) {
    throw new Error('Not a valid object name');
  }
  directInit(_workdir) {
    return Promise.resolve();
  }
  async directClone(_remoteUrl, _options) {
    // No-op
  }
  // Deferred operations
  // Direct raw git operations to the current state, even if the state has been changed. Use these methods within
  // start() methods.
  resolveDotGitDir() {
    return this.current()?.directResolveDotGitDir();
  }
  doInit(workdir) {
    return this.current()?.directInit(workdir);
  }
  doClone(remoteUrl, options) {
    return this.current()?.directClone(remoteUrl, options);
  }
  // Parse a DiscardHistory payload from the SHA recorded in config.
  async loadHistoryPayload() {
    const historySha = await this.current()?.directGetConfig('atomGithub.historySha');
    if (!historySha) {
      return {};
    }
    let blob;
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
function unsupportedOperationPromise(self, opName) {
  return Promise.reject(new Error(`${opName} is not available in ${self} state`));
}

// @ts-ignore
function isStagingStatusCallback(value) {
  return typeof value === 'function' && value.length === 0;
}
const MAX_STATUS_OUTPUT_LENGTH = 1024 * 1024 * 10;
let headless = null;
let execPathPromise = null;
function exposeControlCharacters(raw) {
  if (!raw) {
    return '';
  }
  return raw.replace(/\u0000/gu, '<NUL>\n').replace(/\u001F/gu, '<SEP>');
}
/**
 * A shared error class with extra metadata defined.
 */
class GitError extends Error {
  static is(error) {
    return error instanceof GitError;
  }
  constructor(message, extra) {
    super(message);
    this.name = 'GitError';
    this.message = message;
    this.stack = new Error().stack;
    this.code = extra.code ?? '';
    this.stdErr = extra.stdErr ?? '';
    this.stdOut = extra.stdOut ?? '';
    this.command = extra.command ?? '';
  }
}
function buildAddedFilePatch(filePath, contents, mode, realpath) {
  const hunks = [];
  if (contents) {
    let noNewLine;
    let lines;
    if (mode === lib_models_patch_file.default.modes.SYMLINK) {
      noNewLine = false;
      lines = [`+${lib_helpers.toGitPathSep(realpath ?? '')}`, '\\ No newline at end of file'];
    } else {
      noNewLine = contents[contents.length - 1] !== '\n';
      lines = contents.trim().split(lib_helpers.LINE_ENDING_REGEX).map(line => `+${line}`);
    }
    if (noNewLine) {
      lines.push('\\ No newline at end of file');
    }
    hunks.push({
      lines,
      oldStartLine: 0,
      oldLineCount: 0,
      newStartLine: 1,
      heading: '',
      newLineCount: noNewLine ? lines.length - 1 : lines.length
    });
  }
  return {
    oldPath: null,
    newPath: lib_helpers.toNativePathSep(filePath),
    oldMode: null,
    newMode: mode,
    status: 'added',
    hunks,
    binary: false
  };
}
class LargeRepoError extends Error {
  constructor(message = 'Repo too large') {
    super(message);
    this.name = 'LargeRepoError';
    this.message = message;
    this.stack = new Error().stack;
  }
}
const DISABLE_COLOR_FLAGS = ['branch', 'diff', 'showBranch', 'status', 'ui'].reduce((acc, type) => {
  acc.unshift('-c', `color.${type}=false`);
  return acc;
}, []);
/**
 * Expand config path name per
 * https://git-scm.com/docs/git-config#git-config-pathname.
 *
 * This regex attempts to get the specified user's home directory.
 *
 * For example: on macOS, `~kuychaco/` is expanded to the specified user’s home
 * directory (`/Users/kuychaco`).
 *
 * Regex translation:
 *
 * ^~ line starts with tilde
 * ([^\\\\/]*)[\\\\/] captures non-slash characters before first slash
 */
const EXPAND_TILDE_REGEX = new RegExp('^~([^\\\\/]*)[\\\\/]');
class GitShellOutStrategy {
  constructor(workingDir, options = {}) {
    this.workingDir = workingDir;
    if (options.queue) {
      this.commandQueue = options.queue;
    } else {
      let parallelism = options.parallelism ?? Math.max(3, os__namespace.cpus().length);
      this.commandQueue = new lib_asyncQueue({
        parallelism
      });
    }
    this.prompt = options.prompt;
    headless ?? (headless = !remote.getCurrentWindow().isVisible());
  }
  /**
   * Provide an asynchronous callback to be used to request input from the user
   * for git operations.
   *
   * `prompt` must be a callable that accepts a query object `{prompt,
   * includeUsername}` and returns a Promise that either resolves with a result
   * object `{[username], password}` or rejects on cancellation.
   */
  setPromptCallback(prompt) {
    this.prompt = prompt;
  }
  /**
   * Execute a command and read the output using the embedded Git environment.
   */
  async exec(args, options = GitShellOutStrategy.defaultExecArgs) {
    const {
      stdin,
      useGitPromptServer,
      useGpgWrapper,
      useGpgAtomPrompt,
      writeOperation
    } = {
      ...GitShellOutStrategy.defaultExecArgs,
      ...options
    };
    const subscriptions = new eventKit.eventKitExports.CompositeDisposable();
    const diagnosticsEnabled = process.env.ATOM_GITHUB_GIT_DIAGNOSTICS || atom.config.get(lib_packageConfig.configKey('gitDiagnostics'));
    const formattedArgs = `git ${args.join(' ')} in ${this.workingDir}`;
    const timingMarker = lib_views_gitTimingsView.default.generateMarker(`git ${args.join(' ')}`);
    timingMarker.mark('queued');
    args.unshift(...DISABLE_COLOR_FLAGS);
    if (execPathPromise === null) {
      // Attempt to collect the --exec-path from a native git installation.
      execPathPromise = new Promise(resolve => {
        require$$0__namespace.exec('git --exec-path', (error, stdout) => {
          if (error) {
            // Oh well
            resolve(null);
            return;
          }
          resolve(stdout.trim());
        });
      });
    }
    const execPath = await execPathPromise;
    return this.commandQueue.push(async () => {
      timingMarker.mark('prepare');
      let gitPromptServer;
      const pathParts = [];
      if (process.env.PATH) {
        pathParts.push(process.env.PATH);
      }
      if (execPath) {
        pathParts.push(execPath);
      }
      // Inherit variables from the current environment.
      const env = {
        ...process.env,
        GIT_TERMINAL_PROMPT: '0',
        GIT_OPTIONAL_LOCKS: '0',
        PATH: pathParts.join(path__namespace.delimiter)
      };
      const gitTempDir = new lib_gitTempDir.default();
      if (useGpgWrapper) {
        await gitTempDir.ensure();
        args.unshift('-c', `gpg.program=${gitTempDir.getGpgWrapperSh()}`);
      }
      if (useGitPromptServer) {
        gitPromptServer = new lib_gitPromptServer(gitTempDir);
        await gitPromptServer.start(this.prompt);
        env.ATOM_GITHUB_TMP = gitTempDir.getRootPath();
        env.ATOM_GITHUB_ASKPASS_PATH = lib_helpers.normalizeGitHelperPath(gitTempDir.getAskPassJs());
        env.ATOM_GITHUB_CREDENTIAL_PATH = lib_helpers.normalizeGitHelperPath(gitTempDir.getCredentialHelperJs());
        env.ATOM_GITHUB_ELECTRON_PATH = lib_helpers.normalizeGitHelperPath(lib_helpers.getAtomHelperPath());
        env.ATOM_GITHUB_SOCK_ADDR = gitPromptServer.getAddress();
        env.ATOM_GITHUB_WORKDIR_PATH = this.workingDir ?? undefined;
        env.ATOM_GITHUB_DUGITE_PATH = lib_helpers.getDugitePath();
        env.ATOM_GITHUB_KEYTAR_STRATEGY_PATH = lib_helpers.getSharedModulePath('keytar-strategy');
        // "ssh" won't respect `SSH_ASKPASS` unless
        //
        // (a) it's running without a tty;
        // (b) `DISPLAY` is set to something nonempty.
        //
        // But on macOS, `DISPLAY` is unset. Ensure that it is present so our
        // `SSH_ASKPASS` is respected.
        if (!process.env.DISPLAY || process.env.DISPLAY.length === 0) {
          env.DISPLAY = 'atom-github-placeholder';
        }
        env.ATOM_GITHUB_ORIGINAL_PATH = process.env.PATH || '';
        env.ATOM_GITHUB_ORIGINAL_GIT_ASKPASS = process.env.GIT_ASKPASS || '';
        env.ATOM_GITHUB_ORIGINAL_SSH_ASKPASS = process.env.SSH_ASKPASS || '';
        env.ATOM_GITHUB_ORIGINAL_GIT_SSH_COMMAND = process.env.GIT_SSH_COMMAND || '';
        env.ATOM_GITHUB_SPEC_MODE = atom.inSpecMode() ? 'true' : 'false';
        env.SSH_ASKPASS = lib_helpers.normalizeGitHelperPath(gitTempDir.getAskPassSh());
        env.GIT_ASKPASS = lib_helpers.normalizeGitHelperPath(gitTempDir.getAskPassSh());
        if (process.platform === 'linux') {
          env.GIT_SSH_COMMAND = gitTempDir.getSshWrapperSh();
        } else if (process.env.GIT_SSH_COMMAND) {
          env.GIT_SSH_COMMAND = process.env.GIT_SSH_COMMAND;
        } else {
          env.GIT_SSH = process.env.GIT_SSH;
        }
        const credentialHelperSh = lib_helpers.normalizeGitHelperPath(gitTempDir.getCredentialHelperSh());
        args.unshift('-c', `credential.helper=${credentialHelperSh}`);
      }
      if (useGpgWrapper && useGitPromptServer && useGpgAtomPrompt) {
        env.ATOM_GITHUB_GPG_PROMPT = 'true';
      }
      if (diagnosticsEnabled) {
        env.GIT_TRACE = 'true';
        env.GIT_TRACE_CURL = 'true';
      }
      let opts = {
        env
      };
      if (stdin) {
        opts.stdin = stdin;
        opts.stdinEncoding = 'utf8';
      }
      if (process.env.PRINT_GIT_TIMES) {
        console.time(`git:${formattedArgs}`);
      }
      return new Promise(async (resolve, reject) => {
        if (options.beforeRun) {
          const newArgsOpts = await options.beforeRun({
            args,
            opts: opts
          });
          args = newArgsOpts.args;
          opts = newArgsOpts.opts;
        }
        const {
          promise,
          cancel
        } = this.executeGitCommand(args, opts, timingMarker);
        let expectCancel = false;
        // Unlike a cancelled credential prompt (which resolves), an abort
        // must reject so that callers don't proceed as if the command
        // succeeded.
        const abortSignal = options.signal;
        let aborted = false;
        const onAbort = () => {
          aborted = true;
          expectCancel = true;
          void cancel();
        };
        if (abortSignal) {
          if (abortSignal.aborted) {
            onAbort();
          } else {
            abortSignal.addEventListener('abort', onAbort, {
              once: true
            });
            subscriptions.add(new eventKit.eventKitExports.Disposable(() => abortSignal.removeEventListener('abort', onAbort)));
          }
        }
        if (gitPromptServer) {
          subscriptions.add(gitPromptServer.onDidCancel(async ({
            handlerPid
          }) => {
            expectCancel = true;
            await cancel();
            // On Windows, the `SSH_ASKPASS` handler is executed as a non-child
            // process, so the `bin\git-askpass-atom.sh` process does not
            // terminate when the git process is killed.
            //
            // Kill the handler process *after* the git process has been killed
            // to ensure that git doesn't have a chance to fall back to
            // `GIT_ASKPASS` from the credential handler.
            await new Promise((resolveKill, rejectKill) => {
              treeKill(handlerPid, 'SIGTERM', err => {
                if (err) {
                  rejectKill(err);
                } else {
                  resolveKill();
                }
              });
            });
          }));
        }
        const {
          stdout = undefined,
          stderr = undefined,
          exitCode = undefined,
          signal = undefined,
          timing = undefined
        } = await promise.catch(err => {
          if (err.signal) {
            return {
              stdout: undefined,
              stderr: undefined,
              exitCode: undefined,
              timing: undefined,
              signal: err.signal
            };
          }
          reject(err);
          return {
            stdout: undefined,
            stderr: undefined,
            exitCode: undefined,
            timing: undefined,
            signal: undefined
          };
        });
        if (timing) {
          const {
            execTime,
            spawnTime,
            ipcTime = 0
          } = timing;
          const now = performance.now();
          timingMarker.mark('nexttick', now - execTime - spawnTime - ipcTime);
          timingMarker.mark('execute', now - execTime - ipcTime);
          timingMarker.mark('ipc', now - ipcTime);
        }
        timingMarker.finalize();
        if (process.env.PRINT_GIT_TIMES) {
          console.timeEnd(`git:${formattedArgs}`);
        }
        gitPromptServer?.terminate();
        subscriptions.dispose();
        if (diagnosticsEnabled) {
          if (headless) {
            let summary = `git:${formattedArgs}\n`;
            if (exitCode !== undefined) {
              summary += `exit status: ${exitCode}\n`;
            } else if (signal) {
              summary += `exit signal: ${signal}\n`;
            }
            if (stdin && stdin.length !== 0) {
              summary += `stdin:\n${exposeControlCharacters(stdin)}\n`;
            }
            summary += 'stdout:';
            if ((stdout ?? '').length === 0) {
              summary += ' <empty>\n';
            } else {
              summary += `\n${exposeControlCharacters(stdout)}\n`;
            }
            summary += 'stderr:';
            if ((stderr ?? '').length === 0) {
              summary += ' <empty>\n';
            } else {
              summary += `\n${exposeControlCharacters(stderr)}\n`;
            }
            console.log(summary);
          } else {
            const headerStyle = 'font-weight: bold; color: blue;';
            console.groupCollapsed(`git:${formattedArgs}`);
            if (exitCode !== undefined) {
              console.log('%cexit status%c %d', headerStyle, 'font-weight: normal; color: black;', exitCode);
            } else if (signal) {
              console.log('%cexit signal%c %s', headerStyle, 'font-weight: normal; color: black;', signal);
            }
            console.log('%cfull arguments%c %s', headerStyle, 'font-weight: normal; color: black;', util__namespace.inspect(args, {
              breakLength: Infinity
            }));
            if (stdin && stdin.length !== 0) {
              console.log('%cstdin', headerStyle);
              console.log(exposeControlCharacters(stdin));
            }
            console.log('%cstdout', headerStyle);
            console.log(exposeControlCharacters(stdout));
            console.log('%cstderr', headerStyle);
            console.log(exposeControlCharacters(stderr));
            console.groupEnd();
          }
        }
        if (aborted) {
          reject(abortSignal.reason);
          return;
        }
        if (exitCode !== 0 && !expectCancel) {
          const err = new GitError(`${formattedArgs} exited with code ${exitCode}\nstdout: ${stdout}\nstderr: ${stderr}`, {
            code: exitCode,
            stdErr: stderr,
            stdOut: stdout,
            command: formattedArgs
          });
          reject(err);
        }
        resolve(stdout ?? '');
      });
    }, {
      parallel: !writeOperation
    });
  }
  async gpgExec(args, options) {
    try {
      return await this.exec(args.slice(), {
        useGpgWrapper: true,
        useGpgAtomPrompt: false,
        ...options
      });
    } catch (e) {
      if (!GitError.is(e)) throw e;
      if (/gpg failed/.test(e.stdErr ?? '')) {
        return await this.exec(args, {
          useGitPromptServer: true,
          useGpgWrapper: true,
          useGpgAtomPrompt: true,
          ...options
        });
      } else {
        throw e;
      }
    }
  }
  executeGitCommand(args, options, marker = null) {
    if (this.workingDir === null) {
      throw new GitError('No working directory', {});
    }
    let sanitizedArgs = args.map(arg => {
      if (typeof arg === 'string') {
        return arg;
      } else if (typeof arg === 'boolean') {
        return String(arg);
      } else {
        return '';
      }
    });
    // Run in the worker process when we can, so spawning doesn't block the
    // UI; otherwise (or when asked to) run `git` from this process.
    let worker = process.env.ATOM_GITHUB_INLINE_GIT_EXEC ? null : GitWorker.getInstance();
    if (worker?.isAvailable()) {
      return worker.request({
        args: sanitizedArgs,
        workingDir: this.workingDir,
        options
      });
    }
    marker?.mark('nexttick');
    let childPid;
    options.processCallback = child => {
      childPid = child.pid;
      child.stdin?.on('error', err => {
        throw new Error(`Error writing to stdin: git ${args.join(' ')} in ${this.workingDir}\n${options.stdin}\n${err}`);
      });
    };
    const promise = dugite.GitProcess.exec(sanitizedArgs, this.workingDir, options);
    marker?.mark('execute');
    return {
      promise,
      cancel: () => {
        if (!childPid) {
          return Promise.resolve();
        }
        return new Promise((resolve, reject) => {
          treeKill(childPid, 'SIGTERM', err => {
            if (err) {
              reject(err);
            } else {
              resolve();
            }
          });
        });
      }
    };
  }
  async resolveDotGitDir() {
    if (this.workingDir === null) return null;
    try {
      await index.libExports.stat(this.workingDir); // fails if folder doesn't exist
      const output = await this.exec(['rev-parse', '--resolve-git-dir', path__namespace.join(this.workingDir, '.git')]);
      const dotGitDir = output.trim();
      return lib_helpers.toNativePathSep(dotGitDir);
    } catch (e) {
      return null;
    }
  }
  init() {
    return this.exec(['init', this.workingDir]);
  }
  /**
   * Staging/Unstaging files and patches and committing
   */
  stageFiles(paths) {
    if (paths.length === 0) {
      return Promise.resolve('');
    }
    const args = ['add'].concat(paths.map(lib_helpers.toGitPathSep));
    return this.exec(args, {
      writeOperation: true
    });
  }
  unstageFiles(paths, commit = 'HEAD') {
    if (paths.length === 0) {
      return Promise.resolve('');
    }
    const args = ['reset', commit, '--'].concat(paths.map(lib_helpers.toGitPathSep));
    return this.exec(args, {
      writeOperation: true
    });
  }
  async fetchCommitMessageTemplate() {
    let templatePath = await this.getConfig('commit.template');
    if (!templatePath) {
      return null;
    }
    const homeDir = os__namespace.homedir();
    templatePath = templatePath.trim().replace(EXPAND_TILDE_REGEX, (_, user) => {
      // if no user is specified, fall back to using the home directory.
      return `${user ? path__namespace.join(path__namespace.dirname(homeDir), user) : homeDir}/`;
    });
    templatePath = lib_helpers.toNativePathSep(templatePath);
    if (!path__namespace.isAbsolute(templatePath)) {
      templatePath = path__namespace.join(this.workingDir ?? '', templatePath);
    }
    if (!(await lib_helpers.fileExists(templatePath))) {
      throw new Error(`Invalid commit template path set in Git config: ${templatePath}`);
    }
    return await index.libExports.readFile(templatePath, {
      encoding: 'utf8'
    });
  }
  stageFileModeChange(fileName, newMode) {
    const indexReadPromise = this.exec(['ls-files', '-s', '--', fileName]);
    return this.exec(['update-index', '--cacheinfo', `${newMode},<OID_TBD>,${fileName}`], {
      writeOperation: true,
      beforeRun: async function determineArgs({
        opts
      }) {
        const index = await indexReadPromise;
        const oid = index.substr(7, 40);
        return {
          opts,
          args: ['update-index', '--cacheinfo', `${newMode},${oid},${fileName}`]
        };
      }
    });
  }
  stageFileSymlinkChange(fileName) {
    return this.exec(['rm', '--cached', fileName], {
      writeOperation: true
    });
  }
  applyPatch(patch, {
    index
  } = {}) {
    const args = ['apply', '-'];
    if (index) {
      args.splice(1, 0, '--cached');
    }
    return this.exec(args, {
      stdin: patch,
      writeOperation: true
    });
  }
  async commit(rawMessage, {
    allowEmpty,
    amend,
    coAuthors,
    verbatim
  } = {}) {
    const args = ['commit'];
    let msg;
    // If we're amending and no new message is passed, use the last commit's
    // message. Ensure that we don't mangle it in the process.
    if (amend && rawMessage.length === 0) {
      const {
        unbornRef,
        messageBody,
        messageSubject
      } = await this.getHeadCommit();
      if (unbornRef) {
        msg = rawMessage;
      } else {
        msg = `${messageSubject}\n\n${messageBody}`.trim();
        verbatim = true;
      }
    } else {
      msg = rawMessage;
    }
    // If a commit template is used, strip commented lines from the message to
    // be consistent with command-line git.
    const template = await this.fetchCommitMessageTemplate();
    if (template) {
      // Respect the comment character from user settings or fall back to # as
      // default.
      //
      // https://git-scm.com/docs/git-config#git-config-corecommentChar
      let commentChar = (await this.getConfig('core.commentChar')) ?? '#';
      msg = msg.split('\n').filter(line => !line.startsWith(commentChar)).join('\n');
    }
    // Determine the cleanup mode.
    if (verbatim) {
      args.push('--cleanup=verbatim');
    } else {
      const configured = await this.getConfig('commit.cleanup');
      const mode = configured && configured !== 'default' ? configured : 'strip';
      args.push(`--cleanup=${mode}`);
    }
    // Add co-author commit trailers if necessary.
    if (coAuthors && coAuthors.length > 0) {
      msg = await this.addCoAuthorsToMessage(msg, coAuthors);
    }
    args.push('-m', msg.trim());
    if (amend) {
      args.push('--amend');
    }
    if (allowEmpty) {
      args.push('--allow-empty');
    }
    return this.gpgExec(args, {
      writeOperation: true
    });
  }
  addCoAuthorsToMessage(message, coAuthors = []) {
    const trailers = coAuthors.map(author => {
      return {
        token: 'Co-Authored-By',
        value: `${author.getFullName()} <${author.getEmail()}>`
      };
    });
    // Ensure that the message ends with a newline for git-interpret trailers
    // to work.
    const msg = `${message.trim()}\n`;
    return trailers.length ? this.mergeTrailers(msg, trailers) : msg;
  }
  /**
   * File Status and Diffs
   */
  async getStatusBundle() {
    const args = ['status', '--porcelain=v2', '--branch', '--untracked-files=all', '--ignore-submodules=dirty', '-z'];
    const output = await this.exec(args);
    if (output.length > MAX_STATUS_OUTPUT_LENGTH) {
      throw new LargeRepoError();
    }
    const results = await whatTheStatus.parse(output);
    for (const entryType in results) {
      if (Array.isArray(results[entryType])) {
        // TODO: ????????
        let value = results[entryType];
        this.updateNativePathSepForEntries(value);
      }
    }
    return results;
  }
  updateNativePathSepForEntries(entries) {
    entries.forEach(entry => {
      // Normally we would avoid mutating responses from other package's APIs,
      // but we control the `what-the-status` module and know there are no side
      // effects. This is a hot code path and by mutating we avoid creating new
      // objects that will just be GC'ed.
      if (entry.filePath) {
        entry.filePath = lib_helpers.toNativePathSep(entry.filePath);
      }
      if (entry.origFilePath) {
        entry.origFilePath = lib_helpers.toNativePathSep(entry.origFilePath);
      }
    });
  }
  async diffFileStatus(options = {}) {
    const args = ['diff', '--name-status', '--no-renames'];
    if (options.staged) {
      args.push('--staged');
    }
    if (options.target) {
      args.push(options.target);
    }
    const output = await this.exec(args);
    const fileStatuses = {};
    (output ?? '').trim().split(lib_helpers.LINE_ENDING_REGEX).forEach(line => {
      const [status, rawFilePath] = line.split('\t');
      if (!isStatusCode(status)) return;
      const filePath = lib_helpers.toNativePathSep(rawFilePath);
      fileStatuses[filePath] = statusNameForStatusCode(status);
    });
    if (!options.staged) {
      const untracked = await this.getUntrackedFiles();
      untracked.forEach(filePath => {
        fileStatuses[filePath] = 'added';
      });
    }
    return fileStatuses;
  }
  async getUntrackedFiles() {
    const output = await this.exec(['ls-files', '--others', '--exclude-standard']);
    if (output.trim() === '') return [];
    return output.trim().split(lib_helpers.LINE_ENDING_REGEX).map(lib_helpers.toNativePathSep);
  }
  async getDiffsForFilePath(filePath, {
    staged,
    baseCommit
  } = {}) {
    let args = ['diff', '--no-prefix', '--no-ext-diff', '--no-renames', '--diff-filter=u'];
    if (staged) {
      args.push('--staged');
    }
    if (baseCommit) {
      args.push(baseCommit);
    }
    args = args.concat(['--', lib_helpers.toGitPathSep(filePath)]);
    const output = await this.exec(args);
    let rawDiffs = [];
    if (output) {
      rawDiffs = whatTheDiff.parse(output).filter(rawDiff => rawDiff.status !== 'unmerged');
      for (let i = 0; i < rawDiffs.length; i++) {
        const rawDiff = rawDiffs[i];
        if (rawDiff.oldPath) {
          rawDiff.oldPath = lib_helpers.toNativePathSep(rawDiff.oldPath);
        }
        if (rawDiff.newPath) {
          rawDiff.newPath = lib_helpers.toNativePathSep(rawDiff.newPath);
        }
      }
    }
    if (!staged && (await this.getUntrackedFiles()).includes(filePath)) {
      // Add untracked file.
      const absPath = path__namespace.join(this.workingDir ?? '', filePath);
      const executable = await lib_helpers.isFileExecutable(absPath);
      const symlink = await lib_helpers.isFileSymlink(absPath);
      const contents = await index.libExports.readFile(absPath, {
        encoding: 'utf8'
      });
      const binary = lib_helpers.isBinary(contents);
      let mode;
      let realpath;
      if (executable) {
        mode = lib_models_patch_file.default.modes.EXECUTABLE;
      } else if (symlink) {
        mode = lib_models_patch_file.default.modes.SYMLINK;
        realpath = await index.libExports.realpath(absPath);
      } else {
        mode = lib_models_patch_file.default.modes.NORMAL;
      }
      rawDiffs.push(buildAddedFilePatch(filePath, binary ? null : contents, mode, realpath));
    }
    if (rawDiffs.length > 2) {
      throw new Error(`Expected between 0 and 2 diffs for ${filePath} but got ${rawDiffs.length}`);
    }
    return rawDiffs;
  }
  async getStagedChangesPatch() {
    const output = await this.exec(['diff', '--staged', '--no-prefix', '--no-ext-diff', '--no-renames', '--diff-filter=u']);
    if (!output) return [];
    const diffs = whatTheDiff.parse(output);
    for (const diff of diffs) {
      if (diff.oldPath) {
        diff.oldPath = lib_helpers.toNativePathSep(diff.oldPath);
      }
      if (diff.newPath) {
        diff.newPath = lib_helpers.toNativePathSep(diff.newPath);
      }
    }
    return diffs;
  }
  /**
   * Miscellaneous getters
   */
  async getCommit(ref) {
    const [commit] = await this.getCommits({
      max: 1,
      ref,
      includeUnborn: true
    });
    return commit;
  }
  async getHeadCommit() {
    const [headCommit] = await this.getCommits({
      max: 1,
      ref: 'HEAD',
      includeUnborn: true
    });
    return headCommit;
  }
  async getCommits(options = {}) {
    const {
      max,
      ref,
      includeUnborn,
      includePatch
    } = {
      max: 1,
      ref: 'HEAD',
      includeUnborn: false,
      includePatch: false,
      ...options
    };
    // https://git-scm.com/docs/git-log#_pretty_formats
    // %x00 - null byte
    // %H - commit SHA
    // %ae - author email
    // %an = author full name
    // %at - timestamp, UNIX timestamp
    // %s - subject
    // %b - body
    const args = ['log', '--pretty=format:%H%x00%ae%x00%an%x00%at%x00%s%x00%b%x00', '--no-abbrev-commit', '--no-prefix', '--no-ext-diff', '--no-renames', '-z', '-n', String(max), ref];
    if (includePatch) {
      args.push('--patch', '-m', '--first-parent');
    }
    const output = await this.exec(args.concat('--')).catch(err => {
      if (/unknown revision/.test(err.stdErr) || /bad revision 'HEAD'/.test(err.stdErr)) {
        return '';
      } else {
        throw err;
      }
    });
    if (output === '') {
      return includeUnborn ? [{
        sha: '',
        messageSubject: '',
        messageBody: '',
        unbornRef: true
      }] : [];
    }
    const fields = output.trim().split('\0');
    const commits = [];
    for (let i = 0; i < fields.length; i += 7) {
      const body = fields[i + 5].trim();
      let patch = [];
      if (includePatch) {
        const diffs = fields[i + 6];
        patch = whatTheDiff.parse(diffs.trim());
      }
      const {
        message: messageBody,
        coAuthors
      } = lib_helpers.extractCoAuthorsAndRawCommitMessage(body);
      let bundle = {
        sha: fields[i]?.trim(),
        author: new lib_models_author.default(fields[i + 1]?.trim(), fields[i + 2]?.trim()),
        authorDate: parseInt(fields[i + 3], 10),
        messageSubject: fields[i + 4],
        messageBody,
        coAuthors,
        unbornRef: false,
        patch
      };
      commits.push(bundle);
    }
    return commits;
  }
  async getAuthors(options = {}) {
    const {
      max,
      ref
    } = {
      max: 1,
      ref: 'HEAD',
      ...options
    };
    // https://git-scm.com/docs/git-log#_pretty_formats
    // %x1F - field separator byte
    // %an - author name
    // %ae - author email
    // %cn - committer name
    // %ce - committer email
    // %(trailers:unfold,only) - the commit message trailers, separated
    //                           by newlines and unfolded (i.e. properly
    //                           formatted and one trailer per line).
    const delimiter = '1F';
    const delimiterString = String.fromCharCode(parseInt(delimiter, 16));
    const fields = ['%an', '%ae', '%cn', '%ce', '%(trailers:unfold,only)'];
    const format = fields.join(`%x${delimiter}`);
    try {
      const output = await this.exec(['log', `--format=${format}`, '-z', '-n', String(max), ref, '--']);
      return output.split('\0').reduce((acc, line) => {
        if (line.length === 0) {
          return acc;
        }
        // Author name, author email, committer name, committer email,
        // trailers.
        const [an, ae, cn, ce, trailers] = line.split(delimiterString);
        let operativeTrailers = trailers.split('\n').map(trailer => trailer.match(lib_helpers.CO_AUTHOR_REGEX)).filter(match => match !== null);
        for (let [_, name, email] of operativeTrailers) {
          acc[email] = name;
        }
        acc[ae] = an;
        acc[ce] = cn;
        return acc;
      }, {});
    } catch (err) {
      if (!GitError.is(err)) throw err;
      if (/unknown revision/.test(err.stdErr) || /bad revision 'HEAD'/.test(err.stdErr)) {
        return {};
      } else {
        throw err;
      }
    }
  }
  mergeTrailers(commitMessage, trailers) {
    const args = ['interpret-trailers'];
    for (const trailer of trailers) {
      args.push('--trailer', `${trailer.token}=${trailer.value}`);
    }
    return this.exec(args, {
      stdin: commitMessage
    });
  }
  readFileFromIndex(filePath) {
    return this.exec(['show', `:${lib_helpers.toGitPathSep(filePath)}`]);
  }
  /**
   * Merge
   */
  merge(branchName) {
    return this.gpgExec(['merge', branchName], {
      writeOperation: true
    });
  }
  isMerging(dotGitDir) {
    return lib_helpers.fileExists(path__namespace.join(dotGitDir, 'MERGE_HEAD')).catch(() => false);
  }
  abortMerge() {
    return this.exec(['merge', '--abort'], {
      writeOperation: true
    });
  }
  checkoutSide(side, paths) {
    if (paths.length === 0) {
      return Promise.resolve();
    }
    return this.exec(['checkout', `--${side}`, ...paths.map(lib_helpers.toGitPathSep)]);
  }
  /*
   * Rebase
   */
  async isRebasing(dotGitDir) {
    const results = await Promise.all([lib_helpers.fileExists(path__namespace.join(dotGitDir, 'rebase-merge')), lib_helpers.fileExists(path__namespace.join(dotGitDir, 'rebase-apply'))]);
    return results.some(r => r);
  }
  /*
   * Remote interactions
   */
  clone(remoteUrl, options = {}) {
    const args = ['clone'];
    if (options.noLocal) args.push('--no-local');
    if (options.bare) args.push('--bare');
    if (options.recursive) args.push('--recursive');
    if (options.sourceRemoteName) {
      args.push('--origin', options.sourceRemoteName);
    }
    args.push(remoteUrl, this.workingDir ?? '');
    return this.exec(args, {
      useGitPromptServer: true,
      writeOperation: true,
      signal: options.signal
    });
  }
  fetch(remoteName, branchName) {
    return this.exec(['fetch', remoteName, branchName], {
      useGitPromptServer: true,
      writeOperation: true
    });
  }
  pull(remoteName, branchName, options = {}) {
    const args = ['pull', remoteName, options.refSpec || branchName];
    if (options.ffOnly) {
      args.push('--ff-only');
    }
    return this.gpgExec(args, {
      useGitPromptServer: true,
      writeOperation: true
    });
  }
  push(remoteName, branchName, options = {}) {
    const args = ['push', remoteName || 'origin', options.refSpec || `refs/heads/${branchName}`];
    if (options.setUpstream) args.push('--set-upstream');
    if (options.force) args.push('--force');
    return this.exec(args, {
      useGitPromptServer: true,
      writeOperation: true
    });
  }
  /**
   * Undo Operations
   */
  reset(type, revision = 'HEAD') {
    const validTypes = ['soft'];
    if (!validTypes.includes(type)) {
      throw new Error(`Invalid type ${type}. Must be one of: ${validTypes.join(', ')}`);
    }
    return this.exec(['reset', `--${type}`, revision]);
  }
  deleteRef(ref) {
    return this.exec(['update-ref', '-d', ref]);
  }
  /**
   * Branches
   */
  checkout(branchName, options = {}) {
    const args = ['checkout'];
    if (options.createNew) {
      args.push('-b');
    }
    args.push(branchName);
    if (options.startPoint) {
      if (options.track) {
        args.push('--track');
      }
      args.push(options.startPoint);
    }
    return this.exec(args, {
      writeOperation: true
    });
  }
  async getBranches() {
    const format = ['%(objectname)', '%(HEAD)', '%(refname:short)', '%(upstream)', '%(upstream:remotename)', '%(upstream:remoteref)', '%(push)', '%(push:remotename)', '%(push:remoteref)'].join('%00');
    const output = await this.exec(['for-each-ref', `--format=${format}`, 'refs/heads/**']);
    return output.trim().split(lib_helpers.LINE_ENDING_REGEX).map(line => {
      const [sha, head, name, upstreamTrackingRef, upstreamRemoteName, upstreamRemoteRef, pushTrackingRef, pushRemoteName, pushRemoteRef] = line.split('\0');
      const branch = {
        name,
        sha,
        head: head === '*'
      };
      if (upstreamTrackingRef || upstreamRemoteName || upstreamRemoteRef) {
        branch.upstream = {
          trackingRef: upstreamTrackingRef,
          remoteName: upstreamRemoteName,
          remoteRef: upstreamRemoteRef
        };
      }
      if (branch.upstream || pushTrackingRef || pushRemoteName || pushRemoteRef) {
        branch.push = {
          trackingRef: pushTrackingRef,
          remoteName: pushRemoteName || branch.upstream && branch.upstream.remoteName,
          remoteRef: pushRemoteRef || branch.upstream && branch.upstream.remoteRef
        };
      }
      return branch;
    });
  }
  async getBranchesWithCommit(sha, options = {}) {
    const args = ['branch', '--format=%(refname)', '--contains', sha];
    if (options.showLocal && options.showRemote) {
      args.splice(1, 0, '--all');
    } else if (options.showRemote) {
      args.splice(1, 0, '--remotes');
    }
    if (options.pattern) {
      args.push(options.pattern);
    }
    return (await this.exec(args)).trim().split(lib_helpers.LINE_ENDING_REGEX);
  }
  async checkoutFiles(paths, revision) {
    if (paths.length === 0) return null;
    const args = ['checkout'];
    if (revision) {
      args.push(revision);
    }
    return this.exec(args.concat('--', paths.map(lib_helpers.toGitPathSep)), {
      writeOperation: true
    });
  }
  async describeHead() {
    let result = await this.exec(['describe', '--contains', '--all', '--always', 'HEAD']);
    return result.trim();
  }
  async getConfig(option, {
    local
  } = {}) {
    let output;
    try {
      let args = ['config'];
      if (local) {
        args.push('--local');
      }
      args = args.concat(option);
      output = await this.exec(args);
    } catch (err) {
      if (!GitError.is(err)) throw err;
      if (err.code === 1 || err.code === 128) {
        // No matching config found OR --local can only be used inside a git repository
        return null;
      } else {
        throw err;
      }
    }
    return output.trim();
  }
  setConfig(option, value, {
    replaceAll,
    global
  } = {}) {
    let args = ['config'];
    if (replaceAll) {
      args.push('--replace-all');
    }
    if (global) {
      args.push('--global');
    }
    args = args.concat(option, value);
    return this.exec(args, {
      writeOperation: true
    });
  }
  unsetConfig(option) {
    return this.exec(['config', '--unset', option], {
      writeOperation: true
    });
  }
  async getRemotes() {
    let output = await this.getConfig(['--get-regexp', '^remote\\..*\\.url$'], {
      local: true
    });
    if (!output) {
      return [];
    }
    output = output.trim();
    if (!output.length) {
      return [];
    }
    return output.split('\n').map(line => {
      const [_, name, url] = line.match(/^remote\.(.*)\.url (.*)$/) ?? ['', '', ''];
      return {
        name,
        url
      };
    });
  }
  addRemote(name, url) {
    return this.exec(['remote', 'add', name, url]);
  }
  async createBlob({
    filePath,
    stdin
  } = {}) {
    let output;
    if (filePath) {
      try {
        output = (await this.exec(['hash-object', '-w', filePath], {
          writeOperation: true
        })).trim();
      } catch (e) {
        if (!GitError.is(e)) throw e;
        if (e.stdErr && e.stdErr.match(/fatal: Cannot open .*: No such file or directory/)) {
          output = null;
        } else {
          throw e;
        }
      }
    } else if (stdin) {
      output = (await this.exec(['hash-object', '-w', '--stdin'], {
        stdin,
        writeOperation: true
      })).trim();
    } else {
      throw new Error('Must supply file path or stdin');
    }
    return output;
  }
  async expandBlobToFile(absFilePath, sha) {
    const output = await this.exec(['cat-file', '-p', sha]);
    await index.libExports.writeFile(absFilePath, output, {
      encoding: 'utf8'
    });
    return absFilePath;
  }
  async getBlobContents(sha) {
    return await this.exec(['cat-file', '-p', sha]);
  }
  async mergeFile(oursPath, commonBasePath, theirsPath, resultPath) {
    const args = ['merge-file', '-p', oursPath, commonBasePath, theirsPath, '-L', 'current', '-L', 'after discard', '-L', 'before discard'];
    let output;
    let conflict = false;
    try {
      output = await this.exec(args);
    } catch (e) {
      if (e instanceof GitError && e.code === 1) {
        output = e.stdOut;
        conflict = true;
      } else {
        throw e;
      }
    }
    // Interpret a relative `resultPath` as relative to the repository working
    // directory for consistency with the other arguments.
    const resolvedResultPath = path__namespace.resolve(this.workingDir, resultPath);
    await index.libExports.writeFile(resolvedResultPath, output, {
      encoding: 'utf8'
    });
    return {
      filePath: oursPath,
      resultPath,
      conflict
    };
  }
  async writeMergeConflictToIndex(filePath, commonBaseSha, oursSha, theirsSha) {
    const gitFilePath = lib_helpers.toGitPathSep(filePath);
    const fileMode = await this.getFileMode(filePath);
    let indexInfo = `0 0000000000000000000000000000000000000000\t${gitFilePath}\n`;
    if (commonBaseSha) {
      indexInfo += `${fileMode} ${commonBaseSha} 1\t${gitFilePath}\n`;
    }
    if (oursSha) {
      indexInfo += `${fileMode} ${oursSha} 2\t${gitFilePath}\n`;
    }
    if (theirsSha) {
      indexInfo += `${fileMode} ${theirsSha} 3\t${gitFilePath}\n`;
    }
    return this.exec(['update-index', '--index-info'], {
      stdin: indexInfo,
      writeOperation: true
    });
  }
  async getFileMode(filePath) {
    const output = await this.exec(['ls-files', '--stage', '--', lib_helpers.toGitPathSep(filePath)]);
    if (output) {
      return output.slice(0, 6);
    } else {
      const isExecutable = await lib_helpers.isFileExecutable(path__namespace.join(this.workingDir, filePath));
      const isSymlink = await lib_helpers.isFileSymlink(path__namespace.join(this.workingDir, filePath));
      if (isSymlink) {
        return lib_models_patch_file.default.modes.SYMLINK;
      } else if (isExecutable) {
        return lib_models_patch_file.default.modes.EXECUTABLE;
      } else {
        return lib_models_patch_file.default.modes.NORMAL;
      }
    }
  }
  destroy() {
    this.commandQueue.dispose();
  }
}
GitShellOutStrategy.defaultExecArgs = {
  stdin: null,
  useGitPromptServer: false,
  useGpgWrapper: false,
  useGpgAtomPrompt: false,
  writeOperation: false
};

exports.AbstractState = AbstractState;
exports.CompositeGitStrategy = CompositeGitStrategy;
exports.GitError = GitError;
exports.GitShellOutStrategy = GitShellOutStrategy;
exports.GitWorker = GitWorker;
exports.LargeRepoError = LargeRepoError;
exports.State = State;
exports.isStagingStatusCallback = isStagingStatusCallback;
exports.isStatusCode = isStatusCode;
exports.statusNameForStatusCode = statusNameForStatusCode;
