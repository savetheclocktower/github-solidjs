import { Emitter } from 'event-kit';
import WorkdirContext, { WorkdirContextOptions } from './workdir-context';
export type DidChangeContextEvent = {
    added?: Set<string>;
    altered?: Set<string>;
    removed?: Set<string>;
};
export type PromptCallback = (query: string) => unknown;
export type DidChangeContextsEvent = {
    added?: Set<string>;
    removed?: Set<string>;
    altered?: Set<string>;
};
/**
 * Manage a `WorkdirContext` for each open directory.
 */
export default class WorkdirContextPool {
    options: WorkdirContextOptions;
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    contexts: Map<string, WorkdirContext>;
    /**
     * Options will be passed to each `WorkdirContext` as it is created.
     */
    constructor(options: WorkdirContextOptions);
    size(): number;
    /**
     * Access the context mapped to a known directory.
     */
    getContext(directory: string | null): WorkdirContext;
    /**
     * Return a `WorkdirContext` whose `Repository` has at least one remote
     * configured to push to the named GitHub repository.
     *
     * Returns a null context if zero or more than one contexts match.
     */
    getMatchingContext(host: string, owner: string, repo: string): Promise<WorkdirContext | null>;
    add(directory: string, options?: WorkdirContextOptions, silenceEmitter?: boolean): WorkdirContext;
    replace(directory: string, options?: WorkdirContextOptions, silenceEmitter?: boolean): void;
    remove(directory: string, silenceEmitter?: boolean): void;
    set(directories: Set<string>, options?: {}): void;
    getCurrentWorkDirs(): string[];
    withResidentContexts<TReturnValue>(callback: (workdir: string, context: WorkdirContext) => TReturnValue): TReturnValue[];
    onDidChangePoolContexts(callback: (event: DidChangeContextsEvent) => unknown): import("event-kit").Disposable;
    onDidStartObserver(callback: (context: WorkdirContext) => unknown): import("event-kit").Disposable;
    onDidChangeWorkdirOrHead(callback: (context: WorkdirContext) => unknown): import("event-kit").Disposable;
    onDidChangeRepositoryState(callback: (context: WorkdirContext) => unknown): import("event-kit").Disposable;
    onDidUpdateRepository(callback: (context: WorkdirContext) => unknown): import("event-kit").Disposable;
    onDidDestroyRepository(callback: (context: WorkdirContext) => unknown): import("event-kit").Disposable;
    clear(): void;
}
