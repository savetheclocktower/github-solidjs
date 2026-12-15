'use strict';

var index = require('../../index.js');
var path = require('path');
var lib_models_repositoryStates_state = require('../../composite-git-strategy.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
require('crypto');
require('../models/patch/file.js');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../../console.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../../web.js');
require('../../solid.js');
require('../atom/octicon.js');
require('../../index2.js');

function _interopNamespaceDefault(e) {
    var n = Object.create(null);
    if (e) {
        Object.keys(e).forEach(function (k) {
            if (k !== 'default') {
                var d = Object.getOwnPropertyDescriptor(e, k);
                Object.defineProperty(n, k, d.get ? d : {
                    enumerable: true,
                    get: function () { return e[k]; }
                });
            }
        });
    }
    n.default = e;
    return Object.freeze(n);
}

var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);

/**
 * Opening changed files, discarding changes, and undoing discards: the
 * actions `RootController` hands to the Git tab and diff views. They need
 * only the repository and a few Pulsar services, so they live outside the
 * component, where specs can call them directly.
 */
function createDiscardActions(deps) {
  const {
    workspace,
    notifications,
    confirm
  } = deps;
  const openFiles = (filePaths, repository = deps.repository()) => {
    const workdirPath = repository.getWorkingDirectoryPath();
    if (!workdirPath) throw new Error('No workdir');
    const promises = filePaths.map(filePath => {
      const absolutePath = path__namespace.join(workdirPath, filePath);
      return workspace.open(absolutePath, {
        pending: filePaths.length === 1
      });
    });
    return Promise.all(promises);
  };
  const getUnsavedFiles = (filePaths, workdirPath) => {
    const isModifiedByPath = new Map();
    workspace.getTextEditors().forEach(editor => {
      isModifiedByPath.set(editor.getPath(), editor.isModified());
    });
    return filePaths.filter(filePath => {
      const absFilePath = path__namespace.join(workdirPath, filePath);
      return isModifiedByPath.get(absFilePath);
    });
  };
  const ensureNoUnsavedFiles = (filePaths, message, workdirPath) => {
    if (!workdirPath) return true;
    const unsavedFiles = getUnsavedFiles(filePaths, workdirPath).map(filePath => `\`${filePath}\``).join('<br>');
    if (unsavedFiles.length) {
      notifications.addError(message, {
        description: `You have unsaved changes in:<br>${unsavedFiles}.`,
        dismissable: true
      });
      return false;
    } else {
      return true;
    }
  };
  const discardWorkDirChangesForPaths = async filePaths => {
    const repo = deps.repository();
    return await repo.storeBeforeAndAfterBlobs(filePaths, () => ensureNoUnsavedFiles(filePaths, 'Cannot discard changes in selected files.', repo.getWorkingDirectoryPath()), () => repo.discardWorkDirChangesForPaths(filePaths));
  };
  const discardLines = async (multiFilePatch, lines, repository = deps.repository()) => {
    // For now we only support discarding rows for `MultiFilePatch`es that
    // contain a single file patch.
    //
    // The only way to access this method from the UI is to be in a
    // `ChangedFileItem`, which has only a single file patch.
    if (multiFilePatch.getFilePatches().length !== 1) {
      return Promise.resolve(null);
    }
    const filePath = multiFilePatch.getFilePatches()[0].getPath();
    if (!filePath) {
      throw new Error('Invalid file path');
    }
    const destructiveAction = async () => {
      const discardFilePatch = multiFilePatch.getUnstagePatchForLines(lines);
      await repository.applyPatchToWorkdir(discardFilePatch);
    };
    return await repository.storeBeforeAndAfterBlobs([filePath], () => ensureNoUnsavedFiles([filePath], 'Cannot discard lines.', repository.getWorkingDirectoryPath()), destructiveAction, filePath);
  };
  const getFilePathsForLastDiscard = (partialDiscardFilePath = null) => {
    if (partialDiscardFilePath) {
      const lastSnapshot = deps.repository().getLastHistorySnapshots(partialDiscardFilePath);
      if (!lastSnapshot) return [];
      return [lastSnapshot.filePath];
    } else {
      const lastSnapshots = deps.repository().getLastHistorySnapshots(null);
      return lastSnapshots.map(snapshot => snapshot.filePath);
    }
  };
  const undoLastDiscard = async (partialDiscardFilePath = null, repository = deps.repository()) => {
    const filePaths = getFilePathsForLastDiscard(partialDiscardFilePath);
    try {
      const workdir = repository.getWorkingDirectoryPath();
      const results = await repository.restoreLastDiscardInTempFiles(() => ensureNoUnsavedFiles(filePaths, 'Cannot undo last discard.', workdir), partialDiscardFilePath);
      if (results.length === 0) return;
      await proceedOrPromptBasedOnResults(results, partialDiscardFilePath);
    } catch (e) {
      if (!lib_models_repositoryStates_state.GitError.is(e)) {
        console.error(e);
        return;
      }
      if (e.stdErr.match(/fatal: Not a valid object name/)) {
        cleanUpHistoryForFilePaths(filePaths, partialDiscardFilePath);
      } else {
        console.error(e);
      }
    }
  };
  const proceedOrPromptBasedOnResults = async (results, partialDiscardFilePath = null) => {
    const conflicts = results.filter(({
      conflict
    }) => conflict);
    if (conflicts.length === 0) {
      await proceedWithLastDiscardUndo(results, partialDiscardFilePath);
    } else {
      await promptAboutConflicts(results, conflicts, partialDiscardFilePath);
    }
  };
  const promptAboutConflicts = async (results, conflicts, partialDiscardFilePath = null) => {
    const conflictedFiles = conflicts.map(({
      filePath
    }) => `\t${filePath}`).join('\n');
    const choice = confirm({
      message: 'Undoing will result in conflicts...',
      detailedMessage: `for the following files:\n${conflictedFiles}\n` + 'Would you like to apply the changes with merge conflict markers, ' + 'or open the text with merge conflict markers in a new file?',
      buttons: ['Merge with conflict markers', 'Open in new file', 'Cancel']
    });
    // @ts-ignore Update @pulsar-edit/types
    if (choice === 0) {
      await proceedWithLastDiscardUndo(results, partialDiscardFilePath);
      // @ts-ignore Update @pulsar-edit/types
    } else if (choice === 1) {
      await openConflictsInNewEditors(conflicts.map(({
        resultPath
      }) => resultPath));
    }
  };
  const cleanUpHistoryForFilePaths = (filePaths, partialDiscardFilePath = null) => {
    deps.repository().clearDiscardHistory(partialDiscardFilePath);
    const filePathsStr = filePaths.map(filePath => `\`${filePath}\``).join('<br>');
    notifications.addError('Discard history has expired.', {
      description: `Cannot undo discard for<br>${filePathsStr}<br>Stale discard history has been deleted.`,
      dismissable: true
    });
  };
  const proceedWithLastDiscardUndo = async (results, partialDiscardFilePath = null) => {
    const repo = deps.repository();
    const promises = results.map(async result => {
      const {
        filePath,
        resultPath,
        deleted,
        conflict,
        theirsSha,
        commonBaseSha,
        currentSha
      } = result;
      const workdirPath = repo.getWorkingDirectoryPath();
      if (!workdirPath) {
        return Promise.reject(new Error('Could not get workdir path'));
      }
      const absFilePath = path__namespace.join(workdirPath, filePath);
      if (deleted && resultPath === null) {
        await index.libExports.remove(absFilePath);
      } else {
        await index.libExports.copy(resultPath, absFilePath);
      }
      if (conflict) {
        await repo.writeMergeConflictToIndex(filePath, commonBaseSha, currentSha, theirsSha);
      }
    });
    await Promise.all(promises);
    await repo.popDiscardHistory(partialDiscardFilePath);
  };
  const openConflictsInNewEditors = async resultPaths => {
    const editorPromises = resultPaths.map(resultPath => {
      return workspace.open(resultPath);
    });
    return await Promise.all(editorPromises);
  };
  return {
    openFiles,
    discardWorkDirChangesForPaths,
    discardLines,
    undoLastDiscard
  };
}

exports.createDiscardActions = createDiscardActions;
