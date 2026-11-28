import { PointCompatible } from 'atom';
import path from 'path';
import { createEffect, createSignal, on } from 'solid-js';

import { useAtom } from '../atom-environment';

import FilePatch from '../models/patch/file-patch';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import RepositoryState from '../models/repository-states/state';

import {
  isStagingStatusCallback,
  StagingCallbacks
} from '../git-shell-out-strategy';
import { equalSets, isTextEditor } from '../helpers';
import ChangedFileItem from '../items/changed-file-item';
import MultiFilePatchView, {
  ItemType,
  type MultiFilePatchViewProps,
  ReviewCommentThread
} from '../views/multi-file-patch-view';

/**
 * Props `MultiFilePatchView` takes that this controller doesn't supply
 * itself; they reach the view through `{...props}`. Listed explicitly so
 * it's clear what passes through.
 */
type ForwardedViewProps = Partial<
  Pick<
    MultiFilePatchViewProps,
    | 'initChangedFilePath'
    | 'initChangedFilePosition'
    | 'onOpenFilesTab'
    | 'refEditor'
    | 'endpoint'
    | 'owner'
    | 'repo'
    | 'number'
    | 'workdirPath'
  >
>;

export interface MultiFilePatchControllerProps extends ForwardedViewProps {
  repository: Repository;
  multiFilePatch: MultiFilePatch;
  stagingStatus?: 'staged' | 'unstaged';
  hasUndoHistory?: boolean;
  itemType: ItemType;

  reviewCommentsLoading?: boolean;
  reviewCommentThreads?: ReviewCommentThread[];

  destroy?(): unknown;
  discardLines?(
    multiFilePatch: MultiFilePatch,
    lines: Set<number>,
    repository?: Repository
  ): unknown;
  undoLastDiscard?(filePatchPath: string, repository: Repository): unknown;
  surface?(): unknown;
  switchToIssueish?(): unknown;
}

