import { createSignal } from 'solid-js';
import path from 'path';

import { equalSets } from '../helpers';
import ChangedFileItem from '../items/changed-file-item';
import MultiFilePatchView from '../views/multi-file-patch-view';

export default function MultiFilePatchController(props) {
  const [selectionMode, setSelectionMode] = createSignal('hunk');
  const [selectedRows, setSelectedRows] = createSignal(new Set());
  const [hasMultipleFileSelections, setHasMultipleFileSelections] = createSignal(false);

  let mouseSelectionInProgress = false;
  let stagingOperationInProgress = false;

  let lastPatchString = null;

  let resolvePatchChangePromise;
  let patchChangePromise = new Promise(
    r => resolvePatchChangePromise = r
  );

  const undoLastDiscard = (filePatch) => {
    return props.undoLastDiscard(filePatch.getPath(), props.repository);
  };

  const diveIntoMirrorPatch = (filePatch) => {
    const mirrorStatus = withStagingStatus({
      staged: 'unstaged',
      unstaged: 'staged'
    });
    const workingDirectory = props.repository.getWorkingDirectoryPath();
    const uri = ChangedFileItem.buildURI(
      filePatch.getPath(), workingDirectory, mirrorStatus
    );

    props.destroy();
    return props.workspace.open(uri);
  };

  const openFile = async (filePatch, positions, pending) => {
    const absolutePath = path.join(
      props.repository.getWorkingDirectoryPath(),
      filePatch.getPath()
    );
    const editor = await props.workspace.open(absolutePath, { pending });
    if (positions.length > 0) {
      editor.setCursorBufferPosition(positions[0], { autoscroll: false });
      for (const position of positions.slice(1)) {
        editor.addCursorAtBufferPosition(position);
      }
      editor.scrollToBufferPosition(
        positions[positions.length - 1],
        { center: true }
      );
    }
    return editor;
  };

  const toggleFile = (filePatch) => {
    return stagingOperation(() => {
      const methodName = withStagingStatus({
        staged: 'unstageFiles',
        unstaged: 'stageFiles'
      });
      return props.repository[methodName]([filePatch.getPath()]);
    });
  };

  const toggleRows = (rowSet, nextSelectionMode) => {
    let chosenRows = rowSet;
    if (chosenRows) {
      let nextMultipleFileSelections = props.multiFilePatch.spansMultipleFiles(chosenRows);
      selectedRowsChanged(chosenRows, nextSelectionMode, nextMultipleFileSelections);
    } else {
      chosenRows = selectedRows();
    }

    if (chosenRows.size === 0) return Promise.resolve();

    return stagingOperation(() => {
      let mfp = props.multiFilePatch;
      const patch = withStagingStatus({
        staged: () => mfp.getUnstagePatchForLines(chosenRows),
        unstaged: () => mfp.getStagePatchForLines(chosenRows)
      });
      return props.repository.applyPatchToIndex(patch);
    });
  };

  const toggleModeChange = (filePatch) => {
    return stagingOperation(() => {
      let targetMode = withStagingStatus({
        unstaged: filePatch.getNewMode(),
        staged: filePatch.getOldMode()
      });
      return props.repository.stageFileModeChange(
        filePatch.getPath(),
        targetMode
      );
    })
  };

  const toggleSymlinkChange = (filePatch) => {
    return stagingOperation(() => {
      let relPath = filePatch.getPath();
      let repo = props.repository;
      return withStagingStatus({
        unstaged() {
          if (filePatch.hasTypechange() && filePatch.getStatus() === 'added') {
            return repo.stageFileSymlinkChange(relPath);
          }
          return repo.stageFiles([relPath]);
        },

        staged() {
          if (filePatch.hasTypechange() && filePatch.getStatus() === 'deleted') {
            return repo.stageFileSymlinkChange(relPath);
          }
          return repo.unstageFIles([relPath]);
        }
      });
    });
  };

  const discardRows = async (rowSet, nextSelectionMode) => {
    // (kuychaco) For now we only support discarding rows for
    // `MultiFilePatches` that contain a single file patch.
    //
    // The only way to access this method from the UI is to be in a
    // `ChangedFileItem`, which only has a single file patch. This check is
    // duplicated in `RootController#discardLines`. We also want it here to
    // prevent us from sending metrics unnecessarily.
    if (props.multiFilePatch.getFilePatches().length !== 1) {
      return Promise.resolve(null);
    }

    let chosenRows = rowSet;
    if (chosenRows) {
      const nextMultipleFileSelections = props.multiFilePatch.spansMultipleFiles(chosenRows);
      selectedRowsChanged(chosenRows, nextSelectionMode, nextMultipleFileSelections);
    } else {
      chosenRows = selectedRows();
    }

    return props.discardLines(
      props.multiFilePatch,
      chosenRows,
      props.repository
    );
  }

  const selectedRowsChanged = (
    rows,
    nextSelectionMode,
    nextMultipleFileSelections
  ) => {
    if (
      equalSets(selectedRows(), rows) &&
      selectionMode() === nextSelectionMode() &&
      hasMultipleFileSelections === nextMultipleFileSelections
    ) {
      return;
    }

    setSelectedRows(rows);
    setSelectionMode(nextSelectionMode);
    setHasMultipleFileSelections(nextMultipleFileSelections);
  };

  const withStagingStatus = (callbacks) => {
    let callback = callbacks[props.stagingStatus];
    if (!callback) {
      throw new Error(`Unknown staging status: ${props.stagingStatus}`);
    }
    return typeof callback === 'function' ? callback() : callback;
  };

  const stagingOperation = (fn) => {
    if (stagingOperationInProgress) return null;
    stagingOperationInProgress = true;
    lastPatchString = props.multiFilePatch.toString();

    let operationPromise = fn();
    operationPromise
      .then(() => patchChangePromise)
      .then(() => {
        stagingOperationInProgress = false;
        lastPatchString = null;
      });

    return operationPromise;
  };

  return (
    <MultiFilePatchView
      {...props}
      selectedRows={selectedRows()}
      selectionMode={selectionMode()}
      hasMultipleFileSelections={hasMultipleFileSelections()}
      selectedRowsChanged={selectedRowsChanged}

      diveIntoMirrorPatch={diveIntoMirrorPatch}
      openFile={openFile}
      toggleFile={toggleFile}
      toggleRows={toggleRows}
      toggleModeChange={toggleModeChange}
      toggleSymlinkChange={toggleSymlinkChange}
      undoLastDiscard={undoLastDiscard}
      discardRows={discardRows}
      switchToIssueish={props.switchToIssueish}
    />
  );
}
