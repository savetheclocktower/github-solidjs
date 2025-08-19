/* global emit */
import * as path from 'path';
import querystring from 'querystring';

// @ts-ignore
import { remote, ipcRenderer as ipc } from 'electron';
const { BrowserWindow, getCurrentWebContents } = remote;
import { CompositeDisposable, Disposable, Emitter } from 'event-kit';

type BrowserWindow = any & {
  webContents: any
};

import { autobind, getPackageRoot } from './helpers';
import { MarkerTiming } from './views/git-timings-view';
import { IGitResult } from 'dugite';
import { Task } from 'atom';

export default class WorkerManager {
  static instance: WorkerManager | null = null;

  static getInstance() {
    this.instance ??= new WorkerManager();
    return this.instance;
  }

  static reset(force) {
    this.instance?.destroy(force);
    this.instance = null;
  }

  destroyed: boolean = false;
  workers = new Set<Worker>();
  activeWorker: Worker | null = null;

  constructor() {
    autobind(this, 'onDestroyed', 'onCrashed', 'onSick');
    this.createNewWorker();
  }

  isReady() {
    return this.activeWorker?.isReady() ?? false;
  }

  request(data) {
    if (this.destroyed || this.activeWorker === null) {
      throw new Error('Worker is destroyed');
    }

    let operation: Operation;
    const requestPromise = new Promise<IGitResult>((resolve, reject) => {
      operation = new Operation(data, resolve, reject);
      this.activeWorker?.executeOperation(operation);
    });
    operation!.setPromise(requestPromise);

    return {
      cancel: () => this.activeWorker!.cancelOperation(operation),
      promise: requestPromise
    };
  }

  createNewWorker({ operationCountLimit = 10 } = {}) {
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
    crashedWorker.getRemainingOperations().forEach(
      operation => activeWorker.executeOperation(operation)
    );
  }

