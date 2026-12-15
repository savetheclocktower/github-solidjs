import { Diff } from 'what-the-diff';
import type { ObjectFormat } from '../../object-format';
import { AbstractAuthor } from '../author';
import BranchSet from '../branch-set';
import { AbstractCommit } from '../commit';
import { MergeResult } from '../discard-history';
import { HistorySnapshotWithFilePath } from '../discard-history-stores';
import OperationStates from '../operation-states';
import { BuildFilePatchOptions } from '../patch/builder';
import MultiFilePatch from '../patch/multi-file-patch';
import PatchBuffer from '../patch/patch-buffer';
import Remote, { AbstractRemote } from '../remote';
import RemoteSet from '../remote-set';
import Repository from '../repository';
import { AbstractCacheKey, CacheKey } from './cache/keys';
export interface GitGetFilePatchForPathOptions<TPayload = unknown> {
    staged?: boolean;
    patchBuffer?: PatchBuffer | null;
    builder?: BuildFilePatchOptions;
    before?: () => TPayload;
    after?: (patch: MultiFilePatch, payload: TPayload) => unknown;
}
export interface GitMethodOptions {
    init: {
        /** Omit to let git choose, as a bare `git init` would. */
        objectFormat?: ObjectFormat;
    };
    commit: {
        verbatim?: boolean;
        coAuthors?: AbstractAuthor[];
        amend?: boolean;
        allowEmpty?: boolean;
    };
    checkout: {
        createNew?: boolean;
        startPoint?: string;
        track?: boolean;
    };
    fetch: {
        remoteName?: string;
    };
    pull: {
        remoteName?: string;
        refSpec?: string;
        ffOnly?: boolean;
    };
    push: {
        refSpec?: string;
        ffOnly?: boolean;
        setUpstream?: boolean;
        force?: boolean;
        remote?: AbstractRemote;
    };
    setConfig: {
        replaceAll?: boolean;
        global?: boolean;
        add?: boolean;
    };
    getFilePatchForPath: GitGetFilePatchForPathOptions;
    getStagedChangesPatch: {
        builder?: Partial<BuildFilePatchOptions>;
        patchBuffer?: PatchBuffer;
        before?: () => unknown;
        after?: (patch: MultiFilePatch, payload: unknown) => void;
    };
    getRecentCommits: {
        max?: number;
        ref?: string;
        includeUnborn?: boolean;
        includePatch?: boolean;
    };
    getAuthors: {
        max?: number;
        ref?: string;
    };
    getConfig: {
        local?: boolean;
    };
    directGetConfig: {
        local?: boolean;
    };
    setCommitMessage: {
        suppressUpdate?: boolean;
    };
    doClone: {
        noLocal?: boolean;
        bare?: boolean;
        recursive?: boolean;
        sourceRemoteName?: string;
        signal?: AbortSignal;
    };
    acceptInvalidation: {
        globally?: boolean;
    };
}
export declare abstract class AbstractState {
    abstract fetchCommitMessageTemplate(): Promise<string>;
    abstract init(): Promise<void>;
    abstract clone(remoteUrl?: string, remoteName?: string, signal?: AbortSignal): Promise<void>;
    abstract destroy(): Promise<void>;
    abstract stageFiles(paths: string[]): Promise<string>;
    abstract unstageFiles(paths: string[]): Promise<string>;
    abstract stageFilesFromParentCommit(paths: string[]): Promise<string>;
    abstract getCache(): Cache | null;
}
export type StatusCode = 'A' | 'M' | 'D' | 'U' | 'T' | 'R' | 'C';
export type StatusName = 'added' | 'modified' | 'deleted' | 'unmerged' | 'typechange' | 'renamed' | 'created';
export declare function statusNameForStatusCode(code: StatusCode): StatusName;
export declare function isStatusCode(item: any): item is StatusCode;
export type RawStatusEntry = {
    filePath: string;
    origFilePath?: string;
    stagedStatus: StatusCode;
    unstagedStatus: StatusCode;
};
type RawStatusEntryWithOrigFilePath = RawStatusEntry & {
    origFilePath: string;
};
export type RawStatusParseResult = {
    branch?: {
        aheadBehind: {
            ahead: number | null;
            behind: number | null;
        };
    };
    changedEntries?: RawStatusEntry[];
    untrackedEntries?: RawStatusEntry[];
    renamedEntries?: RawStatusEntryWithOrigFilePath[];
    unmergedEntries?: RawStatusEntry[];
    ignoredEntries?: RawStatusEntry[];
};
type MergeConflictStatus = {
    file: string;
    ours: StatusName;
    theirs: StatusName;
};
export type SimpleMergeConflictItem = {
    filePath: string;
    status: MergeConflictStatus;
};
export type StatusBundle = RawStatusParseResult & {
    unstagedFiles: Record<string, string>;
    stagedFiles: Record<string, string>;
    mergeConflictFiles: Record<string, MergeConflictStatus>;
    branch?: {
        oid?: string | null;
        head?: string | null;
        upstream?: string | null;
        aheadBehind: {
            ahead: number | null;
            behind: number | null;
        };
    };
};
export type Statuses = Pick<StatusBundle, 'stagedFiles' | 'unstagedFiles' | 'mergeConflictFiles'>;
/** What to tell the user about a repository that isn't trusted yet. */
export interface UnsafeRisk {
    /** Completes the sentence "The repository at <path> …". */
    summary: string;
    /** The body of the dialog that asks the user to trust it. */
    detail: string;
}
export interface StateConstructor {
    name: string;
    new (repository: Repository, ...rest: any[]): State;
}
/**
 * Base class for Repository states. Implements default "null" behavior.
 */
