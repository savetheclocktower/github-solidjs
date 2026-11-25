/* global emit */
import { Task } from 'atom';
import { IGitResult } from 'dugite';
// @ts-ignore
import { ipcRenderer as ipc, remote } from 'electron';
import { CompositeDisposable, Disposable, Emitter } from 'event-kit';
import * as path from 'path';
import querystring from 'querystring';

import { autobind, getPackageRoot } from './helpers';
import { PACKAGE_NAME } from './package-config';
import { MarkerTiming } from './views/git-timings-view';

const { BrowserWindow, getCurrentWebContents } = remote;

type BrowserWindow = ReturnType<typeof atom.getCurrentWindow> & {
  loadURL(url: string): void;
  webContents: any;
  isDestroyed(): boolean;
  destroy(): void;
};

type ResultWithTimingData<TRawResult> = TRawResult & { timing: MarkerTiming };
type ResultWithEnhancedTimingData<TRawResult> = TRawResult & {
  timing: EnhancedMarkerTiming;
};

type WorkerResult = ResultWithTimingData<IGitResult>;
type EnhancedWorkerResult = ResultWithEnhancedTimingData<IGitResult>;

type GitWorker = Worker<object, WorkerResult>;

export default class WorkerManager {
  // Singleton.
  static instance: WorkerManager | null = null;

  static getInstance() {
    this.instance ??= new WorkerManager();
    return this.instance;
  }

  static reset(force: boolean = false) {
    this.instance?.destroy(force);
    this.instance = null;
  }

  destroyed: boolean = false;
  workers = new Set<GitWorker>();
  activeWorker: GitWorker | null = null;

  constructor() {
    autobind(this, 'onDestroyed', 'onCrashed', 'onSick');
    this.createNewWorker();
  }

  isReady() {
    return this.activeWorker?.isReady() ?? false;
  }

  request(data: object) {
    if (this.destroyed || this.activeWorker === null) {
      throw new Error('Worker is destroyed');
    }

    let operation: Operation<object, WorkerResult, EnhancedWorkerResult>;
    const requestPromise = new Promise<WorkerResult>((resolve, reject) => {
      operation = new Operation<object, WorkerResult, EnhancedWorkerResult>(
        data,
        resolve,
        reject
      );
      // @ts-ignore TODO
      this.activeWorker?.executeOperation(operation);
    });
    operation!.setPromise(requestPromise);

    return {
      // @ts-ignore TODO
      cancel: () => this.activeWorker!.cancelOperation(operation),
      promise: requestPromise
    };
  }

  createNewWorker({ operationCountLimit = 10 } = {}) {
    if (this.destroyed) return;

    // @ts-ignore TODO
    this.activeWorker = new Worker<object, WorkerResult, EnhancedWorkerResult>({
      operationCountLimit,
      onDestroyed: this.onDestroyed,
      onCrashed: this.onCrashed,
      onSick: this.onSick
    });
    this.workers.add(this.activeWorker);
  }

  onDestroyed(destroyedWorker: GitWorker) {
    this.workers.delete(destroyedWorker);
  }

  onCrashed(crashedWorker: GitWorker) {
    let activeWorker = this.activeWorker;
    if (!activeWorker) throw new Error('Missing worker');
    if (crashedWorker === this.getActiveWorker()) {
      this.createNewWorker({
        operationCountLimit: crashedWorker.getOperationCountLimit()
      });
    }
    crashedWorker
      .getRemainingOperations()
      .forEach((operation) => activeWorker.executeOperation(operation));
  }

  onSick(sickWorker: GitWorker) {
    if (!atom.inSpecMode()) {
      console.warn(`Sick worker detected.
        operationCountLimit: ${sickWorker.getOperationCountLimit()},
        completed operation count: ${sickWorker.getCompletedOperationCount()}`);
    }
    const operationCountLimit =
      this.calculateNewOperationCountLimit(sickWorker);
    return this.createNewWorker({ operationCountLimit });
  }

