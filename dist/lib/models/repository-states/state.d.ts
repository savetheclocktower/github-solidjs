import { SimpleDiff } from '../../git-shell-out-strategy';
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
export declare abstract class AbstractState {
    abstract fetchCommitMessageTemplate(): Promise<string>;
    abstract init(): Promise<void>;
    abstract clone(remoteUrl?: string, remoteName?: string): Promise<void>;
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
    isDestroyed(): boolean;
    isUndetermined(): boolean;
    showGitTabInit(): boolean;
    showGitTabInitInProgress(): boolean;
    showGitTabLoading(): boolean;
    showStatusBarTiles(): boolean;
    hasDirectory(): boolean;
    isPublishable(): boolean;
    init(): Promise<void>;
    clone(_remoteUrl?: string, _remoteName?: string): Promise<void>;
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
    commit(_message: string, _options?: {
        verbatim?: boolean;
        coAuthors?: AbstractAuthor[];
        amend?: boolean;
        allowEmpty?: boolean;
    }): Promise<any>;
    merge(_branchName: string): Promise<unknown>;
    abortMerge(): Promise<unknown>;
    checkoutSide(_side: string, _paths: string[]): Promise<unknown>;
    mergeFile(_oursPath: string, _commonBasePath: string, _theirsPath: string, _resultPath: string): Promise<unknown>;
    writeMergeConflictToIndex(_filePath: string, _commonBaseSha: string, _oursSha: string, _theirsSha: string): Promise<unknown>;
    checkout(_revision: string, _options?: {}): Promise<unknown>;
    checkoutPathsAtRevision(_paths: string[], _revision?: string): Promise<unknown>;
    undoLastCommit(): Promise<unknown>;
    fetch(_branchName: string, _options?: {
        remoteName?: string;
    }): Promise<unknown>;
    pull(_branchName: string, _options?: {
        remoteName?: string;
        refSpec?: string;
        ffOnly?: boolean;
    }): Promise<unknown>;
    push(_branchName: string, _options?: {
        refSpec?: string;
        ffOnly?: boolean;
        setUpstream?: boolean;
        force?: boolean;
        remote?: AbstractRemote;
    }): Promise<unknown>;
    setConfig(optionName: string, value: string, options?: {
        replaceAll?: boolean;
        global?: boolean;
    }): Promise<any>;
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
    getFilePatchForPath(_filePath: string, _options?: unknown): Promise<MultiFilePatch>;
    getDiffsForFilePath(_filePath: string, _options?: unknown): Promise<SimpleDiff[]>;
    getStagedChangesPatch(_options?: {
        builder?: Partial<BuildFilePatchOptions>;
        patchBuffer?: PatchBuffer;
        before?: () => unknown;
        after?: (patch: MultiFilePatch, payload: unknown) => void;
    }): Promise<MultiFilePatch>;
    readFileFromIndex(filePath: string): Promise<string>;
    getLastCommit(): Promise<AbstractCommit>;
    getCommit(_sha: string): Promise<AbstractCommit>;
    getRecentCommits(_options?: {
        max?: number;
        ref?: string;
        includeUnborn?: boolean;
        includePatch?: boolean;
    }): Promise<AbstractCommit[]>;
    isCommitPushed(_sha: string): Promise<boolean>;
    getAuthors(_options?: {
        max?: number;
        ref?: string;
    }): Promise<AbstractAuthor[]>;
    getBranches(): Promise<BranchSet>;
    getHeadDescription(): Promise<string>;
    isMerging(): Promise<boolean>;
    isRebasing(): Promise<boolean>;
    getRemotes(): Promise<RemoteSet>;
    addRemote(_name: string, _url: string): Promise<Remote>;
    getAheadCount(_branchName: string): Promise<number>;
    getBehindCount(_branchName: string): Promise<number>;
    getConfig(optionName: string, options?: {
        local?: boolean;
    }): Promise<string | null>;
    getBlobContents(sha: string): any;
    hasDiscardHistory(_partialDiscardFilePath?: string | null): any;
    getDiscardHistory(_partialDiscardFilePath?: string | null): any;
    getLastHistorySnapshots(_partialDiscardFilePath: string): HistorySnapshotWithFilePath | null;
    getLastHistorySnapshots(_partialDiscardFilePath: null): HistorySnapshotWithFilePath[];
    getOperationStates(): OperationStates;
    setCommitMessage(_message: string, _options?: {
        suppressUpdate?: boolean;
    }): Promise<void>;
    getCommitMessage(): string;
    fetchCommitMessageTemplate(): Promise<any>;
    getCache(): any;
    acceptInvalidation(_spec: () => CacheKey[], _options?: {
        globally?: boolean;
    }): void;
    git(): import("../../git-shell-out-strategy").default;
    workdir(): string;
    current(): State | undefined;
    executePipelineAction<T extends unknown = unknown, P extends unknown[] = unknown[]>(actionName: string, fn: (...args: P) => T, ...args: P): T;
    getLoadPromise(): unknown;
    getRemoteForBranch(branchName: string): Promise<AbstractRemote>;
    saveDiscardHistory(): Promise<void>;
    transitionTo(stateName: string, ...payload: unknown[]): Promise<void>;
    didDestroy(): any;
    didUpdate(): any;
    didGloballyInvalidate(spec: () => AbstractCacheKey[]): any;
    workdirlessGit(): import("../../git-shell-out-strategy").default;
    directResolveDotGitDir(): any;
    directGetConfig(_key: string, _options?: {
        local?: boolean;
    }): Promise<any>;
    directGetBlobContents(_historySha: string): Promise<any>;
    directInit(_workdir: string): Promise<void>;
    directClone(_remoteUrl: string, _options?: {
        noLocal?: boolean;
        bare?: boolean;
        recursive?: boolean;
        sourceRemoteName?: string;
    }): Promise<any>;
    resolveDotGitDir(): any;
    doInit(workdir: string): Promise<void> | undefined;
    doClone(remoteUrl: string, options: {
        noLocal?: boolean;
        bare?: boolean;
        recursive?: boolean;
        sourceRemoteName?: string;
    }): Promise<any> | undefined;
    loadHistoryPayload(): Promise<any>;
    toString(): string;
}
export {};