export default class State implements AbstractState {
    repository: Repository;
    constructor(repository: Repository);
    static register(Subclass: StateConstructor): void;
    start(): Promise<void>;
    isLoadingGuess(): boolean;
    isAbsentGuess(): boolean;
    isAbsent(): boolean;
    isLoading(): boolean;
    isEmpty(): boolean;
    isPresent(): boolean;
    isTooLarge(): boolean;
    /**
     * Whether the package won't run Git in the repository until the user trusts
     * it; see `Untrusted`.
     */
    isUnsafe(): boolean;
    isDestroyed(): boolean;
    isUndetermined(): boolean;
    showGitTabInit(): boolean;
    showGitTabInitInProgress(): boolean;
    showGitTabLoading(): boolean;
    showStatusBarTiles(): boolean;
    hasDirectory(): boolean;
    isPublishable(): boolean;
    init(_options?: GitMethodOptions['init']): Promise<void>;
    clone(_remoteUrl?: string, _remoteName?: string, _signal?: AbortSignal): Promise<void>;
    /** Records the user's trust in an `Untrusted` repository, then reloads it. */
    trustRepository(): Promise<void>;
    /** The path of an `Untrusted` repository; otherwise `null`. */
    getUnsafePath(): string | null;
    /** Why an `Untrusted` repository isn't trusted; otherwise `null`. */
    getUnsafeRisk(): UnsafeRisk | null;
    destroy(): Promise<void>;
    refresh(): void;
    observeFilesystemChange(_events: unknown[]): void;
    updateCommitMessageAfterFileSystemChange(_events: unknown[]): void;
    stageFiles(_paths: string[]): Promise<string>;
    unstageFiles(_paths: string[]): Promise<string>;
    stageFilesFromParentCommit(_paths: string[]): Promise<string>;
    stageFileModeChange(_fileName: string, _newMode: string): Promise<any>;
    stageFileSymlinkChange(_relPath: string): Promise<unknown>;
    applyPatchToIndex(_patch: MultiFilePatch): Promise<unknown>;
    applyPatchToWorkdir(_patch: MultiFilePatch): Promise<unknown>;
    commit(_message: string, _options?: GitMethodOptions['commit']): Promise<any>;
    merge(_branchName: string): Promise<unknown>;
    abortMerge(): Promise<unknown>;
    checkoutSide(_side: string, _paths: string[]): Promise<unknown>;
    mergeFile(_oursPath: string, _commonBasePath: string, _theirsPath: string, _resultPath: string): Promise<unknown>;
    writeMergeConflictToIndex(_filePath: string, _commonBaseSha: string | null | undefined, _oursSha: string | null | undefined, _theirsSha: string | null | undefined): Promise<unknown>;
    checkout(_revision: string, _options?: {}): Promise<unknown>;
    checkoutPathsAtRevision(_paths: string[], _revision?: string): Promise<unknown>;
    undoLastCommit(): Promise<unknown>;
    fetch(_branchName: string, _options?: {
        remoteName?: string;
    }): Promise<unknown>;
    pull(_branchName: string, _options?: GitMethodOptions['pull']): Promise<unknown>;
    push(_branchName: string, _options?: GitMethodOptions['push']): Promise<unknown>;
    setConfig(optionName: string, value: string, options?: GitMethodOptions['setConfig']): Promise<any>;
    unsetConfig(_option: string): Promise<unknown>;
    createBlob(_options?: {
        filePath?: string;
        stdin?: string;
    }): any;
    expandBlobToFile(_absFilePath: string, _sha: string): Promise<unknown>;
    createDiscardHistoryBlob(): Promise<any>;
    updateDiscardHistory(): Promise<unknown>;
    storeBeforeAndAfterBlobs(_filePaths: string[], _isSafe: () => boolean | Promise<boolean>, _destructiveAction: () => unknown, _partialDiscardFilePath?: string | null): Promise<unknown>;
    restoreLastDiscardInTempFiles(_isSafe: () => boolean, _partialDiscardFilePath?: string | null): Promise<MergeResult[]>;
    popDiscardHistory(_partialDiscardFilePath?: string | null): Promise<unknown>;
    clearDiscardHistory(_partialDiscardFilePath?: string | null): Promise<unknown>;
    discardWorkDirChangesForPaths(_paths: string[]): Promise<unknown>;
    getStatusBundle(): Promise<StatusBundle>;
    getStatusesForChangedFiles(): Promise<Statuses>;
    getFilePatchForPath(_filePath: string, _options?: GitMethodOptions['getFilePatchForPath']): Promise<MultiFilePatch>;
    getDiffsForFilePath(_filePath: string, _options?: unknown): Promise<Diff[]>;
    getStagedChangesPatch(_options?: GitMethodOptions['getStagedChangesPatch']): Promise<MultiFilePatch>;
    readFileFromIndex(filePath: string): Promise<string>;
    getLastCommit(): Promise<AbstractCommit>;
    getCommit(_sha: string): Promise<AbstractCommit>;
    getRecentCommits(_options?: GitMethodOptions['getRecentCommits']): Promise<AbstractCommit[]>;
    isCommitPushed(_sha: string): Promise<boolean>;
    getAuthors(_options?: GitMethodOptions['getAuthors']): Promise<AbstractAuthor[]>;
    getBranches(): Promise<BranchSet>;
    getHeadDescription(): Promise<string>;
    isMerging(): Promise<boolean>;
    isRebasing(): Promise<boolean>;
    getRemotes(): Promise<RemoteSet>;
    addRemote(_name: string, _url: string): Promise<Remote>;
    getAheadCount(_branchName: string): Promise<number>;
    getBehindCount(_branchName: string): Promise<number>;
    getConfig(optionName: string, options?: GitMethodOptions['getConfig']): Promise<string | null>;
    getBlobContents(sha: string): any;
    hasDiscardHistory(_partialDiscardFilePath?: string | null): any;
    getDiscardHistory(_partialDiscardFilePath?: string | null): any;
    getLastHistorySnapshots(_partialDiscardFilePath: string): HistorySnapshotWithFilePath | null;
    getLastHistorySnapshots(_partialDiscardFilePath: null): HistorySnapshotWithFilePath[];
    getOperationStates(): OperationStates;
    setCommitMessage(_message: string, _options?: GitMethodOptions['setCommitMessage']): Promise<void>;
    getCommitMessage(): string;
    fetchCommitMessageTemplate(): Promise<any>;
    getCache(): any;
    acceptInvalidation(_spec: () => CacheKey[], _options?: {
        globally?: boolean;
    }): void;
    git(): import("../../composite-git-strategy").GitStrategy;
    workdir(): string;
    current(): State;
    executePipelineAction<T = unknown, P extends unknown[] = unknown[]>(actionName: string, fn: (...args: P) => T, ...args: P): T;
    getLoadPromise(): Promise<void>;
    getRemoteForBranch(branchName: string): Promise<AbstractRemote>;
    saveDiscardHistory(): Promise<void>;
    transitionTo(stateName: string, ...payload: unknown[]): Promise<void>;
    didDestroy(): void;
    didUpdate(): void;
    didGloballyInvalidate(spec: () => AbstractCacheKey[]): void;
    workdirlessGit(): import("../../composite-git-strategy").GitStrategy;
    directResolveDotGitDir(): any;
    directGetConfig(_key: string, _options?: GitMethodOptions['getConfig']): Promise<any>;
    directGetBlobContents(_historySha: string): Promise<any>;
    directInit(_workdir: string, _options?: GitMethodOptions['init']): Promise<void>;
    directClone(_remoteUrl: string, _options?: {
        noLocal?: boolean;
        bare?: boolean;
        recursive?: boolean;
        sourceRemoteName?: string;
    }): Promise<any>;
    resolveDotGitDir(): any;
    doInit(workdir: string, options?: GitMethodOptions['init']): Promise<void>;
    doClone(remoteUrl: string, options: GitMethodOptions['doClone']): Promise<any>;
    loadHistoryPayload(): Promise<any>;
    toString(): string;
}
export {};
