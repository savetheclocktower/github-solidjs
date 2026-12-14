import { FilesystemChangeEvent } from 'atom';
import { Emitter } from 'event-kit';
import Author from '../author';
import BranchSet from '../branch-set';
import Commit from '../commit';
import DiscardHistory, { SerializedDiscardHistory } from '../discard-history';
import { HistorySnapshotWithFilePath } from '../discard-history-stores';
import OperationStates from '../operation-states';
import MultiFilePatch from '../patch/multi-file-patch';
import Remote from '../remote';
import RemoteSet from '../remote-set';
import Repository from '../repository';
import { AbstractCacheKey, CacheKey } from './cache/keys';
import State, { GitGetFilePatchForPathOptions, GitMethodOptions, StatusBundle, StatusName } from './state';
/**
 * State used when the working directory contains a valid git repository and
 * can be interacted with. Performs actual git operations, caching the results,
 * and broadcasts `onDidUpdate` events when write actions are performed.
 */
export default class Present extends State {
    cache: Cache;
    discardHistory: DiscardHistory;
    operationStates: OperationStates;
    commitMessage: string;
    commitMessageTemplate: string | null;
    constructor(repository: Repository, history?: SerializedDiscardHistory);
    setCommitMessage(message: string, { suppressUpdate }?: {
        suppressUpdate?: boolean;
    }): Promise<void>;
    start(): Promise<void>;
    setCommitMessageTemplate(template: string): void;
    fetchInitialMessage(): Promise<void>;
    getCommitMessage(): string;
    fetchCommitMessageTemplate(): Promise<string>;
    getOperationStates(): OperationStates;
    isPresent(): boolean;
    destroy(): Promise<void>;
    showStatusBarTiles(): boolean;
    isPublishable(): boolean;
    acceptInvalidation(spec: () => AbstractCacheKey[], { globally }?: GitMethodOptions['acceptInvalidation']): void;
    invalidateCacheAfterFilesystemChange(events: any): void;
    isCommitMessageClean(): boolean;
    updateCommitMessageAfterFileSystemChange(events: FilesystemChangeEvent): Promise<void>;
    observeFilesystemChange(events: FilesystemChangeEvent): void;
    refresh(): void;
    init(options?: GitMethodOptions['init']): Promise<void>;
    clone(): Promise<void>;
    stageFiles(paths: string[]): Promise<string>;
    unstageFiles(paths: string[]): Promise<string>;
    stageFilesFromParentCommit(paths: string[]): Promise<string>;
    stageFileModeChange(filePath: string, fileMode: string): Promise<string>;
    stageFileSymlinkChange(filePath: string): Promise<string>;
    applyPatchToIndex(multiFilePatch: MultiFilePatch): Promise<string>;
    applyPatchToWorkdir(multiFilePatch: MultiFilePatch): Promise<string>;
    commit(message: string, options?: GitMethodOptions['commit']): Promise<void>;
    merge(branchName: string): Promise<string>;
    abortMerge(): Promise<void>;
    checkoutSide(side: string, paths: string[]): Promise<void> | Promise<string>;
    mergeFile(oursPath: string, commonBasePath: string, theirsPath: string, resultPath: string): Promise<import("../discard-history").MergeResult>;
    writeMergeConflictToIndex(filePath: string, commonBaseSha: string | null | undefined, oursSha: string | null | undefined, theirsSha: string | null | undefined): Promise<string>;
    checkout(revision: string, options?: GitMethodOptions['checkout']): Promise<string>;
    checkoutPathsAtRevision(paths: string[], revision?: string): Promise<string | null>;
    undoLastCommit(): Promise<void>;
    fetch(branchName: string, options?: GitMethodOptions['fetch']): Promise<string | null>;
    pull(branchName: string, options?: GitMethodOptions['pull']): Promise<string | null>;
    push(branchName: string, options?: GitMethodOptions['push']): Promise<string>;
    setConfig(setting: string, value: string, options?: GitMethodOptions['setConfig']): Promise<string>;
    unsetConfig(setting: string): Promise<string>;
    createBlob(options?: {
        filePath?: string;
        stdin?: string;
    }): Promise<string | null>;
    expandBlobToFile(absFilePath: string, sha: string): Promise<string>;
    createDiscardHistoryBlob(): Promise<string | null>;
    updateDiscardHistory(): Promise<void>;
    storeBeforeAndAfterBlobs(filePaths: string[], isSafe: () => boolean | Promise<boolean>, destructiveAction: () => unknown, partialDiscardFilePath?: string | null): Promise<{
        [x: string]: Partial<{
            beforeSha: string | null;
            afterSha: string | null;
        }>;
    } | {
        beforeSha: string | null;
        afterSha: string | null;
    } | null>;
    restoreLastDiscardInTempFiles(isSafe: () => boolean, partialDiscardFilePath?: string | null): Promise<import("../discard-history").MergeResult[]>;
    popDiscardHistory(partialDiscardFilePath?: string | null): Promise<void>;
    clearDiscardHistory(partialDiscardFilePath?: null): Promise<void>;
    discardWorkDirChangesForPaths(paths: string[]): Promise<void>;
    getStatusBundle(): Promise<StatusBundle>;
    formatChangedFiles({ changedEntries, untrackedEntries, renamedEntries, unmergedEntries }: StatusBundle): Promise<StatusBundle>;
    getStatusesForChangedFiles(): Promise<{
        stagedFiles: Record<string, string>;
        unstagedFiles: Record<string, string>;
        mergeConflictFiles: Record<string, {
            file: string;
            ours: StatusName;
            theirs: StatusName;
        }>;
    }>;
    getFilePatchForPath<TPayload extends unknown = unknown>(filePath: string, options?: GitGetFilePatchForPathOptions<TPayload>): Promise<MultiFilePatch>;
    getDiffsForFilePath(filePath: string, baseCommit: string): Promise<import("what-the-diff").Diff[]>;
    getStagedChangesPatch(options?: GitMethodOptions['getStagedChangesPatch']): Promise<MultiFilePatch>;
    readFileFromIndex(filePath: string): Promise<string>;
    getLastCommit(): Promise<Commit>;
    getCommit(sha: string): Promise<Commit>;
    getRecentCommits(options?: {
        max?: number;
        ref?: string;
        includeUnborn?: boolean;
        includePatch?: boolean;
    }): Promise<Commit[]>;
    isCommitPushed(sha: string): Promise<boolean>;
    getAuthors(options?: GitMethodOptions['getAuthors']): Promise<Author[]>;
    getBranches(): Promise<BranchSet>;
    getHeadDescription(): Promise<string>;
    isMerging(): Promise<boolean>;
    isRebasing(): Promise<boolean>;
    getRemotes(): Promise<RemoteSet>;
    addRemote(name: string, url: string): Promise<Remote>;
    getAheadCount(_branchName: string): Promise<number>;
    getBehindCount(_branchName: string): Promise<number>;
    getConfig(option: string, { local }?: GitMethodOptions['getConfig']): Promise<string | null>;
    directGetConfig(key: string, options?: GitMethodOptions['directGetConfig']): Promise<string | null>;
    getBlobContents(sha: string): Promise<string>;
    directGetBlobContents(sha: string): Promise<string>;
    hasDiscardHistory(partialDiscardFilePath?: string | null): boolean;
    getDiscardHistory(partialDiscardFilePath?: string | null): import("../discard-history-stores").HistorySnapshot[] | import("../discard-history-stores").WholeHistorySnapshotsByFilePath[];
    getLastHistorySnapshots(_partialDiscardFilePath: string): HistorySnapshotWithFilePath | null;
    getLastHistorySnapshots(_partialDiscardFilePath: null): HistorySnapshotWithFilePath[];
    getCache(): Cache;
    invalidate<TReturnType = unknown>(spec: () => AbstractCacheKey[], body: () => Promise<TReturnType>, options?: {}): Promise<TReturnType>;
}
export type CacheEntry<V> = {
    hits: number;
    promise: Promise<V>;
    createdAt: number;
};
export declare class Cache {
    storage: Map<string, CacheEntry<unknown>>;
    byGroup: Map<string, Set<CacheKey>>;
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    getOrSet<TReturnType>(key: CacheKey, operation: () => Promise<TReturnType>): Promise<TReturnType>;
    invalidate(keys: AbstractCacheKey[]): void;
    keysInGroup(group: string): never[] | Set<CacheKey>;
    removePrimary(primary: string): void;
    removeFromGroup(group: string, key: CacheKey): void;
    [Symbol.iterator](): MapIterator<[string, CacheEntry<unknown>]>;
    clear(): void;
    didUpdate(): void;
    onDidUpdate(callback: () => unknown): import("event-kit").Disposable;
    destroy(): void;
}
