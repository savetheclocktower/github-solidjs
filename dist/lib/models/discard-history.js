'use strict';

var index = require('../../index.js');
var path = require('path');
var fs = require('fs');
var os = require('os');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_models_discardHistoryStores = require('./discard-history-stores.js');
require('../../_commonjsHelpers.js');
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
require('./model-observer.js');
require('./patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('./author.js');
require('./patch/file.js');
require('./branch.js');
require('../../console.js');
require('./patch/patch.js');
require('./patch/hunk.js');
require('./patch/region.js');
require('./patch/multi-file-patch.js');
require('./operation-states.js');
require('./remote.js');
require('./endpoint.js');
require('./repository-states/cache/keys.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');

const optsArg = (opts) => {
    if (!opts) {
        opts = { mode: 0o777 };
    }
    else if (typeof opts === 'object') {
        opts = { mode: 0o777, ...opts };
    }
    else if (typeof opts === 'number') {
        opts = { mode: opts };
    }
    else if (typeof opts === 'string') {
        opts = { mode: parseInt(opts, 8) };
    }
    else {
        throw new TypeError('invalid options argument');
    }
    const resolved = opts;
    const optsFs = opts.fs || {};
    opts.mkdir = opts.mkdir || optsFs.mkdir || fs.mkdir;
    opts.mkdirAsync = opts.mkdirAsync
        ? opts.mkdirAsync
        : async (path, options) => {
            return new Promise((res, rej) => resolved.mkdir(path, options, (er, made) => er ? rej(er) : res(made)));
        };
    opts.stat = opts.stat || optsFs.stat || fs.stat;
    opts.statAsync = opts.statAsync
        ? opts.statAsync
        : async (path) => new Promise((res, rej) => resolved.stat(path, (err, stats) => (err ? rej(err) : res(stats))));
    opts.statSync = opts.statSync || optsFs.statSync || fs.statSync;
    opts.mkdirSync = opts.mkdirSync || optsFs.mkdirSync || fs.mkdirSync;
    return resolved;
};

const mkdirpManualSync = (path$1, options, made) => {
    const parent = path.dirname(path$1);
    const opts = { ...optsArg(options), recursive: false };
    if (parent === path$1) {
        try {
            return opts.mkdirSync(path$1, opts);
        }
        catch (er) {
            // swallowed by recursive implementation on posix systems
            // any other error is a failure
            const fer = er;
            if (fer && fer.code !== 'EISDIR') {
                throw er;
            }
            return;
        }
    }
    try {
        opts.mkdirSync(path$1, opts);
        return made || path$1;
    }
    catch (er) {
        const fer = er;
        if (fer && fer.code === 'ENOENT') {
            return mkdirpManualSync(path$1, opts, mkdirpManualSync(parent, opts, made));
        }
        if (fer && fer.code !== 'EEXIST' && fer && fer.code !== 'EROFS') {
            throw er;
        }
        try {
            if (!opts.statSync(path$1).isDirectory())
                throw er;
        }
        catch (_) {
            throw er;
        }
    }
};
const mkdirpManual = Object.assign(async (path$1, options, made) => {
    const opts = optsArg(options);
    opts.recursive = false;
    const parent = path.dirname(path$1);
    if (parent === path$1) {
        return opts.mkdirAsync(path$1, opts).catch(er => {
            // swallowed by recursive implementation on posix systems
            // any other error is a failure
            const fer = er;
            if (fer && fer.code !== 'EISDIR') {
                throw er;
            }
        });
    }
    return opts.mkdirAsync(path$1, opts).then(() => made || path$1, async (er) => {
        const fer = er;
        if (fer && fer.code === 'ENOENT') {
            return mkdirpManual(parent, opts).then((made) => mkdirpManual(path$1, opts, made));
        }
        if (fer && fer.code !== 'EEXIST' && fer.code !== 'EROFS') {
            throw er;
        }
        return opts.statAsync(path$1).then(st => {
            if (st.isDirectory()) {
                return made;
            }
            else {
                throw er;
            }
        }, () => {
            throw er;
        });
    });
}, { sync: mkdirpManualSync });

const findMade = async (opts, parent, path$1) => {
    // we never want the 'made' return value to be a root directory
    if (path$1 === parent) {
        return;
    }
    return opts.statAsync(parent).then(st => (st.isDirectory() ? path$1 : undefined), // will fail later
    // will fail later
    er => {
        const fer = er;
        return fer && fer.code === 'ENOENT'
            ? findMade(opts, path.dirname(parent), parent)
            : undefined;
    });
};
const findMadeSync = (opts, parent, path$1) => {
    if (path$1 === parent) {
        return undefined;
    }
    try {
        return opts.statSync(parent).isDirectory() ? path$1 : undefined;
    }
    catch (er) {
        const fer = er;
        return fer && fer.code === 'ENOENT'
            ? findMadeSync(opts, path.dirname(parent), parent)
            : undefined;
    }
};

const mkdirpNativeSync = (path$1, options) => {
    const opts = optsArg(options);
    opts.recursive = true;
    const parent = path.dirname(path$1);
    if (parent === path$1) {
        return opts.mkdirSync(path$1, opts);
    }
    const made = findMadeSync(opts, path$1);
    try {
        opts.mkdirSync(path$1, opts);
        return made;
    }
    catch (er) {
        const fer = er;
        if (fer && fer.code === 'ENOENT') {
            return mkdirpManualSync(path$1, opts);
        }
        else {
            throw er;
        }
    }
};
const mkdirpNative = Object.assign(async (path$1, options) => {
    const opts = { ...optsArg(options), recursive: true };
    const parent = path.dirname(path$1);
    if (parent === path$1) {
        return await opts.mkdirAsync(path$1, opts);
    }
    return findMade(opts, path$1).then((made) => opts
        .mkdirAsync(path$1, opts)
        .then(m => made || m)
        .catch(er => {
        const fer = er;
        if (fer && fer.code === 'ENOENT') {
            return mkdirpManual(path$1, opts);
        }
        else {
            throw er;
        }
    }));
}, { sync: mkdirpNativeSync });

const platform = process.env.__TESTING_MKDIRP_PLATFORM__ || process.platform;
const pathArg = (path$1) => {
    if (/\0/.test(path$1)) {
        // simulate same failure that node raises
        throw Object.assign(new TypeError('path must be a string without null bytes'), {
            path: path$1,
            code: 'ERR_INVALID_ARG_VALUE',
        });
    }
    path$1 = path.resolve(path$1);
    if (platform === 'win32') {
        const badWinChars = /[*|"<>?:]/;
        const { root } = path.parse(path$1);
        if (badWinChars.test(path$1.substring(root.length))) {
            throw Object.assign(new Error('Illegal characters in path.'), {
                path: path$1,
                code: 'EINVAL',
            });
        }
    }
    return path$1;
};

const version = process.env.__TESTING_MKDIRP_NODE_VERSION__ || process.version;
const versArr = version.replace(/^v/, '').split('.');
const hasNative = +versArr[0] > 10 || (+versArr[0] === 10 && +versArr[1] >= 12);
const useNativeSync = !hasNative
    ? () => false
    : (opts) => optsArg(opts).mkdirSync === fs.mkdirSync;
const useNative = Object.assign(!hasNative
    ? () => false
    : (opts) => optsArg(opts).mkdir === fs.mkdir, {
    sync: useNativeSync,
});

/* c8 ignore stop */
const mkdirpSync = (path, opts) => {
    path = pathArg(path);
    const resolved = optsArg(opts);
    return useNativeSync(resolved)
        ? mkdirpNativeSync(path, resolved)
        : mkdirpManualSync(path, resolved);
};
const mkdirp = Object.assign(async (path, opts) => {
    path = pathArg(path);
    const resolved = optsArg(opts);
    return useNative(resolved)
        ? mkdirpNative(path, resolved)
        : mkdirpManual(path, resolved);
}, {
    mkdirpSync,
    mkdirpNative,
    mkdirpNativeSync,
    mkdirpManual,
    mkdirpManualSync,
    sync: mkdirpSync,
    native: mkdirpNative,
    nativeSync: mkdirpNativeSync,
    manual: mkdirpManual,
    manualSync: mkdirpManualSync,
    useNative,
    useNativeSync,
});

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
