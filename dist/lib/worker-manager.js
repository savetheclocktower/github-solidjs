'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

require('atom');
var require$$0 = require('electron');
var eventKit = require('../event-kit-C8-2dERA.js');
var path = require('path');
var querystring = require('querystring');
var lib_atom_atomTextEditor = require('../helpers-DimZuspN.js');
require('../_commonjsHelpers-Cfy8GtE8.js');
require('../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../solid-z-Hc6QoT.js');
require('./atom/pane-item.js');
require('../web-A_fTijwr.js');
require('./atom/uri-pattern.js');
require('url');
require('./items/stub-item.js');
require('../index-Cpnpdtc7.js');
require('./views/loading-view.js');
require('./models/author.js');
require('../index-Br9Te2i6.js');
require('./atom/commands.js');
require('./atom/octicon.js');
require('./atom/button.js');
require('./views/file-patch-meta-view.js');
require('./atom/keystroke.js');
require('./items/commit-detail-item.js');
require('./containers/commit-detail-container.js');
require('./views/observe-model.js');
require('./models/model-observer.js');
require('./controllers/commit-detail-controller.js');
require('./views/commit-detail-view.js');
require('../index-CtnYcQC_.js');
require('../moment-CqgAsJ81.js');
require('./items/issueish-detail-item.js');
require('./models/patch/file.js');
require('./models/patch/patch-buffer.js');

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

