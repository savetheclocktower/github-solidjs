import { Disposable, Emitter } from 'event-kit';
import ActionPipelineManager from '../action-pipeline';
import { GitStrategy } from '../composite-git-strategy';
import { PromptCallback } from '../git-prompt-server';
import { AbstractAuthor } from './author';
import { AbstractBranch } from './branch';
import { AbstractRemote } from './remote';
import { CacheKey } from './repository-states/cache/keys';
import type RepositoryState from './repository-states/state';
import type { SimpleMergeConflictItem, StateConstructor } from './repository-states/state';
import type TrustedRepositoryStore from './trusted-repository-store';
declare const initialStateSym: unique symbol;
export type RepositoryConstructorOptions = {
    pipelineManager?: ActionPipelineManager;
    /**
     * Where the user's trust in repositories is recorded. Without one, a
     * repository whose config can run programs can't be trusted (and so never
     * loads).
     */
    trustStore?: TrustedRepositoryStore | null;
    [initialStateSym]?: StateConstructor;
};
type DidChangeStateEvent = {
    from: RepositoryState;
    to: RepositoryState;
};
export type SimpleFilePatch = {
    filePath: string;
    status: string;
};
declare class Repository {
    id: number;
    loadPromise: Promise<void>;
    git: GitStrategy;
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    state: RepositoryState;
    pipelineManager: ActionPipelineManager;
    trustStore: TrustedRepositoryStore | null;
    workingDirectoryPath: string | null;
    private _gitDirectoryPath?;
    constructor(workingDirectoryPath: string | null, gitStrategy?: GitStrategy | undefined | null, options?: RepositoryConstructorOptions);
    static absent(options?: RepositoryConstructorOptions): Repository;
    static loadingGuess(options?: RepositoryConstructorOptions): Repository;
    static absentGuess(options?: RepositoryConstructorOptions): Repository;
    transition(currentState: RepositoryState, StateConstructor: StateConstructor, ...payload: any[]): Promise<void>;
    transitionTo(StateConstructor: StateConstructor, ...payload: unknown[]): Promise<void>;
    getLoadPromise(): Promise<void>;
    /**
     * Use `callback` to request user input from all git strategies.
     */
    setPromptCallback(callback: PromptCallback): void;
    getPipeline(actionName: string): {
        actionKey: symbol;
        middleware: Array<{
            name: string;
            fn: (next: import("../action-pipeline").NextFn | null, ...args: unknown[]) => unknown;
        }>;
        run<T = unknown, P extends unknown[] = unknown[]>(fn: (...args: P) => T, repository: Repository, ...args: P): T;
        addMiddleware<T = unknown, P extends unknown[] = unknown[]>(name: string, fn: (next: import("../action-pipeline").NextFn<T, P>, ...args: P) => T): void;
    };
    executePipelineAction<T, P extends unknown[] = unknown[]>(actionName: string, fn: (repo: Repository, ...args: P) => T, ...args: P): T;
    onDidDestroy(callback: () => unknown): Disposable;
    onDidChangeState(callback: (event: DidChangeStateEvent) => unknown): Disposable;
    onDidUpdate(callback: () => unknown): Disposable;
    onDidGloballyInvalidate(callback: (spec: () => CacheKey[]) => unknown): Disposable;
    onPullError(callback: () => unknown): Disposable;
    didPullError(): void;
    pathHasMergeMarkers(relativePath: string): Promise<boolean>;
    getMergeMessage(): Promise<string | null>;
    getWorkingDirectoryPath(): string | null;
    setGitDirectoryPath(gitDirectoryPath: string): void;
    getGitDirectoryPath(): string | null;
    isInState(stateName: string): boolean;
    toString(): string;
    getCurrentBranch(): Promise<AbstractBranch>;
    getUnstagedChanges(): Promise<SimpleFilePatch[]>;
    getStagedChanges(): Promise<SimpleFilePatch[]>;
    getMergeConflicts(): Promise<SimpleMergeConflictItem[]>;
    isPartiallyStaged(fileName: string): Promise<boolean>;
    getRemoteForBranch(branchName: string): Promise<AbstractRemote>;
    saveDiscardHistory(): Promise<void>;
    getCommitter(options?: {}): Promise<AbstractAuthor>;
    getCurrentGitHubRemote(): Promise<AbstractRemote>;
    hasGitHubRemote(_host: string, owner: string, name: string): Promise<boolean>;
}
declare const DELEGATES: readonly ["isLoadingGuess", "isAbsentGuess", "isAbsent", "isLoading", "isEmpty", "isPresent", "isTooLarge", "isUnsafe", "isDestroyed", "isUndetermined", "showGitTabInit", "showGitTabInitInProgress", "showGitTabLoading", "showStatusBarTiles", "hasDirectory", "isPublishable", "init", "clone", "trustRepository", "getUnsafePath", "getUnsafeRisk", "destroy", "refresh", "observeFilesystemChange", "updateCommitMessageAfterFileSystemChange", "stageFiles", "unstageFiles", "stageFilesFromParentCommit", "stageFileModeChange", "stageFileSymlinkChange", "applyPatchToIndex", "applyPatchToWorkdir", "commit", "merge", "abortMerge", "checkoutSide", "mergeFile", "writeMergeConflictToIndex", "checkout", "checkoutPathsAtRevision", "undoLastCommit", "fetch", "pull", "push", "setConfig", "createBlob", "expandBlobToFile", "createDiscardHistoryBlob", "updateDiscardHistory", "storeBeforeAndAfterBlobs", "restoreLastDiscardInTempFiles", "popDiscardHistory", "clearDiscardHistory", "discardWorkDirChangesForPaths", "getStatusBundle", "getStatusesForChangedFiles", "getFilePatchForPath", "getDiffsForFilePath", "getStagedChangesPatch", "readFileFromIndex", "getLastCommit", "getCommit", "getRecentCommits", "isCommitPushed", "getAuthors", "getBranches", "getHeadDescription", "isMerging", "isRebasing", "getRemotes", "addRemote", "getAheadCount", "getBehindCount", "getConfig", "unsetConfig", "getBlobContents", "hasDiscardHistory", "getDiscardHistory", "getLastHistorySnapshots", "getOperationStates", "setCommitMessage", "getCommitMessage", "fetchCommitMessageTemplate", "getCache", "acceptInvalidation"];
type Delegate = (typeof DELEGATES)[number];
interface Repository extends Pick<RepositoryState, Delegate> {
}
export default Repository;
