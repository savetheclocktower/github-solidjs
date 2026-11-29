export type HistorySnapshot = {
  beforeSha: string | null;
  afterSha: string | null;
  filePath?: string;
};

export type HistorySnapshotWithFilePath = HistorySnapshot & {
  filePath: string;
};

export type WholeHistorySnapshotsByFilePath = Record<string, HistorySnapshot>;

export type PartialHistorySnapshotsByFilePath = Record<
  string,
  HistorySnapshot[]
>;

export class PartialFileDiscardHistory {
  blobHistoryByFilePath: PartialHistorySnapshotsByFilePath = {};
  maxHistoryLength: number;

  constructor(maxHistoryLength?: number) {
    this.maxHistoryLength = maxHistoryLength || 60;
  }

  getHistoryForPath(filePath: string) {
    const history = this.blobHistoryByFilePath[filePath];
    if (history) {
      return history;
    } else {
      this.setHistoryForPath(filePath, []);
      return this.blobHistoryByFilePath[filePath];
    }
  }

  setHistoryForPath(filePath: string, history: HistorySnapshot[]) {
    this.blobHistoryByFilePath[filePath] = history;
  }

  getHistory() {
    return this.blobHistoryByFilePath;
  }

  setHistory(history: PartialHistorySnapshotsByFilePath) {
    this.blobHistoryByFilePath = history;
  }

  popHistoryForPath(filePath: string) {
    return this.getHistoryForPath(filePath).pop();
  }

  addHistory(filePath: string, snapshots: HistorySnapshot) {
    const history = this.getHistoryForPath(filePath);
    history.push(snapshots);
    if (history.length >= this.maxHistoryLength) {
      this.setHistoryForPath(
        filePath,
        history.slice(Math.ceil(this.maxHistoryLength / 2))
      );
    }
  }

  getLastSnapshotsForPath(
    filePath: string
  ): HistorySnapshotWithFilePath | null {
    const history = this.getHistoryForPath(filePath);
    const snapshots = history[history.length - 1];
    if (!snapshots) return null;

    return { filePath, ...snapshots };
  }

  clearHistoryForPath(filePath: string) {
    this.setHistoryForPath(filePath, []);
  }
}

export class WholeFileDiscardHistory {
  blobHistory: WholeHistorySnapshotsByFilePath[] = [];
  maxHistoryLength: number;

  constructor(maxHistoryLength?: number) {
    this.maxHistoryLength = maxHistoryLength || 60;
  }

  getHistory() {
    return this.blobHistory;
  }

  setHistory(history: WholeHistorySnapshotsByFilePath[]) {
    this.blobHistory = history;
  }

  popHistory() {
    return this.getHistory().pop();
  }

  addHistory(snapshotsByPath: WholeHistorySnapshotsByFilePath) {
    const history = this.getHistory();
    history.push(snapshotsByPath);
    if (history.length >= this.maxHistoryLength) {
      this.setHistory(history.slice(Math.ceil(this.maxHistoryLength / 2)));
    }
  }

  getLastSnapshots(): HistorySnapshotWithFilePath[] {
    const history = this.getHistory();
    const snapshotsByPath = history[history.length - 1] || {};
    return Object.keys(snapshotsByPath).map((p) => {
      return { filePath: p, ...snapshotsByPath[p] };
    });
  }

  clearHistory() {
    this.setHistory([]);
  }
}
