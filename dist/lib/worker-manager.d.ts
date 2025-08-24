import { Task } from 'atom';
import { IGitResult } from 'dugite';
import { CompositeDisposable, Disposable, Emitter } from 'event-kit';
import { MarkerTiming } from './views/git-timings-view';
declare const BrowserWindow: any;
type BrowserWindow = ReturnType<typeof atom.getCurrentWindow> & {
    loadURL(url: string): void;
    webContents: any;
    isDestroyed(): boolean;
    destroy(): void;
};
type ResultWithTimingData<TRawResult> = TRawResult & {
    timing: MarkerTiming;
};
type ResultWithEnhancedTimingData<TRawResult> = TRawResult & {
    timing: EnhancedMarkerTiming;
};
type WorkerResult = ResultWithTimingData<IGitResult>;
type GitWorker = Worker<object, WorkerResult>;
export default class WorkerManager {
    static instance: WorkerManager | null;
    static getInstance(): WorkerManager;
    static reset(force?: boolean): void;
    destroyed: boolean;
    workers: Set<GitWorker>;
    activeWorker: GitWorker | null;
    constructor();
    isReady(): boolean;
    request(data: object): {
        cancel: () => Promise<void>;
        promise: Promise<WorkerResult>;
    };
    createNewWorker({ operationCountLimit }?: {
        operationCountLimit?: number | undefined;
    }): void;
    onDestroyed(destroyedWorker: GitWorker): void;
    onCrashed(crashedWorker: GitWorker): void;
    onSick(sickWorker: GitWorker): void;
    calculateNewOperationCountLimit(lastWorker: GitWorker): number;
    getActiveWorker(): GitWorker | null;
    getReadyPromise(): void;
    destroy(force?: boolean): void;
}
type WorkerOptions<TData extends object = object, TRawResult extends unknown = unknown> = {
    operationCountLimit: number;
    onSick: (sickWorker: Worker<TData, TRawResult>) => void;
    onCrashed: (crashedWorker: Worker<TData, TRawResult>) => void;
    onDestroyed: (destroyedWorker: Worker<TData, TRawResult>) => void;
};
type EnhancedMarkerTiming = MarkerTiming & {
    ipcTime: number;
};
export declare class WorkerError extends Error {
    lineNumber?: number;
    fileName?: string;
    name: string;
    static is(error: any): error is WorkerError;
    constructor(message: string, fileName?: string, lineNumber?: number);
}
type WorkerOperation<TData extends object, TRawResult> = Operation<TData, ResultWithEnhancedTimingData<TRawResult>, ResultWithTimingData<TRawResult>>;
export declare class Worker<
/** The type of the parameters. */
TData extends object = object, 
/** The type of the eventual resolved data. */
TRawResult extends unknown = unknown> {
    static channelName: string;
    operationsById: Map<number, WorkerOperation<TData, TRawResult>>;
    completedOperationCount: number;
    sick: boolean;
    operationCountLimit: number;
    onSick: (w: Worker<TData, TRawResult>) => void;
    onCrashed: (w: Worker<TData, TRawResult>) => void;
    onDestroyed: (w: Worker<TData, TRawResult>) => void;
    workerProcess: RendererProcess<TData, ResultWithEnhancedTimingData<TRawResult>, ResultWithTimingData<TRawResult>> | NodeProcess<TData, ResultWithEnhancedTimingData<TRawResult>, ResultWithTimingData<TRawResult>>;
    constructor({ operationCountLimit, onSick, onCrashed, onDestroyed }: WorkerOptions<TData, TRawResult>);
    isReady(): boolean;
    getLoadUrl(operationCountLimit: number): string;
    getWebContentsId(): any;
    executeOperation(operation: WorkerOperation<TData, TRawResult>): void;
    cancelOperation(operation: WorkerOperation<TData, TRawResult>): Promise<void>;
    handleDataReceived({ id, result }: {
        id: number;
        result: TRawResult;
    }): void;
    onOperationComplete(operation: WorkerOperation<TData, TRawResult>): void;
    handleCancelled({ id }: {
        id: number;
    }): void;
    handleExecStarted({ id }: {
        id: number;
    }): void;
    handleSpawnError({ id, err }: {
        id: number;
        err: Error;
    }): void;
    handleStdinError({ id, err }: {
        id: number;
        err: Error;
    }): void;
    handleSick(): void;
    handleCrashed(): void;
    getOperationCountLimit(): number;
    getCompletedOperationCount(): number;
    getRemainingOperations(): WorkerOperation<TData, TRawResult>[];
    getPid(): number | undefined;
    getReadyPromise(): Promise<void>;
    destroy(force?: boolean): Promise<void>;
}
type RendererProcessOptions<TData extends object = object, TResult extends unknown = unknown, TRawResult = TResult> = {
    workerPath?: string;
    loadUrl: string;
    onCrashed: (...args: unknown[]) => void;
    onDestroyed: (w: Worker) => void;
    onSick: (data: {
        id: number;
    }) => void;
    onData: (data: {
        id: number;
        result: TRawResult;
    }) => void;
    onCancelled: (data: {
        id: number;
    }) => void;
    onSpawnError: (data: {
        id: number;
        err: Error;
    }) => void;
    onStdinError: (data: {
        id: number;
        err: Error;
    }) => void;
    onExecStarted: (data: {
        id: number;
    }) => void;
};
export declare class RendererProcess<TData extends object = object, TResult extends unknown = unknown, TRawResult = TResult> {
    onCrashed: (...args: unknown[]) => void;
    onDestroyed: (w: Worker) => void;
    onSick: (data: {
        id: number;
    }) => void;
    onData: (data: {
        id: number;
        result: TRawResult;
    }) => void;
    onCancelled: (data: {
        id: number;
    }) => void;
    onSpawnError: (data: {
        id: number;
        err: Error;
    }) => void;
    onStdinError: (data: {
        id: number;
        err: Error;
    }) => void;
    onExecStarted: (data: {
        id: number;
    }) => void;
    win: BrowserWindow;
    webContents: BrowserWindow['webContents'];
    pid?: number;
    destroyed: boolean;
    ready: boolean;
    readyPromise: Promise<void>;
    resolveReady: (value: void | PromiseLike<void>) => void;
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    subscriptions: CompositeDisposable;
    constructor({ loadUrl, onDestroyed, onCrashed, onSick, onData, onCancelled, onSpawnError, onStdinError, onExecStarted }: RendererProcessOptions<TData, TResult, TRawResult>);
    isReady(): boolean;
    handleDestroy(...args: unknown[]): void;
    registerListeners(): void;
    executeOperation(operation: Operation<TData, TResult, TRawResult>): void;
    cancelOperation(operation: Operation<TData, TResult, TRawResult>): Promise<void>;
    getPid(): number | undefined;
    getReadyPromise(): Promise<void>;
    destroy(): void;
}
export declare class Operation<
/** The type of the parameters. */
TData extends object = object, 
/** The type of the eventual resolved data. */
TResult extends unknown = unknown, 
/**
 * The type that is provided to the {@link Operation#complete} method, if
 * that type differs from `TResult`.
 */
