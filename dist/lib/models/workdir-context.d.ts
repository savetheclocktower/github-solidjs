import { Workspace } from 'atom';
import { CompositeDisposable, Emitter } from 'event-kit';
import ActionPipelineManager from '../action-pipeline';
import { PromptCallback } from '../git-prompt-server';
import ResolutionProgress from './conflicts/resolution-progress';
import FileSystemChangeObserver from './file-system-change-observer';
import Repository from './repository';
import RepositoryState from './repository-states/state';
import type TrustedRepositoryStore from './trusted-repository-store';
import WorkspaceChangeObserver from './workspace-change-observer';
declare const createRepoSym: unique symbol;
export type WorkdirContextOptions = Partial<{
    window: Window;
    workspace: Workspace;
    pipelineManager: ActionPipelineManager;
    trustStore: TrustedRepositoryStore;
    promptCallback: PromptCallback;
    [createRepoSym]: () => Repository;
}>;
/**
 * Bundle of model objects associated with a git working directory.
 *
 * Provides synchronous access to each model in the form of a getter method
 * that returns the model or `null` if it has not yet been initialized, and
 * asynchronous access in the form of a promise generation method that will
 * resolve once the model is available. Initializes the platform-appropriate
 * change observer and proxies select filesystem change events.
 */
export default class WorkdirContext {
    directory: string | null;
    repository: Repository;
    destroyed: boolean;
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    subs: CompositeDisposable;
    observer: WorkspaceChangeObserver | FileSystemChangeObserver;
    resolutionProgress: ResolutionProgress;
    /**
     * Available options:
     *
     * * `window`: Browser window global, used on Linux by the
     *   `WorkspaceChangeObserver`.
     * * `workspace`: Atom's workspace singleton, used on Linux by the
     *   `WorkspaceChangeObserver`.
     * * `promptCallback`: Callback used to collect information interactively
     *   through Atom.
     */
    constructor(directory: string | null, options?: WorkdirContextOptions);
    static absent(options?: WorkdirContextOptions): AbsentWorkdirContext;
    static destroyAbsent(): void;
    static guess(options?: {
        projectPathCount?: number;
        initPathCount?: number;
    }, pipelineManager?: ActionPipelineManager): WorkdirContext;
    /**
     * Respond to changes in `Repository` state. Load resolution progress and
     * start the change observer when it becomes present. Stop the change
     * observer when it is destroyed. Re-broadcast the event to context
     * subscribers regardless.
     *
     * The `ResolutionProgress` will be loaded before the change event is
     * re-broadcast, but change observer modifications will not be complete.
     */
    repositoryChangedState(payload: {
        from: RepositoryState | null;
        to: RepositoryState | null;
    }): void;
    isPresent(): boolean;
    isDestroyed(): boolean;
    useWorkspaceChangeObserver(): boolean;
    onDidStartObserver(callback: () => unknown): import("event-kit").Disposable;
    onDidChangeWorkdirOrHead(callback: () => unknown): import("event-kit").Disposable;
    onDidChangeRepositoryState(callback: (event: {
        from: RepositoryState;
        to: RepositoryState;
    }) => unknown): import("event-kit").Disposable;
    onDidUpdateRepository(callback: (context: WorkdirContext) => unknown): import("event-kit").Disposable;
    onDidDestroyRepository(callback: () => unknown): import("event-kit").Disposable;
    /**
     * Return a `Promise` that will resolve the next time that a `Repository`
     * transitions to the requested state. Most useful for test cases; most
     * callers should prefer subscribing to `onDidChangeRepositoryState`.
     */
    getRepositoryStatePromise(stateName: string): Promise<void>;
    /**
     * Return a `Promise` that will resolve the next time that a `ChangeObserver`
     * successfully starts.
     *
     * Most useful for test cases.
     */
    getObserverStartedPromise(): Promise<void>;
    getWorkingDirectory(): string | null;
    getRepository(): Repository;
    getChangeObserver(): WorkspaceChangeObserver | FileSystemChangeObserver;
    getResolutionProgress(): ResolutionProgress;
    /**
     * Cleanly destroy any models that need to be cleaned, including stopping the
     * filesystem watcher.
     */
    destroy(): Promise<void>;
}
declare class AbsentWorkdirContext extends WorkdirContext {
    constructor(options?: WorkdirContextOptions);
    isPresent(): boolean;
}
export {};
