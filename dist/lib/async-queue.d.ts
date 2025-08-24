interface AbstractTask {
    getPromise(): Promise<unknown>;
    runsInParallel(): boolean;
    runsInSerial(): boolean;
    execute(): Promise<void>;
}
/**
 * A queue for managing a number of asynchronous tasks.
 *
 * Can be parallelized, but individual tasks are allowed to insist on running
 * serially instead.
 *
 * `AsyncQueue` will attempt to pull a new task from the queue and execute it
 * whenever (a) an existing task finishes, or (b) a new task is added to the
 * queue via {@link AsyncQueue#push}.
 */
declare class AsyncQueue {
    parallelism: number;
    tasksInProgress: number;
    nonParallelizableOperation: boolean;
    queue: AbstractTask[];
    disposed: boolean;
    constructor(options?: {
        parallelism?: number;
    });
    /**
     * Push a function onto the queue for eventual execution. The function must
     * return a proimse.
     */
    push<TTaskResult = unknown>(fn: () => Promise<TTaskResult>, { parallel }?: {
        parallel?: boolean;
    }): Promise<TTaskResult>;
    /**
     * Private: Consume items from the queue whenever there is capacity to run a
     * task.
     */
    private processQueue;
    private processTask;
    dispose(): void;
}
export default AsyncQueue;