  calculateNewOperationCountLimit(lastWorker: GitWorker) {
    let operationCountLimit = 10;
    if (
      lastWorker.getOperationCountLimit() >=
      lastWorker.getCompletedOperationCount()
    ) {
      operationCountLimit = Math.min(
        lastWorker.getOperationCountLimit() * 2,
        100
      );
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

type WorkerOptions<TData extends object = object, TRawResult = unknown> = {
  operationCountLimit: number;
  onSick: (sickWorker: Worker<TData, TRawResult>) => void;
  onCrashed: (crashedWorker: Worker<TData, TRawResult>) => void;
  onDestroyed: (destroyedWorker: Worker<TData, TRawResult>) => void;
};

type EnhancedMarkerTiming = MarkerTiming & {
  ipcTime: number;
};

type MarkerTimingOperation = Operation<
  { timing: MarkerTiming },
  { timing: EnhancedMarkerTiming }
>;

export class WorkerError extends Error {
  lineNumber?: number;
  fileName?: string;
  name = 'WorkerError';

  static is(error: any): error is WorkerError {
    return error instanceof WorkerError;
  }

  constructor(message: string, fileName?: string, lineNumber?: number) {
    super(message);
    this.fileName = fileName;
    this.lineNumber = lineNumber;
  }
}

type WorkerOperation<TData extends object, TRawResult> = Operation<
  TData,
  ResultWithEnhancedTimingData<TRawResult>,
  ResultWithTimingData<TRawResult>
>;

export class Worker<
  /** The type of the parameters. */
  TData extends object = object,
  /** The type of the eventual resolved data. */
  TRawResult = unknown
> {
  // Named after the package for consistency. (A shared name would be harmless:
  // requests go to this worker's own window, and replies are filtered by
  // `sourceWebContentsId` in `registerListeners`.)
  static channelName = `${PACKAGE_NAME}:ipc`;

  operationsById = new Map<number, WorkerOperation<TData, TRawResult>>();
  completedOperationCount = 0;
  sick = false;

  operationCountLimit: number;
  onSick: (w: Worker<TData, TRawResult>) => void;
  onCrashed: (w: Worker<TData, TRawResult>) => void;
  onDestroyed: (w: Worker<TData, TRawResult>) => void;

  workerProcess:
    | RendererProcess<
        TData,
        ResultWithEnhancedTimingData<TRawResult>,
        ResultWithTimingData<TRawResult>
      >
    | NodeProcess<
        TData,
        ResultWithEnhancedTimingData<TRawResult>,
        ResultWithTimingData<TRawResult>
      >;

  // rendererProcess?: RendererProcess;
  // nodeProcess?: NodeProcess;

  constructor({
    operationCountLimit,
    onSick,
    onCrashed,
    onDestroyed
  }: WorkerOptions<TData, TRawResult>) {
    autobind(
      this,
      'handleDataReceived',
      'onOperationComplete',
      'handleCancelled',
      'handleExecStarted',
      'handleSpawnError',
      'handleStdinError',
      'handleSick',
      'handleCrashed'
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
      onDestroyed: () => this.destroy
    });
  }

  isReady() {
    return this.workerProcess?.isReady() ?? false;
  }

  getLoadUrl(operationCountLimit: number) {
    let htmlPath = path.join(getPackageRoot(), 'lib', 'renderer.html');
    let rendererJsPath = path.join(getPackageRoot(), 'worker', 'worker.js');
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

  executeOperation(operation: WorkerOperation<TData, TRawResult>) {
    this.operationsById.set(operation.id, operation);
    // @ts-ignore TODO
    operation.onComplete(this.onOperationComplete);
    return this.workerProcess.executeOperation(operation);
  }

  cancelOperation(operation: WorkerOperation<TData, TRawResult>) {
    return this.workerProcess.cancelOperation(operation);
  }

  // TODO: Fix type
  handleDataReceived({ id }: { id: number; result: TRawResult }) {
    const operation = this.operationsById.get(id);
    if (!operation) throw new Error('Unrecognized operation');
    // @ts-ignore I give up
    operation.complete(results, (rawData) => {
      let data = rawData as { timing: MarkerTiming };
      const { timing } = data;
      const totalInternalTime = timing.execTime + timing.spawnTime;
      const ipcTime = operation.getExecutionTime() - totalInternalTime;
      let enhancedTiming = data.timing as EnhancedMarkerTiming;
      enhancedTiming.ipcTime = ipcTime;
      return { timing: enhancedTiming };
    });
  }

  onOperationComplete(operation: WorkerOperation<TData, TRawResult>) {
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

  handleSpawnError({ id, err }: { id: number; err: Error }) {
    const operation = this.operationsById.get(id);
    if (!operation) throw new Error('Missing operation');
    operation.error(err);
  }

  handleStdinError({ id, err }: { id: number; err: Error }) {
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
      const remainingOperationPromises = this.getRemainingOperations().map(
        (operation) => operation.getPromise().catch(() => null)
      );
      await Promise.all(remainingOperationPromises);
    }
    this.workerProcess.destroy();
  }
}

type RendererProcessOptions<
  TData extends object = object,
  TResult = unknown,
  TRawResult = TResult
> = {
  workerPath?: string;
  loadUrl: string;
  onCrashed: (...args: unknown[]) => void;
  onDestroyed: (w: Worker) => void;
  onSick: (data: { id: number }) => void;
  onData: (data: { id: number; result: TRawResult }) => void;
  onCancelled: (data: { id: number }) => void;
  onSpawnError: (data: { id: number; err: Error }) => void;
  onStdinError: (data: { id: number; err: Error }) => void;
  onExecStarted: (data: { id: number }) => void;
};

export class RendererProcess<
  TData extends object = object,
  TResult = unknown,
  TRawResult = TResult
> {
  onCrashed: (...args: unknown[]) => void;
  onDestroyed: (w: Worker) => void;
  onSick: (data: { id: number }) => void;
  onData: (data: { id: number; result: TRawResult }) => void;
  onCancelled: (data: { id: number }) => void;
  onSpawnError: (data: { id: number; err: Error }) => void;
  onStdinError: (data: { id: number; err: Error }) => void;
  onExecStarted: (data: { id: number }) => void;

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
  }: RendererProcessOptions<TData, TResult, TRawResult>) {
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

    this.readyPromise = new Promise<void>((resolve) => {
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

  executeOperation(operation: Operation<TData, TResult, TRawResult>) {
    return operation.execute((payload: unknown) => {
      if (this.destroyed) return null;
      return this.webContents.send(Worker.channelName, {
        type: 'git-exec',
        data: payload
      });
    });
  }

  cancelOperation(operation: Operation<TData, TResult, TRawResult>) {
    return operation.cancel((payload: unknown) => {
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

export class Operation<
  /** The type of the parameters. */
  TData extends object = object,
  /** The type of the eventual resolved data. */
  TResult = unknown,
  /**
   * The type that is provided to the {@link Operation#complete} method, if
   * that type differs from `TResult`.
   */
  TRawResult = TResult
> {
  static status = {
    PENDING: Symbol('pending'),
    INPROGRESS: Symbol('in-progress'),
    COMPLETE: Symbol('complete'),
    CANCELLING: Symbol('cancelling'),
    CANCELLED: Symbol('canceled')
  };

  static id = 0;

  id: number;
  data: TData;
  resolve: (data: TResult) => void;
  reject: (error: Error) => void;

  emitter = new Emitter();
  status = Operation.status.PENDING;
  startTime?: number | null = null;
  endTime?: number | null = null;
  result: unknown | null = null;

  promise: Promise<TResult> | null = null;
  cancellationResolve = () => {};

  constructor(
    data: TData,
    resolve: (data: TResult) => void,
    reject: (error: Error) => void
  ) {
    this.id = Operation.id++;
    this.data = data;
    this.resolve = resolve;
    this.reject = reject;
  }

  onComplete(cb: (op: Operation) => unknown) {
    return this.emitter.on('complete', cb);
  }

  setPromise(promise: Promise<TResult>) {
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

  /**
   * Complete the operation with the given data.
   *
   * Accepts an optional `mutate` parameter for cases where the raw data needs
   * processing before finishing. This is why `TRawResult` and `TResult` can
   * possibly be different types.
   *
   * If omitted, though, `mutate` is simply an identity function. Hence
   * `mutate` is a mandatory parameter when `TRawResult` and `TResult` differ,
   * but optional when they are the same.
   */
  complete(result: TResult): void;
  complete(result: TRawResult, mutate: (d: TRawResult) => TResult): void;
  complete(result: TRawResult | TResult, mutate?: (d: TRawResult) => TResult) {
    this.endTime = performance.now();
    this.result = result;
    let transformedData: TResult;
    if (mutate) {
      transformedData = mutate(result as TRawResult);
      console.log(
        '[WorkerManager] Mutated data:',
        result,
        'into:',
        transformedData
      );
    } else {
      transformedData = result as TResult;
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

  error(rawError: {
    message?: string;
    fileName?: string;
    lineNumber?: string | number;
    stack?: string;
  }) {
    this.endTime = performance.now();
    let lineNumber =
      typeof rawError.lineNumber === 'string'
        ? Number(rawError.lineNumber)
        : rawError.lineNumber;
    const err = new WorkerError(
      rawError.message ?? 'Unknown error',
      rawError.fileName,
      lineNumber
    );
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
  execute(execFn: (data: TData) => unknown): void {
    this.startTime = performance.now();
    execFn({ ...this.data, id: this.id });
  }

  /**
   * Cancel the operation.
   *
   * Accepts a function that will signal the cancellation to the worker.
   *
   * Returns a promise that resolves when this operation's state changes to
   * {@link Operation.status.CANCELLED}.
   */
  cancel(execFn: (data: { id: number }) => void | Promise<void>) {
    return new Promise<void>((resolve) => {
      this.status = Operation.status.CANCELLING;
      this.cancellationResolve = resolve;
      execFn({ id: this.id });
    });
  }
}

class NodeProcess<
  /** The type of the parameters. */
  TData extends object = object,
  /** The type of the eventual resolved data. */
  TResult = unknown,
  /**
   * The type that is provided to the {@link Operation#complete} method, if
   * that type differs from `TResult`.
   */
  TRawResult = TResult
> {
  onCrashed: (...args: unknown[]) => void;
  onDestroyed: (w: Worker) => void;
  onSick: (data: { id: number }) => void;
  onData: (data: { id: number; result: TRawResult }) => void;
  onCancelled: (data: { id: number }) => void;
  onSpawnError: (data: { id: number; err: Error }) => void;
  onStdinError: (data: { id: number; err: Error }) => void;
  onExecStarted: (data: { id: number }) => void;

  task: Task;

  pid?: number;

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
  }: RendererProcessOptions<TData, TResult, TRawResult>) {
    autobind(this, 'handleDestroy');
    this.onDestroyed = onDestroyed;
    this.onCrashed = onCrashed;
    this.onSick = onSick;
    this.onData = onData;
    this.onCancelled = onCancelled;
    this.onSpawnError = onSpawnError;
    this.onStdinError = onStdinError;
    this.onExecStarted = onExecStarted;

    if (!workerPath) throw new Error('NodeProcess: workerPath option required');
    this.task = new Task(workerPath);

    this.readyPromise = this.startTask();
  }

  async startTask() {
    let promise = new Promise<void>((r) => {
      this.resolveReady = r;
      this.task.start();
    });
    return promise;
  }

  isReady() {
    return this.ready;
  }

  getReadyPromise() {
    return this.readyPromise;
  }

  getPid() {
    return this.pid;
  }

  executeOperation(operation: Operation<TData, TResult, TRawResult>) {
    // TODO: Figure out types.
    return operation.execute((payload: object) => {
      if (this.destroyed) return {};
      let bundle = JSON.stringify({ type: 'git:exec', data: payload });
      this.task.send(bundle);
      return {};
    });
  }

  cancelOperation(operation: Operation<TData, TResult, TRawResult>) {
    // TODO: Figure out types.
    return operation.cancel((payload: { id: number }) => {
      if (this.destroyed) return;
      let bundle = JSON.stringify({ type: 'git:cancel', data: payload });
      this.task.send(bundle);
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
