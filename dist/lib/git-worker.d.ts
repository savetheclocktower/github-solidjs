import { IGitResult } from 'dugite';
/** How long a command spent in each stage, in milliseconds. */
export type GitWorkerTiming = {
    /** Spawning `git` (in the worker). */
    spawnTime: number;
    /** Running it (in the worker). */
    execTime: number;
    /** Getting the request to the worker and the result back. */
    ipcTime: number;
};
export type GitWorkerResult = IGitResult & {
    timing: GitWorkerTiming;
};
export type GitWorkerRequest = {
    args: string[];
    workingDir: string;
    /** Must be serializable; functions are dropped. */
    options: Record<string, unknown>;
};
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
export default class GitWorker {
    static instance: GitWorker | null;
    static getInstance(): GitWorker;
    /** Stops the worker, if one is running. Called on package deactivation. */
    static reset(): void;
    private child;
    private unavailable;
    private destroyed;
    private nextId;
    private pending;
    private recentCrashes;
    /** Whether requests should go to the worker at all. */
    isAvailable(): boolean;
    request({ args, workingDir, options }: GitWorkerRequest): {
        promise: Promise<GitWorkerResult>;
        cancel(): Promise<void>;
    };
    destroy(): void;
    private send;
    private ensureStarted;
    private handleExit;
    private handleMessage;
    /** Removes an operation from the pending set and returns it. */
    private settle;
    private rejectAll;
}