export default function MultiFilePatchController(
  props: MultiFilePatchControllerProps
) {
  const { workspace } = useAtom();
  const [selectionMode, setSelectionMode] = createSignal<'line' | 'hunk'>(
    'hunk'
  );
  const [selectedRows, setSelectedRows] = createSignal<Set<number>>(new Set());
  const [hasMultipleFileSelections, setHasMultipleFileSelections] =
    createSignal<boolean>(false);

  let mouseSelectionInProgress: boolean = false;
  let stagingOperationInProgress: boolean = false;

  let lastPatchString: string | null = null;

  let resolvePatchChangePromise = () => {};
  let patchChangePromise = new Promise<void>(
    (r) => (resolvePatchChangePromise = r)
  );

  // A staging operation stays "in progress" until a different patch arrives,
  // so that a second one can't act on a stale patch.
  createEffect(
    on(
      () => props.multiFilePatch,
      (mfp) => {
        if (lastPatchString !== null && lastPatchString !== mfp.toString()) {
          resolvePatchChangePromise();
          patchChangePromise = new Promise<void>(
            (r) => (resolvePatchChangePromise = r)
          );
        }
      },
      { defer: true }
    )
  );

  const undoLastDiscard = (filePatch: FilePatch) => {
    return props.undoLastDiscard?.(filePatch.getPath()!, props.repository);
  };

  const diveIntoMirrorPatch = (filePatch: FilePatch) => {
    const mirrorStatus = withStagingStatus({
      staged: 'unstaged',
      unstaged: 'staged'
    });
    const workingDirectory = props.repository.getWorkingDirectoryPath();
    const uri = ChangedFileItem.buildURI(
      filePatch.getPath() ?? '',
      workingDirectory ?? '',
      mirrorStatus
    );

    props.destroy?.();
    return workspace.open(uri);
  };

  const openFile = async (
    filePatch: FilePatch,
    positions: PointCompatible[],
    pending: boolean
  ) => {
    let workdir = props.repository.getWorkingDirectoryPath();
    if (!workdir) {
      throw new Error('No workdir for repository');
    }
    let filePath = filePatch.getPath();
    if (!filePath) {
      throw new Error('File has no path');
    }
    const absolutePath = path.join(workdir, filePath);
    const editor = await workspace.open(absolutePath, { pending });
    if (!isTextEditor(editor)) {
      throw new Error(`Could not open text editor for path: ${absolutePath}`);
    }
    if (positions.length > 0) {
      editor.setCursorBufferPosition(positions[0], { autoscroll: false });
      for (const position of positions.slice(1)) {
        editor.addCursorAtBufferPosition(position);
      }
      editor.scrollToBufferPosition(positions[positions.length - 1], {
        center: true
      });
    }
    return editor;
  };

  const toggleFile = (filePatch: FilePatch) => {
    return stagingOperation(() => {
      let filePath = filePatch.getPath();
      if (!filePath) throw new Error('Invalid file path');
      let paths = [filePath];
      const methodName: keyof RepositoryState = withStagingStatus({
        staged: 'unstageFiles',
        unstaged: 'stageFiles'
      });
      if (methodName === 'unstageFiles') {
        return props.repository.unstageFiles(paths);
      } else {
        return props.repository.stageFiles(paths);
      }
    });
  };

  const toggleRows = (
    rowSet: Set<number>,
    nextSelectionMode: 'line' | 'hunk'
  ) => {
    let chosenRows = rowSet;
    if (chosenRows) {
      let nextMultipleFileSelections =
        props.multiFilePatch.spansMultipleFiles(chosenRows);
      selectedRowsChanged(
        chosenRows,
        nextSelectionMode,
        nextMultipleFileSelections
      );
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

  const toggleModeChange = (filePatch: FilePatch) => {
    let filePatchPath = filePatch.getPath();
    if (!filePatchPath) {
      throw new Error('File patch must have path');
    }
    return stagingOperation(() => {
      let targetMode = withStagingStatus({
        unstaged: filePatch.getNewMode(),
        staged: filePatch.getOldMode()
      });
      if (!targetMode) {
        throw new Error('Unable to determine old or new mode');
      }
      return props.repository.stageFileModeChange(filePatchPath, targetMode);
    });
  };

  const toggleSymlinkChange = (filePatch: FilePatch) => {
    return stagingOperation(() => {
      let relPath = filePatch.getPath();
      if (!relPath) {
        throw new Error('File patch must have path');
      }
      let repo = props.repository;
      return withStagingStatus({
        unstaged() {
          if (filePatch.hasTypechange() && filePatch.getStatus() === 'added') {
            return repo.stageFileSymlinkChange(relPath);
          }
          return repo.stageFiles([relPath]);
        },

        staged() {
          if (
            filePatch.hasTypechange() &&
            filePatch.getStatus() === 'deleted'
          ) {
            return repo.stageFileSymlinkChange(relPath);
          }
          return repo.unstageFiles([relPath]);
        }
      });
    });
  };

  const discardRows = async (
    rowSet: Set<number>,
    nextSelectionMode: 'line' | 'hunk'
  ) => {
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
      const nextMultipleFileSelections =
        props.multiFilePatch.spansMultipleFiles(chosenRows);
      selectedRowsChanged(
        chosenRows,
        nextSelectionMode,
        nextMultipleFileSelections
      );
    } else {
      chosenRows = selectedRows();
    }

    return props.discardLines?.(
      props.multiFilePatch,
      chosenRows,
      props.repository
    );
  };

  const selectedRowsChanged = (
    rows: Set<number>,
    nextSelectionMode: 'line' | 'hunk',
    nextMultipleFileSelections: boolean
  ) => {
    if (
      equalSets(selectedRows(), rows) &&
      selectionMode() === nextSelectionMode &&
      hasMultipleFileSelections() === nextMultipleFileSelections
    ) {
      return;
    }

    setSelectedRows(rows);
    setSelectionMode(nextSelectionMode);
    setHasMultipleFileSelections(nextMultipleFileSelections);
  };

  const withStagingStatus = <T,>(callbacks: StagingCallbacks<T>) => {
    if (!props.stagingStatus) {
      throw new Error('No staging status present');
    }
    let callback = callbacks[props.stagingStatus];
    if (!callback) {
      throw new Error(`Unknown staging status: ${props.stagingStatus}`);
    }
    return isStagingStatusCallback<T>(callback) ? callback() : callback;
  };

  const stagingOperation = (fn: () => Promise<unknown>) => {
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