TRawResult = TResult> {
    static status: {
        PENDING: symbol;
        INPROGRESS: symbol;
        COMPLETE: symbol;
        CANCELLING: symbol;
        CANCELLED: symbol;
    };
    static id: number;
    id: number;
    data: TData;
    resolve: (data: TResult) => void;
    reject: (error: Error) => void;
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    status: symbol;
    startTime?: number | null;
    endTime?: number | null;
    result: unknown | null;
    promise: Promise<TResult> | null;
    cancellationResolve: () => void;
    constructor(data: TData, resolve: (data: TResult) => void, reject: (error: Error) => void);
    onComplete(cb: (op: Operation) => unknown): Disposable;
    setPromise(promise: Promise<TResult>): void;
    getPromise(): Promise<TResult>;
    setInProgress(): void;
    getExecutionTime(): number;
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
    wasCancelled(): void;
    error(rawError: {
        message?: string;
        fileName?: string;
        lineNumber?: string | number;
        stack?: string;
    }): void;
    /**
     * Start the operation.
     *
     * Accepts a function that will pass data to the asynchronous task and
     * trigger the background processing.
     *
     * When the operation finishes, the manager will call {@link complete}
     * with the preliminary data of type `TRawResult`.
     */
    execute(execFn: (data: TData) => unknown): void;
    /**
     * Cancel the operation.
     *
     * Accepts a function that will signal the cancellation to the worker.
     *
     * Returns a promise that resolves when this operation's state changes to
     * {@link Operation.status.CANCELLED}.
     */
    cancel(execFn: (data: {
        id: number;
    }) => void | Promise<void>): Promise<void>;
}
declare class NodeProcess<
/** The type of the parameters. */
TData extends object = object, 
/** The type of the eventual resolved data. */
TResult extends unknown = unknown, 
/**
 * The type that is provided to the {@link Operation#complete} method, if
 * that type differs from `TResult`.
 */
TRawResult = TResult> {
    onCrashed: (...args: unknown[]) => void;
    onDestroyed: (w: Worker) => void;
    onSick: (data: {
        id: number;
    }) => void;
    onData: (data: {
        id: number;
        result: TRawResult;
    }) => void;
    onCancelled: (data: {
        id: number;
    }) => void;
    onSpawnError: (data: {
        id: number;
        err: Error;
    }) => void;
    onStdinError: (data: {
        id: number;
        err: Error;
    }) => void;
    onExecStarted: (data: {
        id: number;
    }) => void;
    task: Task;
    pid?: number;
    ready: boolean;
    readyPromise: Promise<void>;
    resolveReady: () => void;
    destroyed: boolean;
    subscriptions: CompositeDisposable;
    constructor({ workerPath, onDestroyed, onCrashed, onSick, onData, onCancelled, onSpawnError, onStdinError, onExecStarted }: RendererProcessOptions<TData, TResult, TRawResult>);
    startTask(): Promise<void>;
    isReady(): boolean;
    getReadyPromise(): Promise<void>;
    getPid(): number | undefined;
    executeOperation(operation: Operation<TData, TResult, TRawResult>): void;
    cancelOperation(operation: Operation<TData, TResult, TRawResult>): Promise<void>;
    handleDestroy(args: unknown[]): void;
    destroy(): void;
    registerListeners(): void;
}
export {};
