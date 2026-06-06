import fs from 'fs-extra';
import { mkdirp } from 'mkdirp';
import os from 'os';
import path from 'path';

import { fileExists, getTempDir } from '../helpers';

import {
  type HistorySnapshotWithFilePath,
  PartialFileDiscardHistory,
  PartialHistorySnapshotsByFilePath,
  WholeFileDiscardHistory,
  WholeHistorySnapshotsByFilePath
} from './discard-history-stores';

const emptyFilePath = path.join(os.tmpdir(), 'empty-file.txt');
const emptyFilePromise = fs.writeFile(emptyFilePath, '');

export type DiscardFilePathBundle = {
  filePath: string;
  commonBasePath: string | null;
  theirsPath: string | null;
  resultPath: string;
  theirsSha: string;
  commonBaseSha: string;
};

// No `resultPath` when the file is deleted.
export type MergeResult = {
  filePath: string;
  commonBaseSha?: string;
  theirsSha?: string;
  currentSha?: string | null;
  conflict: boolean;
} & (
  | { resultPath: null; deleted: true }
  | { resultPath: string; deleted?: false }
);

export type MergeResultWithTheirsAndCommonBaseShas = MergeResult & {
  commonBaseSha: string;
  theirs: string;
};

export type DiscardFilePathBundleWithMergeResult = DiscardFilePathBundle &
  MergeResult;

type WholeFileHistory = Record<string, WholeFileHistorySnapshot>;
type TentativeWholeFileHistory = Record<
  string,
  Partial<WholeFileHistorySnapshot>
>;

