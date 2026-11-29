import { type HistorySnapshotWithFilePath, PartialFileDiscardHistory, PartialHistorySnapshotsByFilePath, WholeFileDiscardHistory, WholeHistorySnapshotsByFilePath } from './discard-history-stores';
export type DiscardFilePathBundle = {
    filePath: string;
    commonBasePath: string | null;
    theirsPath: string | null;
    resultPath: string;
    theirsSha: string | null;
    commonBaseSha: string | null;
};
export type MergeResult = {
    filePath: string;
    commonBaseSha?: string;
    theirsSha?: string;
    currentSha?: string | null;
    conflict: boolean;
} & ({
    resultPath: null;
    deleted: true;
} | {
    resultPath: string;
    deleted?: false;
});
export type MergeResultWithTheirsAndCommonBaseShas = MergeResult & {
    commonBaseSha: string;
    theirs: string;
};
export type DiscardFilePathBundleWithMergeResult = DiscardFilePathBundle & MergeResult;
type TentativeWholeFileHistory = Record<string, Partial<WholeFileHistorySnapshot>>;
type WholeFileHistorySnapshot = {
    beforeSha: string | null;
    afterSha: string | null;
};
export type SerializedDiscardHistory = {
    partialFileHistory: PartialHistorySnapshotsByFilePath;
    wholeFileHistory: WholeHistorySnapshotsByFilePath[];
};
export default class DiscardHistory {
    createBlob: (opts: {
        filePath?: string;
        stdin?: string;
    }) => string | Promise<string | null>;
    expandBlobToFile: (blob: string, sha: string) => Promise<string>;
    mergeFile: (filePath: string, commonBasePath: string, theirsPath: string, resultPath: string) => Promise<MergeResult>;
    workdirPath: string;
    partialFileHistory: PartialFileDiscardHistory;
    wholeFileHistory: WholeFileDiscardHistory;
    constructor(createBlob: (opts: {
        filePath?: string;
        stdin?: string;
    }) => string | Promise<string | null>, expandBlobToFile: (blob: string, sha: string) => Promise<string>, mergeFile: (filePath: string, commonBasePath: string, theirsPath: string, resultPath: string) => Promise<MergeResult>, workdirPath: string, { maxHistoryLength }?: {
        maxHistoryLength?: number;
    });
    getLastSnapshots(partialDiscardFilePath: string): HistorySnapshotWithFilePath | null;
    getLastSnapshots(partialDiscardFilePath: null): HistorySnapshotWithFilePath[];
    getHistory(partialDiscardFilePath?: string | null): import("./discard-history-stores").HistorySnapshot[] | WholeHistorySnapshotsByFilePath[];
    hasHistory(partialDiscardFilePath?: string | null): boolean;
    popHistory(partialDiscardFilePath?: string | null): import("./discard-history-stores").HistorySnapshot | WholeHistorySnapshotsByFilePath | undefined;
    clearHistory(partialDiscardFilePath?: string | null): void;
    updateHistory(history: SerializedDiscardHistory): void;
    createHistoryBlob(): Promise<string | null>;
    storeBeforeAndAfterBlobs(filePaths: string[], isSafe: () => boolean | Promise<boolean>, destructiveAction: () => unknown, partialDiscardFilePath?: string | null): Promise<TentativeWholeFileHistory | {
        beforeSha: string | null;
        afterSha: string | null;
    } | null>;
    storeBlobsForPartialFileHistory(filePath: string, isSafe: () => boolean | Promise<boolean>, destructiveAction: () => unknown): Promise<{
        beforeSha: string | null;
        afterSha: string | null;
    } | null>;
    storeBlobsForWholeFileHistory(filePaths: string[], isSafe: () => boolean | Promise<boolean>, destructiveAction: () => unknown): Promise<TentativeWholeFileHistory | null>;
    restoreLastDiscardInTempFiles(isSafe: () => boolean, partialDiscardFilePath?: string | null): Promise<MergeResult[]>;
    expandBlobsToFilesInTempFolder(snapshots: HistorySnapshotWithFilePath[]): Promise<DiscardFilePathBundle[]>;
    mergeFiles(filePathBundles: DiscardFilePathBundle[]): Promise<MergeResult[]>;
}
export {};
