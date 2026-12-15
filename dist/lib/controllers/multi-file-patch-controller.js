'use strict';

var path = require('path');
var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_models_repositoryStates_state = require('../../composite-git-strategy.js');
var lib_helpers = require('../../helpers.js');
var lib_items_changedFileItem = require('../items/changed-file-item.js');
var lib_views_multiFilePatchView = require('../views/multi-file-patch-view.js');
require('os');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('atom');
require('events');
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
require('../atom/octicon.js');
require('../../index2.js');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('./comment-gutter-decoration-controller.js');
require('../items/reviews-item.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../views/file-patch-header-view.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../views/hunk-header-view.js');
require('../../keystroke.js');
require('../atom/tooltip.js');

function MultiFilePatchController(props) {
  const {
    workspace
  } = lib_atomEnvironment.useAtom();
  const [selectionMode, setSelectionMode] = solid.createSignal('hunk');
  const [selectedRows, setSelectedRows] = solid.createSignal(new Set());
  const [hasMultipleFileSelections, setHasMultipleFileSelections] = solid.createSignal(false);
  let stagingOperationInProgress = false;
  let lastPatchString = null;
  let resolvePatchChangePromise = () => {};
  let patchChangePromise = new Promise(r => resolvePatchChangePromise = r);
  // A staging operation stays "in progress" until a different patch arrives,
  // so that a second one can't act on a stale patch.
  solid.createEffect(solid.on(() => props.multiFilePatch, mfp => {
    if (lastPatchString !== null && lastPatchString !== mfp.toString()) {
      resolvePatchChangePromise();
      patchChangePromise = new Promise(r => resolvePatchChangePromise = r);
    }
  }, {
    defer: true
  }));
  const undoLastDiscard = filePatch => {
    return props.undoLastDiscard?.(filePatch.getPath(), props.repository);
  };
  const diveIntoMirrorPatch = filePatch => {
    const mirrorStatus = withStagingStatus({
      staged: 'unstaged',
      unstaged: 'staged'
    });
    const workingDirectory = props.repository.getWorkingDirectoryPath();
    const uri = lib_items_changedFileItem.buildURI(filePatch.getPath() ?? '', workingDirectory ?? '', mirrorStatus);
    props.destroy?.();
    return workspace.open(uri);
  };
  const openFile = async (filePatch, positions, pending) => {
    let workdir = props.repository.getWorkingDirectoryPath();
    if (!workdir) {
      throw new Error('No workdir for repository');
    }
    let filePath = filePatch.getPath();
    if (!filePath) {
      throw new Error('File has no path');
    }
    const absolutePath = path.join(workdir, filePath);
    const editor = await workspace.open(absolutePath, {
      pending
    });
    if (!lib_helpers.isTextEditor(editor)) {
      throw new Error(`Could not open text editor for path: ${absolutePath}`);
    }
    if (positions.length > 0) {
      editor.setCursorBufferPosition(positions[0], {
        autoscroll: false
      });
      for (const position of positions.slice(1)) {
        editor.addCursorAtBufferPosition(position);
      }
      editor.scrollToBufferPosition(positions[positions.length - 1], {
        center: true
      });
    }
    return editor;
  };
  const toggleFile = filePatch => {
    return stagingOperation(() => {
      let filePath = filePatch.getPath();
      if (!filePath) throw new Error('Invalid file path');
      let paths = [filePath];
      const methodName = withStagingStatus({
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
  const toggleModeChange = filePatch => {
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
  const toggleSymlinkChange = filePatch => {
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
          if (filePatch.hasTypechange() && filePatch.getStatus() === 'deleted') {
            return repo.stageFileSymlinkChange(relPath);
          }
          return repo.unstageFiles([relPath]);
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
    return props.discardLines?.(props.multiFilePatch, chosenRows, props.repository);
  };
  const selectedRowsChanged = (rows, nextSelectionMode, nextMultipleFileSelections) => {
    if (lib_helpers.equalSets(selectedRows(), rows) && selectionMode() === nextSelectionMode && hasMultipleFileSelections() === nextMultipleFileSelections) {
      return;
    }
    setSelectedRows(rows);
    setSelectionMode(nextSelectionMode);
    setHasMultipleFileSelections(nextMultipleFileSelections);
  };
  const withStagingStatus = callbacks => {
    if (!props.stagingStatus) {
      throw new Error('No staging status present');
    }
    let callback = callbacks[props.stagingStatus];
    if (!callback) {
      throw new Error(`Unknown staging status: ${props.stagingStatus}`);
    }
    return lib_models_repositoryStates_state.isStagingStatusCallback(callback) ? callback() : callback;
  };
  const stagingOperation = fn => {
    if (stagingOperationInProgress) return null;
    stagingOperationInProgress = true;
    lastPatchString = props.multiFilePatch.toString();
    let operationPromise = fn();
    operationPromise.then(() => patchChangePromise).then(() => {
      stagingOperationInProgress = false;
      lastPatchString = null;
    });
    return operationPromise;
  };
  return solid.createComponent(lib_views_multiFilePatchView, solid.mergeProps(props, {
    get selectedRows() {
      return selectedRows();
    },
    get selectionMode() {
      return selectionMode();
    },
    get hasMultipleFileSelections() {
      return hasMultipleFileSelections();
    },
    selectedRowsChanged: selectedRowsChanged,
    diveIntoMirrorPatch: diveIntoMirrorPatch,
    openFile: openFile,
    toggleFile: toggleFile,
    toggleRows: toggleRows,
    toggleModeChange: toggleModeChange,
    toggleSymlinkChange: toggleSymlinkChange,
    undoLastDiscard: undoLastDiscard,
    discardRows: discardRows,
    get switchToIssueish() {
      return props.switchToIssueish;
    }
  }));
}

module.exports = MultiFilePatchController;