type WholeFileHistorySnapshot = {
  beforeSha: string;
  afterSha: string;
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
  mergeFile: (
    filePath: string,
    commonBasePath: string,
    theirsPath: string,
    resultPath: string
  ) => Promise<MergeResult>;
  workdirPath: string;

  partialFileHistory: PartialFileDiscardHistory;
  wholeFileHistory: WholeFileDiscardHistory;

  constructor(
    createBlob: (opts: {
      filePath?: string;
      stdin?: string;
    }) => string | Promise<string | null>,
    expandBlobToFile: (blob: string, sha: string) => Promise<string>,
    mergeFile: (
      filePath: string,
      commonBasePath: string,
      theirsPath: string,
      resultPath: string
    ) => Promise<MergeResult>,
    workdirPath: string,
    { maxHistoryLength }: { maxHistoryLength?: number } = {}
  ) {
    this.createBlob = createBlob;
    this.expandBlobToFile = expandBlobToFile;
    this.mergeFile = mergeFile;
    this.workdirPath = workdirPath;
    this.partialFileHistory = new PartialFileDiscardHistory(maxHistoryLength);
    this.wholeFileHistory = new WholeFileDiscardHistory(maxHistoryLength);
  }

  getLastSnapshots(
    partialDiscardFilePath: string
  ): HistorySnapshotWithFilePath | null;
  getLastSnapshots(partialDiscardFilePath: null): HistorySnapshotWithFilePath[];
  getLastSnapshots(partialDiscardFilePath: string | null = null) {
    if (partialDiscardFilePath) {
      return this.partialFileHistory.getLastSnapshotsForPath(
        partialDiscardFilePath
      );
    } else {
      return this.wholeFileHistory.getLastSnapshots();
    }
  }

  getHistory(partialDiscardFilePath: string | null = null) {
    if (partialDiscardFilePath) {
      return this.partialFileHistory.getHistoryForPath(partialDiscardFilePath);
    } else {
      return this.wholeFileHistory.getHistory();
    }
  }

  hasHistory(partialDiscardFilePath: string | null = null) {
    const history = this.getHistory(partialDiscardFilePath);
    return history.length > 0;
  }

  popHistory(partialDiscardFilePath: string | null = null) {
    if (partialDiscardFilePath) {
      return this.partialFileHistory.popHistoryForPath(partialDiscardFilePath);
    } else {
      return this.wholeFileHistory.popHistory();
    }
  }

  clearHistory(partialDiscardFilePath: string | null = null) {
    if (partialDiscardFilePath) {
      this.partialFileHistory.clearHistoryForPath(partialDiscardFilePath);
    } else {
      this.wholeFileHistory.clearHistory();
    }
  }

  updateHistory(history: SerializedDiscardHistory) {
    this.partialFileHistory.setHistory(history.partialFileHistory || {});
    this.wholeFileHistory.setHistory(history.wholeFileHistory || []);
  }

  async createHistoryBlob() {
    const histories = {
      wholeFileHistory: this.wholeFileHistory.getHistory(),
      partialFileHistory: this.partialFileHistory.getHistory()
    };
    const historySha = await this.createBlob({
      stdin: JSON.stringify(histories)
    });
    return historySha;
  }

  async storeBeforeAndAfterBlobs(
    filePaths: string[],
    isSafe: () => boolean | Promise<boolean>,
    destructiveAction: () => unknown,
    partialDiscardFilePath: string | null = null
  ) {
    if (partialDiscardFilePath) {
      return await this.storeBlobsForPartialFileHistory(
        partialDiscardFilePath,
        isSafe,
        destructiveAction
      );
    } else {
      return await this.storeBlobsForWholeFileHistory(
        filePaths,
        isSafe,
        destructiveAction
      );
    }
  }

  async storeBlobsForPartialFileHistory(
    filePath: string,
    isSafe: () => boolean | Promise<boolean>,
    destructiveAction: () => unknown
  ) {
    const beforeSha = await this.createBlob({ filePath });
    if (!beforeSha) return null;
    const isNotSafe = !(await isSafe());
    if (isNotSafe) return null;
    await destructiveAction();
    const afterSha = await this.createBlob({ filePath });
    // TODO: Unclear what would happen at this point if `createBlob` returned
    // `null`. In practice, this was always possible, but never seemed to
    // happen, so I'm fine with just picking an arbitrary behavior to make
    // TypeScript happy.
    if (!afterSha) throw new Error('No afterSha');
    const snapshots = { beforeSha, afterSha };
    this.partialFileHistory.addHistory(filePath, snapshots);
    return snapshots;
  }

  async storeBlobsForWholeFileHistory(
    filePaths: string[],
    isSafe: () => boolean | Promise<boolean>,
    destructiveAction: () => unknown
  ) {
    const snapshotsByPath: TentativeWholeFileHistory = {};
    const beforePromises = filePaths.map(async (filePath) => {
      snapshotsByPath[filePath] = {
        beforeSha: (await this.createBlob({ filePath }))!
      };
    });
    await Promise.all(beforePromises);
    const isNotSafe = !(await isSafe());
    if (isNotSafe) {
      return null;
    }
    await destructiveAction();
    const afterPromises = filePaths.map(async (filePath) => {
      snapshotsByPath[filePath].afterSha = (await this.createBlob({
        filePath
      }))!;
    });
    await Promise.all(afterPromises);
    this.wholeFileHistory.addHistory(snapshotsByPath as WholeFileHistory);
    return snapshotsByPath;
  }

  async restoreLastDiscardInTempFiles(
    isSafe: () => boolean,
    partialDiscardFilePath: string | null = null
  ) {
    let lastDiscardSnapshots: HistorySnapshotWithFilePath[] = [];
    if (partialDiscardFilePath) {
      let result = this.getLastSnapshots(partialDiscardFilePath);
      if (result) lastDiscardSnapshots = [result];
    } else {
      lastDiscardSnapshots = this.getLastSnapshots(null);
    }
    const tempFolderPaths = await this.expandBlobsToFilesInTempFolder(
      lastDiscardSnapshots
    );
    if (!isSafe()) return [];
    return await this.mergeFiles(tempFolderPaths);
  }

  async expandBlobsToFilesInTempFolder(
    snapshots: HistorySnapshotWithFilePath[]
  ): Promise<DiscardFilePathBundle[]> {
    const tempFolderPath = await getTempDir({
      prefix: 'github-discard-history-'
    });
    const pathPromises = snapshots.map(
      async ({ filePath, beforeSha, afterSha }) => {
        const dir = path.dirname(path.join(tempFolderPath, filePath));
        await mkdirp(dir);
        let theirsPath: string | null = null;
        let commonBasePath: string | null = null;
        if (beforeSha) {
          theirsPath = await this.expandBlobToFile(
            path.join(tempFolderPath, `${filePath}-before-discard`),
            beforeSha
          );
        }
        if (afterSha) {
          commonBasePath = await this.expandBlobToFile(
            path.join(tempFolderPath, `${filePath}-after-discard`),
            afterSha
          );
        }

        const resultPath = path.join(
          dir,
          `~${path.basename(filePath)}-merge-result`
        );
        return {
          filePath,
          commonBasePath,
          theirsPath,
          resultPath,
          theirsSha: beforeSha,
          commonBaseSha: afterSha
        };
      }
    );
    return await Promise.all(pathPromises);
  }

  async mergeFiles(
    filePathBundles: DiscardFilePathBundle[]
  ): Promise<MergeResult[]> {
    const mergeFilePromises = filePathBundles.map(async (filePathInfo) => {
      const {
        filePath,
        commonBasePath,
        theirsPath,
        resultPath,
        theirsSha,
        commonBaseSha
      } = filePathInfo;
      const currentSha = await this.createBlob({ filePath });
      let mergeResult: Partial<MergeResult>;
      if (theirsPath && commonBasePath) {
        mergeResult = await this.mergeFile(
          filePath,
          commonBasePath,
          theirsPath,
          resultPath
        );
      } else if (!theirsPath && commonBasePath) {
        // deleted file
        const oursSha = await this.createBlob({ filePath });
        if (oursSha === commonBaseSha) {
          // no changes since discard, mark file to be deleted
          mergeResult = {
            filePath,
            resultPath: null,
            deleted: true,
            conflict: false
          };
        } else {
          // changes since discard result in conflict
          await fs.copy(path.join(this.workdirPath, filePath), resultPath);
          mergeResult = { filePath, resultPath, conflict: true };
        }
      } else if (theirsPath && !commonBasePath) {
        // added file
        const fileDoesExist = await fileExists(
          path.join(this.workdirPath, filePath)
        );
        if (!fileDoesExist) {
          await fs.copy(theirsPath, resultPath);
          mergeResult = { filePath, resultPath, conflict: false };
        } else {
          await emptyFilePromise;
          mergeResult = await this.mergeFile(
            filePath,
            emptyFilePath,
            theirsPath,
            resultPath
          );
        }
      } else {
        throw new Error(
          'One of the following must be defined - theirsPath:' +
            `${theirsPath} or commonBasePath: ${commonBasePath}`
        );
      }
      return {
        ...mergeResult,
        theirsSha,
        commonBaseSha,
        currentSha
      } as MergeResult;
    });
    return await Promise.all(mergeFilePromises);
  }
}