  onSick(sickWorker) {
    if (!atom.inSpecMode()) {
      // eslint-disable-next-line no-console
      console.warn(`Sick worker detected.
        operationCountLimit: ${sickWorker.getOperationCountLimit()},
        completed operation count: ${sickWorker.getCompletedOperationCount()}`);
    }
    const operationCountLimit = this.calculateNewOperationCountLimit(sickWorker);
    return this.createNewWorker({ operationCountLimit });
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
    let { activeWorker } = this;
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

type WorkerOptions = {
  operationCountLimit: number;
  onSick: (sickWorker: Worker) => void;
  onCrashed: (crashedWorker: Worker) => void;
  onDestroyed: (destroyedWorker: Worker) => void;
}

type EnhancedMarkerTiming = MarkerTiming & {
  ipcTime: number;
}

type MarkerTimingOperation = Operation<
  { timing: MarkerTiming },
  { timing: EnhancedMarkerTiming }
>;

export class Worker {
  static channelName = 'github:ipc';

  operationsById = new Map<number, MarkerTimingOperation>();
  completedOperationCount = 0;
  sick = false;

  operationCountLimit: number;
  onSick: (w: Worker) => void;
  onCrashed: (w: Worker) => void;
  onDestroyed: (w: Worker) => void;

  workerProcess: RendererProcess | NodeProcess;

  // rendererProcess?: RendererProcess;
  // nodeProcess?: NodeProcess;

  constructor({
    operationCountLimit,
    onSick,
    onCrashed,
    onDestroyed
  }: WorkerOptions) {
    autobind(
      this,
      'handleDataReceived', 'onOperationComplete', 'handleCancelled',
      'handleExecStarted', 'handleSpawnError', 'handleStdinError',
      'handleSick', 'handleCrashed'
    );

    this.operationCountLimit = operationCountLimit;
    this.onSick = onSick;
    this.onCrashed = onCrashed;
    this.onDestroyed = onDestroyed;

    this.workerProcess = new RendererProcess({
      workerPath: path.join(getPackageRoot(), 'worker', 'worker.js'),
      loadUrl: this.getLoadUrl(operationCountLimit),
      onData: this.handleDataReceived,
      onCancelled: this.handleCancelled,
      onExecStarted: this.handleExecStarted,
      onSpawnError: this.handleSpawnError,
      onStdinError: this.handleStdinError,
      onSick: this.handleSick,
      onCrashed: this.handleCrashed,
      onDestroyed: this.destroy
    });
  }

  isReady() {
    return this.workerProcess?.isReady() ?? false;
  }

  getLoadUrl(operationCountLimit) {
    let htmlPath = path.join(getPackageRoot(), 'lib', 'renderer.html');
    let rendererJsPath = path.join(getPackageRoot(), 'worker', 'worker.js');
    let qs = querystring.stringify({
      js: rendererJsPath,
      managerWebContentsId: this.getWebContentsId(),
      operationCountLimit,
      channelName: Worker.channelName,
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

  handleDataReceived({ id, results }: { id: number, results: unknown }) {
    const operation = this.operationsById.get(id);
    if (!operation) throw new Error('Unrecognized operation');
    operation.complete<EnhancedMarkerTiming>(results, data => {
      const { timing } = data;
      const totalInternalTime = timing.execTime + timing.spawnTime;
      const ipcTime = operation.getExecutionTime() - totalInternalTime;
      data.timing.ipcTime = ipcTime;
      return data;
    });
  }

  onOperationComplete(operation) {
    this.completedOperationCount++;
    this.operationsById.delete(operation.id);

    if (this.sick && this.operationsById.size === 0) {
      this.destroy();
    }
  }

  handleCancelled({ id }: { id: number }) {
    const operation = this.operationsById.get(id);
    if (operation) {
      // handleDataReceived() can be received before handleCancelled()
      operation.wasCancelled();
    }
  }

  handleExecStarted({ id }: { id: number }) {
    const operation = this.operationsById.get(id);
    if (!operation) throw new Error('Missing operation');
    operation.setInProgress();
  }

  handleSpawnError({ id, err }: { id: number, err: Error }) {
    const operation = this.operationsById.get(id);
    if (!operation) throw new Error('Missing operation');
    operation.error(err);
  }

  handleStdinError({ id, err }: { id: number, err: Error }) {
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
      const remainingOperationPromises = this.getRemainingOperations()
        .map(operation => operation.getPromise().catch(() => null));
      await Promise.all(remainingOperationPromises);
    }
    this.workerProcess.destroy();
  }
}

type RendererProcessOptions = {
  workerPath?: string;
  loadUrl: string;
  onCrashed: (...args: unknown[]) => void;
  onDestroyed: (force: boolean) => void;
  onSick: (data: { id: number; }) => void;
  onData: (data: { id: number; results: unknown }) => void;
  onCancelled: (data: { id: number; }) => void;
  onSpawnError: (data: { id: number; err: Error; }) => void;
  onStdinError: (data: { id: number; err: Error; }) => void;
  onExecStarted: (data: { id: number; }) => void;
}

export class RendererProcess {
  onCrashed: (...args: unknown[]) => void;
  onDestroyed: (w: Worker) => void;
  onSick: (data: { id: number; }) => void;
  onData: (data: { id: number; results: unknown }) => void;
  onCancelled: (data: { id: number; }) => void;
  onSpawnError: (data: { id: number; err: Error; }) => void;
  onStdinError: (data: { id: number; err: Error; }) => void;
  onExecStarted: (data: { id: number; }) => void;

  win: BrowserWindow;
  webContents: BrowserWindow['webContents'];

  pid?: number;

  destroyed: boolean = false;

  ready: boolean = false;
  readyPromise: Promise<void>;
  resolveReady!: (value: void | PromiseLike<void>) => void;

  emitter = new Emitter();
  subscriptions = new CompositeDisposable();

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
  }: RendererProcessOptions) {
    autobind(this, 'handleDestroy');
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
      webPreferences: { nodeIntegration: true, enableRemoteModule: true }
    });
    this.webContents = this.win.webContents;

    this.registerListeners();

    this.win.loadURL(loadUrl);
    this.win.webContents.on('crashed', this.handleDestroy);
    this.win.webContents.on('destroyed', this.handleDestroy);
    this.subscriptions.add(
      new Disposable(() => {
        if (!this.win.isDestroyed()) {
          this.win.webContents.removeListener('crashed', this.handleDestroy);
          this.win.webContents.removeListener('destroyed', this.handleDestroy);
          this.win.destroy();
        }
      }),
      this.emitter
    );

    this.readyPromise = new Promise<void>(resolve => {
      this.resolveReady = resolve;
    });
  }

  isReady() {
    return this.ready;
  }

  handleDestroy(...args: unknown[]) {
    this.destroy();
    this.onCrashed(...args);
  }

