import { NotificationManager, Workspace } from 'atom';
import * as fs from 'fs-extra';
import * as path from 'path';

import { GitError } from '../git-shell-out-strategy';
import { MergeResult } from '../models/discard-history';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';

export interface DiscardActionsDependencies {
  /** The repository to act on by default: read when each action runs. */
  repository(): Repository;
  workspace: Workspace;
  notifications: NotificationManager;
  confirm: typeof atom.confirm;
}

/**
 * Opening changed files, discarding changes, and undoing discards: the
 * actions `RootController` hands to the Git tab and diff views. They need
 * only the repository and a few Pulsar services, so they live outside the
 * component, where specs can call them directly.
 */
export function createDiscardActions(deps: DiscardActionsDependencies) {
  const { workspace, notifications, confirm } = deps;

  const openFiles = (
    filePaths: string[],
    repository: Repository = deps.repository()
  ) => {
    const workdirPath = repository.getWorkingDirectoryPath();
    if (!workdirPath) throw new Error('No workdir');
    const promises = filePaths.map((filePath) => {
      const absolutePath = path.join(workdirPath, filePath);
      return workspace.open(absolutePath, {
        pending: filePaths.length === 1
      });
    });
    return Promise.all(promises);
  };

  const getUnsavedFiles = (filePaths: string[], workdirPath: string) => {
    const isModifiedByPath = new Map();
    workspace.getTextEditors().forEach((editor) => {
      isModifiedByPath.set(editor.getPath(), editor.isModified());
    });
    return filePaths.filter((filePath) => {
      const absFilePath = path.join(workdirPath, filePath);
      return isModifiedByPath.get(absFilePath);
    });
  };

  const ensureNoUnsavedFiles = (
    filePaths: string[],
    message: string,
    workdirPath: string | null
  ) => {
    if (!workdirPath) return true;
    const unsavedFiles = getUnsavedFiles(filePaths, workdirPath)
      .map((filePath) => `\`${filePath}\``)
      .join('<br>');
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

  const discardWorkDirChangesForPaths = async (filePaths: string[]) => {
    const repo = deps.repository();
    return await repo.storeBeforeAndAfterBlobs(
      filePaths,
      () =>
        ensureNoUnsavedFiles(
          filePaths,
          'Cannot discard changes in selected files.',
          repo.getWorkingDirectoryPath()
        ),
      () => repo.discardWorkDirChangesForPaths(filePaths)
    );
  };

  const discardLines = async (
    multiFilePatch: MultiFilePatch,
    lines: Set<number>,
    repository: Repository = deps.repository()
  ) => {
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
    return await repository.storeBeforeAndAfterBlobs(
      [filePath],
      () =>
        ensureNoUnsavedFiles(
          [filePath],
          'Cannot discard lines.',
          repository.getWorkingDirectoryPath()
        ),
      destructiveAction,
      filePath
    );
  };

  const getFilePathsForLastDiscard = (
    partialDiscardFilePath: string | null = null
  ) => {
    if (partialDiscardFilePath) {
      const lastSnapshot = deps.repository().getLastHistorySnapshots(
        partialDiscardFilePath
      );
      if (!lastSnapshot) return [];
      return [lastSnapshot.filePath];
    } else {
      const lastSnapshots = deps.repository().getLastHistorySnapshots(null);
      return lastSnapshots.map((snapshot) => snapshot.filePath);
    }
  };

  const undoLastDiscard = async (
    partialDiscardFilePath: string | null = null,
    repository: Repository = deps.repository()
  ) => {
    const filePaths = getFilePathsForLastDiscard(partialDiscardFilePath);
    try {
      const workdir = repository.getWorkingDirectoryPath();
      const results = await repository.restoreLastDiscardInTempFiles(
        () =>
          ensureNoUnsavedFiles(filePaths, 'Cannot undo last discard.', workdir),
        partialDiscardFilePath
      );
      if (results.length === 0) return;
      await proceedOrPromptBasedOnResults(results, partialDiscardFilePath);
    } catch (e) {
      if (!GitError.is(e)) {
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

  const proceedOrPromptBasedOnResults = async (
    results: MergeResult[],
    partialDiscardFilePath: string | null = null
  ) => {
    const conflicts = results.filter(({ conflict }) => conflict);
    if (conflicts.length === 0) {
      await proceedWithLastDiscardUndo(results, partialDiscardFilePath);
    } else {
      await promptAboutConflicts(results, conflicts, partialDiscardFilePath);
    }
  };

  const promptAboutConflicts = async (
    results: MergeResult[],
    conflicts: MergeResult[],
    partialDiscardFilePath: string | null = null
  ) => {
    const conflictedFiles = conflicts
      .map(({ filePath }) => `\t${filePath}`)
      .join('\n');
    const choice = confirm({
      message: 'Undoing will result in conflicts...',
      detailedMessage:
        `for the following files:\n${conflictedFiles}\n` +
        'Would you like to apply the changes with merge conflict markers, ' +
        'or open the text with merge conflict markers in a new file?',
      buttons: ['Merge with conflict markers', 'Open in new file', 'Cancel']
    });
    // @ts-ignore Update @pulsar-edit/types
    if (choice === 0) {
      await proceedWithLastDiscardUndo(results, partialDiscardFilePath);
      // @ts-ignore Update @pulsar-edit/types
    } else if (choice === 1) {
      await openConflictsInNewEditors(
        conflicts.map(({ resultPath }) => resultPath!)
      );
    }
  };

  const cleanUpHistoryForFilePaths = (
    filePaths: string[],
    partialDiscardFilePath: string | null = null
  ) => {
    deps.repository().clearDiscardHistory(partialDiscardFilePath);
    const filePathsStr = filePaths
      .map((filePath) => `\`${filePath}\``)
      .join('<br>');
    notifications.addError('Discard history has expired.', {
      description: `Cannot undo discard for<br>${filePathsStr}<br>Stale discard history has been deleted.`,
      dismissable: true
    });
  };

  const proceedWithLastDiscardUndo = async (
    results: MergeResult[],
    partialDiscardFilePath: string | null = null
  ) => {
    const repo = deps.repository();
    const promises = results.map(async (result) => {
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
      const absFilePath = path.join(workdirPath, filePath);
      if (deleted && resultPath === null) {
        await fs.remove(absFilePath);
      } else {
        await fs.copy(resultPath, absFilePath);
      }
      if (conflict) {
        await repo.writeMergeConflictToIndex(
          filePath,
          commonBaseSha,
          currentSha,
          theirsSha
        );
      }
    });
    await Promise.all(promises);
    await repo.popDiscardHistory(partialDiscardFilePath);
  };

  const openConflictsInNewEditors = async (resultPaths: string[]) => {
    const editorPromises = resultPaths.map((resultPath) => {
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

export type DiscardActions = ReturnType<typeof createDiscardActions>;
