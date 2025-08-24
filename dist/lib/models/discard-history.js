'use strict';

var index = require('../../index.js');
var _commonjsHelpers = require('../../_commonjsHelpers.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var os = require('os');
var path = require('path');
var lib_models_discardHistoryStores = require('./discard-history-stores.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('electron');
require('../../event-kit.js');
require('querystring');
require('events');
require('../../solid.js');
require('../atom/pane-item.js');
require('../../web.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../views/loading-view.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('net');
require('./author.js');
require('./patch/file.js');
require('./branch.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('./patch/patch.js');
require('./patch/hunk.js');
require('./patch/region.js');
require('./patch/multi-file-patch.js');
require('./patch/patch-buffer.js');
require('./operation-states.js');
require('./remote.js');
require('./endpoint.js');
require('./repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./model-observer.js');

var mkdirpExports = lib_gitPromptServer.requireMkdirp();
var mkdirp = /*@__PURE__*/_commonjsHelpers.getDefaultExportFromCjs(mkdirpExports);

const emptyFilePath = path.join(os.tmpdir(), 'empty-file.txt');
const emptyFilePromise = index.fs.writeFile(emptyFilePath, '');
class DiscardHistory {
  constructor(createBlob, expandBlobToFile, mergeFile, workdirPath, {
    maxHistoryLength
  } = {}) {
    this.createBlob = createBlob;
    this.expandBlobToFile = expandBlobToFile;
    this.mergeFile = mergeFile;
    this.workdirPath = workdirPath;
    this.partialFileHistory = new lib_models_discardHistoryStores.PartialFileDiscardHistory(maxHistoryLength);
    this.wholeFileHistory = new lib_models_discardHistoryStores.WholeFileDiscardHistory(maxHistoryLength);
  }
  getLastSnapshots(partialDiscardFilePath = null) {
    if (partialDiscardFilePath) {
      return this.partialFileHistory.getLastSnapshotsForPath(partialDiscardFilePath);
    } else {
      return this.wholeFileHistory.getLastSnapshots();
    }
  }
  getHistory(partialDiscardFilePath = null) {
    if (partialDiscardFilePath) {
      return this.partialFileHistory.getHistoryForPath(partialDiscardFilePath);
    } else {
      return this.wholeFileHistory.getHistory();
    }
  }
  hasHistory(partialDiscardFilePath = null) {
    const history = this.getHistory(partialDiscardFilePath);
    return history.length > 0;
  }
  popHistory(partialDiscardFilePath = null) {
    if (partialDiscardFilePath) {
      return this.partialFileHistory.popHistoryForPath(partialDiscardFilePath);
    } else {
      return this.wholeFileHistory.popHistory();
    }
  }
  clearHistory(partialDiscardFilePath = null) {
    if (partialDiscardFilePath) {
      this.partialFileHistory.clearHistoryForPath(partialDiscardFilePath);
    } else {
      this.wholeFileHistory.clearHistory();
    }
  }
  updateHistory(history) {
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
  async storeBeforeAndAfterBlobs(filePaths, isSafe, destructiveAction, partialDiscardFilePath = null) {
    if (partialDiscardFilePath) {
      return await this.storeBlobsForPartialFileHistory(partialDiscardFilePath, isSafe, destructiveAction);
    } else {
      return await this.storeBlobsForWholeFileHistory(filePaths, isSafe, destructiveAction);
    }
  }
  async storeBlobsForPartialFileHistory(filePath, isSafe, destructiveAction) {
    const beforeSha = await this.createBlob({
      filePath
    });
    if (!beforeSha) return null;
    const isNotSafe = !(await isSafe());
    if (isNotSafe) return null;
    await destructiveAction();
    const afterSha = await this.createBlob({
      filePath
    });
    // TODO: Unclear what would happen at this point if `createBlob` returned
    // `null`. In practice, this was always possible, but never seemed to
    // happen, so I'm fine with just picking an arbitrary behavior to make
    // TypeScript happy.
    if (!afterSha) throw new Error('No afterSha');
    const snapshots = {
      beforeSha,
      afterSha
    };
    this.partialFileHistory.addHistory(filePath, snapshots);
    return snapshots;
  }
  async storeBlobsForWholeFileHistory(filePaths, isSafe, destructiveAction) {
    const snapshotsByPath = {};
    const beforePromises = filePaths.map(async filePath => {
      snapshotsByPath[filePath] = {
        beforeSha: await this.createBlob({
          filePath
        })
      };
    });
    await Promise.all(beforePromises);
    const isNotSafe = !(await isSafe());
    if (isNotSafe) {
      return null;
    }
    await destructiveAction();
    const afterPromises = filePaths.map(async filePath => {
      snapshotsByPath[filePath].afterSha = await this.createBlob({
        filePath
      });
    });
    await Promise.all(afterPromises);
    this.wholeFileHistory.addHistory(snapshotsByPath);
    return snapshotsByPath;
  }
  async restoreLastDiscardInTempFiles(isSafe, partialDiscardFilePath = null) {
    let lastDiscardSnapshots = [];
    if (partialDiscardFilePath) {
      let result = this.getLastSnapshots(partialDiscardFilePath);
      if (result) lastDiscardSnapshots = [result];
    } else {
      lastDiscardSnapshots = this.getLastSnapshots(null);
    }
    const tempFolderPaths = await this.expandBlobsToFilesInTempFolder(lastDiscardSnapshots);
    if (!isSafe()) return [];
    return await this.mergeFiles(tempFolderPaths);
  }
  async expandBlobsToFilesInTempFolder(snapshots) {
    const tempFolderPath = await lib_gitPromptServer.getTempDir({
      prefix: 'github-discard-history-'
    });
    const pathPromises = snapshots.map(async ({
      filePath,
      beforeSha,
      afterSha
    }) => {
      const dir = path.dirname(path.join(tempFolderPath, filePath));
      await mkdirp(dir);
      let theirsPath = null;
      let commonBasePath = null;
      if (beforeSha) {
        theirsPath = await this.expandBlobToFile(path.join(tempFolderPath, `${filePath}-before-discard`), beforeSha);
      }
      if (afterSha) {
        commonBasePath = await this.expandBlobToFile(path.join(tempFolderPath, `${filePath}-after-discard`), afterSha);
      }
      const resultPath = path.join(dir, `~${path.basename(filePath)}-merge-result`);
      return {
        filePath,
        commonBasePath,
        theirsPath,
        resultPath,
        theirsSha: beforeSha,
        commonBaseSha: afterSha
      };
    });
    return await Promise.all(pathPromises);
  }
  async mergeFiles(filePathBundles) {
    const mergeFilePromises = filePathBundles.map(async filePathInfo => {
      const {
        filePath,
        commonBasePath,
        theirsPath,
        resultPath,
        theirsSha,
        commonBaseSha
      } = filePathInfo;
      const currentSha = await this.createBlob({
        filePath
      });
      let mergeResult;
      if (theirsPath && commonBasePath) {
        mergeResult = await this.mergeFile(filePath, commonBasePath, theirsPath, resultPath);
      } else if (!theirsPath && commonBasePath) {
        // deleted file
        const oursSha = await this.createBlob({
          filePath
        });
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
          await index.fs.copy(path.join(this.workdirPath, filePath), resultPath);
          mergeResult = {
            filePath,
            resultPath,
            conflict: true
          };
        }
      } else if (theirsPath && !commonBasePath) {
        // added file
        const fileDoesExist = await lib_gitPromptServer.fileExists(path.join(this.workdirPath, filePath));
        if (!fileDoesExist) {
          await index.fs.copy(theirsPath, resultPath);
          mergeResult = {
            filePath,
            resultPath,
            conflict: false
          };
        } else {
          await emptyFilePromise;
          mergeResult = await this.mergeFile(filePath, emptyFilePath, theirsPath, resultPath);
        }
      } else {
        throw new Error('One of the following must be defined - theirsPath:' + `${theirsPath} or commonBasePath: ${commonBasePath}`);
      }
      return {
        ...mergeResult,
        theirsSha,
        commonBaseSha,
        currentSha
      };
    });
    return await Promise.all(mergeFilePromises);
  }
}

module.exports = DiscardHistory;