  registerListeners() {
    // @ts-ignore
    const handleMessages = (_event, { sourceWebContentsId, type, data }) => {
      if (sourceWebContentsId === this.win.webContents.id) {
        this.emitter.emit(type, data);
      }
    };

    ipc.on(Worker.channelName, handleMessages);
    // @ts-ignore
    this.emitter.on('renderer-ready', ({ pid }) => {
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

    this.subscriptions.add(
      new Disposable(() => {
        ipc.removeListener(Worker.channelName, handleMessages);
      })
    );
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

export class Operation<TData extends object = object, TTransformedData extends TData = TData> {
  static status = {
    PENDING: Symbol('pending'),
    INPROGRESS: Symbol('in-progress'),
    COMPLETE: Symbol('complete'),
    CANCELLING: Symbol('cancelling'),
    CANCELLED: Symbol('canceled'),
  }

  static id = 0;

  id: number;
  data: TData;
  resolve: (data: unknown) => void;
  reject: (error: Error) => void;

  emitter = new Emitter();
  status = Operation.status.PENDING;
  startTime?: number | null = null;
  endTime?: number | null = null;
  results: unknown | null = null;

  promise: Promise<void> | null = null;
  cancellationResolve = () => {};

  constructor(data, resolve, reject) {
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

  complete<TTransformedData = unknown>(
    results: TData,
    mutate: (d: TData) => TTransformedData = ((data) => data as unknown as TTransformedData)
  ) {
    this.endTime = performance.now();
    this.results = results;
    let transformedData = mutate(results) as unknown as TTransformedData;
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

  error(results) {
    this.endTime = performance.now();
    // @ts-ignore
    const err = new Error(results.message, results.fileName, results.lineNumber);
    err.stack = results.stack;
    this.reject(err);
  }

  execute(execFn) {
    this.startTime = performance.now();
    return execFn({ ...this.data, id: this.id });
  }

  cancel(execFn) {
    return new Promise(resolve => {
      this.status = Operation.status.CANCELLING;
      this.cancellationResolve = resolve;
      execFn({ id: this.id });
    });
  }
}

class NodeProcess {
  onCrashed: (...args: unknown[]) => void;
  onDestroyed: (force: boolean) => void;
  onSick: (data: { id: number; }) => void;
  onData: (data: { id: number; results: unknown }) => void;
  onCancelled: (data: { id: number; }) => void;
  onSpawnError: (data: { id: number; err: Error; }) => void;
  onStdinError: (data: { id: number; err: Error; }) => void;
  onExecStarted: (data: { id: number; }) => void;

  task: Task;

  ready: boolean = false;
  readyPromise: Promise<void>;
  resolveReady!: () => void;

  destroyed: boolean = false;
  subscriptions = new CompositeDisposable();

  constructor({
    workerPath,
    onDestroyed,
    onCrashed,
    onSick,
    onData,
    onCancelled,
    onSpawnError,
    onStdinError,
    onExecStarted
  }: RendererProcessOptions) {
    autobind(this, 'handleDestroy');
    this.onDestroyed = onDestroyed;
    this.onCrashed = onCrashed;
    this.onSick = onSick;
    this.onData = onData;
    this.onCancelled = onCancelled;
    this.onSpawnError = onSpawnError;
    this.onStdinError = onStdinError;
    this.onExecStarted = onExecStarted;

    if (!workerPath) throw new Error('NodeProcess: workerPath option required')
    this.task = new Task(workerPath);

    this.readyPromise = this.startTask();
  }

  startTask() {
    let promise = new Promise<void>((r) => {
      this.resolveReady = r;
      this.task.start();
    });
  }

  isReady() {
    return this.ready;
  }

  getReadyPromise() {
    return this.readyPromise;
  }

  executeOperation(operation: Operation) {
    return operation.execute(payload => {
      if (this.destroyed) return null;
      let bundle = JSON.stringify({ type: 'git:exec', data: payload })
      return this.task.send(bundle);
    });
  }

  cancelOperation(operation: Operation) {
    return operation.cancel(payload => {
      if (this.destroyed) return null;
      let bundle = JSON.stringify({ type: 'git:cancel', data: payload });
      return this.task.send(bundle);
    });
  }

  handleDestroy(args: unknown[]) {
    this.destroy();
    this.onCrashed(...args);
  }

  destroy() {
    this.destroyed = true;
    this.subscriptions.dispose();
  }

  registerListeners() {
    this.subscriptions.add(
      this.task.on('git:reply', this.onData),
      this.task.on('git:cancelled', this.onCancelled),
      this.task.on('git:spawn-error', this.onSpawnError),
      this.task.on('git:stdin-error', this.onStdinError),
      this.task.on('git:slow-spawns', this.onSick),
      this.task.on('git:ready', () => this.resolveReady())
    );
  }
}