/* global emit */
const {
  BrowserWindow,
  getCurrentWebContents
} = require$$0.remote;
class WorkerManager {
  static getInstance() {
    this.instance ?? (this.instance = new WorkerManager());
    return this.instance;
  }
  static reset(force = false) {
    this.instance?.destroy(force);
    this.instance = null;
  }
  constructor() {
    this.destroyed = false;
    this.workers = new Set();
    this.activeWorker = null;
    lib_atom_atomTextEditor.autobind(this, 'onDestroyed', 'onCrashed', 'onSick');
    this.createNewWorker();
  }
  isReady() {
    return this.activeWorker?.isReady() ?? false;
  }
  request(data) {
    if (this.destroyed || this.activeWorker === null) {
      throw new Error('Worker is destroyed');
    }
    let operation;
    const requestPromise = new Promise((resolve, reject) => {
      operation = new Operation(data, resolve, reject);
      this.activeWorker?.executeOperation(operation);
    });
    operation.setPromise(requestPromise);
    return {
      cancel: () => this.activeWorker.cancelOperation(operation),
      promise: requestPromise
    };
  }
  createNewWorker({
    operationCountLimit = 10
  } = {}) {
    if (this.destroyed) return;
    this.activeWorker = new Worker({
      operationCountLimit,
      onDestroyed: this.onDestroyed,
      onCrashed: this.onCrashed,
      onSick: this.onSick
    });
    this.workers.add(this.activeWorker);
  }
  onDestroyed(destroyedWorker) {
    this.workers.delete(destroyedWorker);
  }
  onCrashed(crashedWorker) {
    let activeWorker = this.activeWorker;
    if (!activeWorker) throw new Error('Missing worker');
    if (crashedWorker === this.getActiveWorker()) {
      this.createNewWorker({
        operationCountLimit: crashedWorker.getOperationCountLimit()
      });
    }
    crashedWorker.getRemainingOperations().forEach(operation => activeWorker.executeOperation(operation));
  }
  onSick(sickWorker) {
    if (!atom.inSpecMode()) {
      // eslint-disable-next-line no-console
      console.warn(`Sick worker detected.
        operationCountLimit: ${sickWorker.getOperationCountLimit()},
        completed operation count: ${sickWorker.getCompletedOperationCount()}`);
    }
    const operationCountLimit = this.calculateNewOperationCountLimit(sickWorker);
    return this.createNewWorker({
      operationCountLimit
    });
  }
  calculateNewOperationCountLimit(lastWorker) {
    let operationCountLimit = 10;
    if (lastWorker.getOperationCountLimit() >= lastWorker.getCompletedOperationCount()) {
      operationCountLimit = Math.min(lastWorker.getOperationCountLimit() * 2, 100);
    }
    return operationCountLimit;
  }
  getActiveWorker() {
    return this.activeWorker;
  }
  getReadyPromise() {
    let {
      activeWorker
    } = this;
    if (!activeWorker) throw new Error('Missing worker');
    activeWorker.getReadyPromise();
  }
  destroy(force = false) {
    this.destroyed = true;
    for (let worker of this.workers) {
      worker.destroy(force);
    }
  }
}
// Singleton.
WorkerManager.instance = null;
class WorkerError extends Error {
  static is(error) {
    return error instanceof WorkerError;
  }
  constructor(message, fileName, lineNumber) {
    super(message);
    this.name = 'WorkerError';
    this.fileName = fileName;
    this.lineNumber = lineNumber;
  }
}
class Worker {
  // rendererProcess?: RendererProcess;
  // nodeProcess?: NodeProcess;
  constructor({
    operationCountLimit,
    onSick,
    onCrashed,
    onDestroyed
  }) {
    this.operationsById = new Map();
    this.completedOperationCount = 0;
    this.sick = false;
    lib_atom_atomTextEditor.autobind(this, 'handleDataReceived', 'onOperationComplete', 'handleCancelled', 'handleExecStarted', 'handleSpawnError', 'handleStdinError', 'handleSick', 'handleCrashed');
    this.operationCountLimit = operationCountLimit;
    this.onSick = onSick;
    this.onCrashed = onCrashed;
    this.onDestroyed = onDestroyed;
    this.workerProcess = new RendererProcess({
      workerPath: path__namespace.join(lib_atom_atomTextEditor.getPackageRoot(), 'worker', 'worker.js'),
      loadUrl: this.getLoadUrl(operationCountLimit),
      onData: this.handleDataReceived,
      onCancelled: this.handleCancelled,
      onExecStarted: this.handleExecStarted,
      onSpawnError: this.handleSpawnError,
      onStdinError: this.handleStdinError,
      onSick: this.handleSick,
      onCrashed: this.handleCrashed,
      onDestroyed: () => this.destroy
    });
  }
  isReady() {
    return this.workerProcess?.isReady() ?? false;
  }
  getLoadUrl(operationCountLimit) {
    let htmlPath = path__namespace.join(lib_atom_atomTextEditor.getPackageRoot(), 'lib', 'renderer.html');
    let rendererJsPath = path__namespace.join(lib_atom_atomTextEditor.getPackageRoot(), 'worker', 'worker.js');
    let qs = querystring.stringify({
      js: rendererJsPath,
      managerWebContentsId: this.getWebContentsId(),
      operationCountLimit,
      channelName: Worker.channelName
    });
    return `file://${htmlPath}?${qs}`;
  }
  getWebContentsId() {
    return getCurrentWebContents().id;
  }
  executeOperation(operation) {
    this.operationsById.set(operation.id, operation);
    operation.onComplete(this.onOperationComplete);
    return this.workerProcess.executeOperation(operation);
  }
  cancelOperation(operation) {
    return this.workerProcess.cancelOperation(operation);
  }
  // TODO: Fix type
  handleDataReceived({
    id,
    result
  }) {
    const operation = this.operationsById.get(id);
    if (!operation) throw new Error('Unrecognized operation');
    // @ts-ignore I give up
    operation.complete(results, rawData => {
      let data = rawData;
      const {
        timing
      } = data;
      const totalInternalTime = timing.execTime + timing.spawnTime;
      const ipcTime = operation.getExecutionTime() - totalInternalTime;
      let enhancedTiming = data.timing;
      enhancedTiming.ipcTime = ipcTime;
      return {
        timing: enhancedTiming
      };
    });
  }
  onOperationComplete(operation) {
    this.completedOperationCount++;
    this.operationsById.delete(operation.id);
    if (this.sick && this.operationsById.size === 0) {
      this.destroy();
    }
  }
  handleCancelled({
    id
  }) {
    const operation = this.operationsById.get(id);
    if (operation) {
      // handleDataReceived() can be received before handleCancelled()
      operation.wasCancelled();
    }
  }
  handleExecStarted({
    id
  }) {
    const operation = this.operationsById.get(id);
    if (!operation) throw new Error('Missing operation');
    operation.setInProgress();
  }
  handleSpawnError({
    id,
    err
  }) {
    const operation = this.operationsById.get(id);
    if (!operation) throw new Error('Missing operation');
    operation.error(err);
  }
  handleStdinError({
    id,
    err
  }) {
    const operation = this.operationsById.get(id);
    if (!operation) throw new Error('Missing operation');
    operation.error(err);
  }
  handleSick() {
    this.sick = true;
    this.onSick(this);
  }
  handleCrashed() {
    this.onCrashed(this);
    this.destroy();
  }
  getOperationCountLimit() {
    return this.operationCountLimit;
  }
  getCompletedOperationCount() {
    return this.completedOperationCount;
  }
  getRemainingOperations() {
    return Array.from(this.operationsById.values());
  }
  getPid() {
    return this.workerProcess.getPid();
  }
  getReadyPromise() {
    return this.workerProcess.getReadyPromise();
  }
  async destroy(force = false) {
    this.onDestroyed(this);
    if (this.operationsById.size > 0 && !force) {
      const remainingOperationPromises = this.getRemainingOperations().map(operation => operation.getPromise().catch(() => null));
      await Promise.all(remainingOperationPromises);
    }
    this.workerProcess.destroy();
  }
}
Worker.channelName = 'github:ipc';
class RendererProcess {
  constructor({
    loadUrl,
    onDestroyed,
    onCrashed,
    onSick,
    onData,
    onCancelled,
    onSpawnError,
    onStdinError,
    onExecStarted
  }) {
    this.destroyed = false;
    this.ready = false;
    this.emitter = new eventKit.eventKitExports.Emitter();
    this.subscriptions = new eventKit.eventKitExports.CompositeDisposable();
    lib_atom_atomTextEditor.autobind(this, 'handleDestroy');
    this.onDestroyed = onDestroyed;
    this.onCrashed = onCrashed;
    this.onSick = onSick;
    this.onData = onData;
    this.onCancelled = onCancelled;
    this.onSpawnError = onSpawnError;
    this.onStdinError = onStdinError;
    this.onExecStarted = onExecStarted;
    this.win = new BrowserWindow({
      show: !!process.env.ATOM_GITHUB_SHOW_RENDERER_WINDOW,
      webPreferences: {
        nodeIntegration: true,
        enableRemoteModule: true
      }
    });
    this.webContents = this.win.webContents;
    this.registerListeners();
    this.win.loadURL(loadUrl);
    this.win.webContents.on('crashed', this.handleDestroy);
    this.win.webContents.on('destroyed', this.handleDestroy);
    this.subscriptions.add(new eventKit.eventKitExports.Disposable(() => {
      if (!this.win.isDestroyed()) {
        this.win.webContents.removeListener('crashed', this.handleDestroy);
        this.win.webContents.removeListener('destroyed', this.handleDestroy);
        this.win.destroy();
      }
    }), this.emitter);
    this.readyPromise = new Promise(resolve => {
      this.resolveReady = resolve;
    });
  }
  isReady() {
    return this.ready;
  }
  handleDestroy(...args) {
    this.destroy();
    this.onCrashed(...args);
  }
  registerListeners() {
    // @ts-ignore
    const handleMessages = (_event, {
      sourceWebContentsId,
      type,
      data
    }) => {
      if (sourceWebContentsId === this.win.webContents.id) {
        this.emitter.emit(type, data);
      }
    };
    require$$0.ipcRenderer.on(Worker.channelName, handleMessages);
    // @ts-ignore
    this.emitter.on('renderer-ready', ({
      pid
    }) => {
      this.pid = pid;
      this.ready = true;
      this.resolveReady();
    });
    this.emitter.on('git-data', this.onData);
    this.emitter.on('git-cancelled', this.onCancelled);
    this.emitter.on('git-spawn-error', this.onSpawnError);
    this.emitter.on('git-stdin-error', this.onStdinError);
    this.emitter.on('slow-spawns', this.onSick);
    // Not currently used to avoid clogging up the IPC channel.
    //
    // Keeping it around as it's potentially useful for avoiding duplicate
    // write operations upon renderer crashing.
    this.emitter.on('exec-started', this.onExecStarted);
    this.subscriptions.add(new eventKit.eventKitExports.Disposable(() => {
      require$$0.ipcRenderer.removeListener(Worker.channelName, handleMessages);
    }));
  }
  executeOperation(operation) {
    return operation.execute(payload => {
      if (this.destroyed) return null;
      return this.webContents.send(Worker.channelName, {
        type: 'git-exec',
        data: payload
      });
    });
  }
  cancelOperation(operation) {
    return operation.cancel(payload => {
      if (this.destroyed) return null;
      return this.webContents.send(Worker.channelName, {
        type: 'git-cancel',
        data: payload
      });
    });
  }
  getPid() {
    return this.pid;
  }
  getReadyPromise() {
    return this.readyPromise;
  }
  destroy() {
    this.destroyed = true;
    this.subscriptions.dispose();
  }
}
class Operation {
  constructor(data, resolve, reject) {
    this.emitter = new eventKit.eventKitExports.Emitter();
    this.status = Operation.status.PENDING;
    this.startTime = null;
    this.endTime = null;
    this.result = null;
    this.promise = null;
    this.cancellationResolve = () => {};
    this.id = Operation.id++;
    this.data = data;
    this.resolve = resolve;
    this.reject = reject;
  }
  onComplete(cb) {
    return this.emitter.on('complete', cb);
  }
  setPromise(promise) {
    this.promise = promise;
  }
  getPromise() {
    if (!this.promise) {
      throw new Error('Must set promise before calling getPromise');
    }
    return this.promise;
  }
  setInProgress() {
    // After `exec` has been called but before results are received.
    this.status = Operation.status.INPROGRESS;
  }
  getExecutionTime() {
    if (!this.startTime || !this.endTime) {
      return NaN;
    } else {
      return this.endTime - this.startTime;
    }
  }
  complete(result, mutate) {
    this.endTime = performance.now();
    this.result = result;
    let transformedData;
    if (mutate) {
      transformedData = mutate(result);
      console.log('[WorkerManager] Mutated data:', result, 'into:', transformedData);
    } else {
      transformedData = result;
      console.log('[WorkerManager] Preserved data without mutation:', result);
    }
    this.resolve(transformedData);
    this.cancellationResolve();
    this.status = Operation.status.COMPLETE;
    this.emitter.emit('complete', this);
    this.emitter.dispose();
  }
  wasCancelled() {
    this.status = Operation.status.CANCELLED;
    this.cancellationResolve();
  }
  error(rawError) {
    this.endTime = performance.now();
    let lineNumber = typeof rawError.lineNumber === 'string' ? Number(rawError.lineNumber) : rawError.lineNumber;
    const err = new WorkerError(rawError.message ?? 'Unknown error', rawError.fileName, lineNumber);
    err.stack = rawError.stack;
    this.reject(err);
  }
  /**
   * Start the operation.
   *
   * Accepts a function that will pass data to the asynchronous task and
   * trigger the background processing.
   *
   * When the operation finishes, the manager will call {@link complete}
   * with the preliminary data of type `TRawResult`.
   */
  execute(execFn) {
    this.startTime = performance.now();
    execFn({
      ...this.data,
      id: this.id
    });
  }
  /**
   * Cancel the operation.
   *
   * Accepts a function that will signal the cancellation to the worker.
   *
   * Returns a promise that resolves when this operation's state changes to
   * {@link Operation.status.CANCELLED}.
   */
  cancel(execFn) {
    return new Promise(resolve => {
      this.status = Operation.status.CANCELLING;
      this.cancellationResolve = resolve;
      execFn({
        id: this.id
      });
    });
  }
}
Operation.status = {
  PENDING: Symbol('pending'),
  INPROGRESS: Symbol('in-progress'),
  COMPLETE: Symbol('complete'),
  CANCELLING: Symbol('cancelling'),
  CANCELLED: Symbol('canceled')
};
Operation.id = 0;

exports.Operation = Operation;
exports.RendererProcess = RendererProcess;
exports.Worker = Worker;
exports.WorkerError = WorkerError;
exports.default = WorkerManager;
