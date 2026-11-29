export type HistorySnapshot = {
    beforeSha: string | null;
    afterSha: string | null;
    filePath?: string;
};
export type HistorySnapshotWithFilePath = HistorySnapshot & {
    filePath: string;
};
export type WholeHistorySnapshotsByFilePath = Record<string, HistorySnapshot>;
export type PartialHistorySnapshotsByFilePath = Record<string, HistorySnapshot[]>;
export declare class PartialFileDiscardHistory {
    blobHistoryByFilePath: PartialHistorySnapshotsByFilePath;
    maxHistoryLength: number;
    constructor(maxHistoryLength?: number);
    getHistoryForPath(filePath: string): HistorySnapshot[];
    setHistoryForPath(filePath: string, history: HistorySnapshot[]): void;
    getHistory(): PartialHistorySnapshotsByFilePath;
    setHistory(history: PartialHistorySnapshotsByFilePath): void;
    popHistoryForPath(filePath: string): HistorySnapshot | undefined;
    addHistory(filePath: string, snapshots: HistorySnapshot): void;
    getLastSnapshotsForPath(filePath: string): HistorySnapshotWithFilePath | null;
    clearHistoryForPath(filePath: string): void;
}
export declare class WholeFileDiscardHistory {
    blobHistory: WholeHistorySnapshotsByFilePath[];
    maxHistoryLength: number;
    constructor(maxHistoryLength?: number);
    getHistory(): WholeHistorySnapshotsByFilePath[];
    setHistory(history: WholeHistorySnapshotsByFilePath[]): void;
    popHistory(): WholeHistorySnapshotsByFilePath | undefined;
    addHistory(snapshotsByPath: WholeHistorySnapshotsByFilePath): void;
    getLastSnapshots(): HistorySnapshotWithFilePath[];
    clearHistory(): void;
}
