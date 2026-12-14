'use strict';

var web = require('../../web.js');
var atom$1 = require('atom');
var index = require('../../index2.js');
var eventKit = require('../../event-kit.js');
var solid = require('../../solid.js');
var lib_atom_atomTextEditor = require('../atom/atom-text-editor.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_atom_decoration = require('../atom/decoration.js');
var lib_atom_gutter = require('../atom/gutter.js');
var lib_atom_markerLayer = require('../../marker.js');
var lib_models_patch_file = require('../models/patch/file.js');
var lib_controllers_commentGutterDecorationController = require('../controllers/comment-gutter-decoration-controller.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useConfig = require('../hooks/use-config.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_packageConfig = require('../package-config.js');
var lib_utils_console = require('../../console.js');
var lib_views_filePatchHeaderView = require('./file-patch-header-view.js');
var lib_views_filePatchMetaView = require('./file-patch-meta-view.js');
var lib_views_hunkHeaderView = require('./hunk-header-view.js');
require('../../_commonjsHelpers.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../package-json.js');
require('../models/author.js');
require('../atom-environment.js');
require('../items/reviews-item.js');
require('../atom/button.js');
require('../atom/octicon.js');
require('../../keystroke.js');
require('../atom/tooltip.js');

var _tmpl$ = /*#__PURE__*/web.template(`<p class="github-FilePatchView-message icon icon-info">No changes to display`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div><main class=github-FilePatchView-container>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<span>from <code>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<span>to <code>`),
  _tmpl$5 = /*#__PURE__*/web.template(`<span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--removed">to <code>`),
  _tmpl$6 = /*#__PURE__*/web.template(`<span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--added">to <code>`),
  _tmpl$7 = /*#__PURE__*/web.template(`<span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--removed">from <!> <code>`),
  _tmpl$8 = /*#__PURE__*/web.template(`<span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--added">to <!> <code>`),
  _tmpl$9 = /*#__PURE__*/web.template(`<p class="github-FilePatchView-message icon icon-info">Large diffs are collapsed by default for performance reasons.<br><button class=github-FilePatchView-showDiffButton> Load Diff`),
  _tmpl$0 = /*#__PURE__*/web.template(`<p class="github-FilePatchView-message icon icon-warning">This diff is too large to load at all. Use the command line to view it.`);
const IS_WINDOWS = process.platform === 'win32';
const DEBUG = false;
const CONSOLE = new lib_utils_console.Console('[MultiFilePatchView]', {
  enabled: DEBUG
});
const executableText = {
  [lib_models_patch_file.default.modes.NORMAL]: 'non executable',
  [lib_models_patch_file.default.modes.EXECUTABLE]: 'executable'
};
const EMPTY_RANGE_AT_START_OF_BUFFER = new atom$1.Range([0, 0], [0, 0]).freeze();
function DecorationsForLayer(props) {
  const [local, others] = solid.splitProps(props, ['layer']);
  // Decorate the layer even while it's empty: a layer decoration covers
  // markers added later, as when a held-back or collapsed diff is loaded.
  // (Checking `getMarkerCount()` here wouldn't re-run when markers arrive.)
  return solid.createComponent(solid.Show, {
    get when() {
      return local.layer;
    },
    keyed: true,
    children: layer => solid.createComponent(lib_atom_markerLayer.MarkerLayer, {
      external: layer,
      get children() {
        return solid.createComponent(MiscellaneousDecorations, others);
      }
    })
  });
}
function MiscellaneousDecorations(props) {
  return [solid.createComponent(solid.Show, {
    get when() {
      return props.line;
    },
    get children() {
      return solid.createComponent(lib_atom_decoration, {
        type: "line",
        get ["class"]() {
          return props.class;
        },
        omitEmptyLastRow: false
      });
    }
  }), solid.createComponent(solid.Show, {
    get when() {
      return props.gutter;
    },
    get children() {
      return [solid.createComponent(lib_atom_decoration, {
        type: "line-number",
        gutterName: "old-line-numbers",
        get ["class"]() {
          return props.class;
        },
        omitEmptyLastRow: false
      }), solid.createComponent(lib_atom_decoration, {
        type: "line-number",
        gutterName: "new-line-numbers",
        get ["class"]() {
          return props.class;
        },
        omitEmptyLastRow: false
      }), solid.createComponent(lib_atom_decoration, {
        type: "gutter",
        gutterName: lib_packageConfig.COMMENT_ICON_GUTTER,
        get ["class"]() {
          return `github-editorCommentGutterIcon empty ${props.class}`;
        },
        omitEmptyLastRow: false
      })];
    }
  }), solid.createComponent(solid.Show, {
    get when() {
      return props.icon;
    },
    get children() {
      return solid.createComponent(lib_atom_decoration, {
        type: "line-number",
        gutterName: "diff-icons",
        get ["class"]() {
          return props.class;
        },
        omitEmptyLastRow: false
      });
    }
  })];
}
const ISSUISH_DETAIL_ITEM_REQUIRED_PROPS = ['endpoint', 'owner', 'repo', 'number', 'workdirPath'];
function isMultiFilePatchViewPropsForIssueishDetailItem(source) {
  return ISSUISH_DETAIL_ITEM_REQUIRED_PROPS.every(propName => {
    return source[propName] !== undefined;
  });
}
function MultiFilePatchView(rawProps) {
  const props = solid.mergeProps({
    onWillUpdatePatch: () => new eventKit.eventKitExports.Disposable(),
    onDidUpdatePatch: () => new eventKit.eventKitExports.Disposable(),
    reviewCommentsLoading: false,
    reviewCommentThreads: []
  }, rawProps);
  const selectedHunks = solid.createMemo(() => new Set(Array.from(props.selectedRows, row => props.multiFilePatch.getHunkAt(row))));
  const toggleVerb = () => props.stagingStatus === 'unstaged' ? 'Stage' : 'Unstage';
  const hasRequiredPropsForIssueishDetailItem = () => {
    return isMultiFilePatchViewPropsForIssueishDetailItem(props);
  };
  const showDiffIconGutter = lib_hooks_useConfig.useConfig(lib_packageConfig.configKey('showDiffIconGutter'));
  // The root `div` of this component.
  let refRoot;
  const [refEditor, setRefEditor] = solid.createSignal();
  // Bumped whenever any file patch collapses or expands. Each file header's
  // marker reads it, so that every header moves back to its file's start.
  //
  // Collapsing a file leaves its (now empty) header marker at the same point
  // as the headers of any collapsed files after it. Expanding it re-inserts
  // its text right there, and every one of those empty markers grows to
  // cover it; no marker direction is right for all of them. The patch
  // buffer's own markers do end up in the right places, so headers follow
  // `getStartRange()`. (The original re-rendered every header on any change.)
  const [layoutChanged, noteLayoutChanged] = solid.createSignal(undefined, {
    equals: false
  });
  solid.createEffect(() => {
    for (let filePatch of props.multiFilePatch.getFilePatches()) {
      let sub = filePatch.onDidChangeRenderStatus(() => noteLayoutChanged());
      solid.onCleanup(() => sub.dispose());
    }
  });
  let mouseSelectionInProgress = false;
  let lastMouseMoveLine = null;
  let nextSelectionMode = null;
  // Synchronously maintain the editor's scroll position and logical selection
  // across buffer updates.
  let suppressChanges = false;
  let lastScrollTop = null;
  let lastScrollLeft = null;
  let lastSelectionIndex = null;
  // Once the parent has re-rendered in response to a selection change, forget
  // the pending mode we were keeping track of. Wait until the current editor
  // operation is over: one `setSelectedBufferRanges` call reports once per
  // selection, and the parent re-renders after the first. (React batched the
  // original's re-render until afterward.) Declared before the initial
  // selection below, so that its report clears the mode too.
  solid.createEffect(solid.on(() => props.selectedRows, () => {
    queueMicrotask(() => {
      nextSelectionMode = null;
    });
  }, {
    defer: true
  }));
  solid.onMount(() => {
    window.addEventListener('mouseup', didMouseUp);
    const editor = refEditor();
    const firstHunk = props.multiFilePatch.getFilePatches()[0]?.getHunks()[0];
    if (editor && firstHunk) {
      nextSelectionMode = 'hunk';
      editor.setSelectedBufferRange(firstHunk.getRange());
    }
    if (props.initChangedFilePath && (props.initChangedFilePosition ?? 0) >= 0) {
      scrollToFile({
        changedFilePath: props.initChangedFilePath,
        changedFilePosition: props.initChangedFilePosition ?? 0
      });
    }
    if (props.onOpenFilesTab) {
      const openFilesTabSub = props.onOpenFilesTab(scrollToFile);
      solid.onCleanup(() => openFilesTabSub.dispose());
    }
  });
  solid.onCleanup(() => {
    window.removeEventListener('mouseup', didMouseUp);
  });
  const handleWillUpdatePatch = () => {
    const editor = refEditor();
    if (!editor) return;
    suppressChanges = true;
    lastSelectionIndex = props.multiFilePatch.getMaxSelectionIndex(props.selectedRows);
    lastScrollTop = editor.getElement().getScrollTop();
    lastScrollLeft = editor.getElement().getScrollLeft();
  };
  const handleDidUpdatePatch = nextPatch => {
    const editor = refEditor();
    if (!editor) return;
    if (lastSelectionIndex !== null) {
      const nextSelectionRange = nextPatch.getSelectionRangeForIndex(lastSelectionIndex);
      if (props.selectionMode === 'line') {
        nextSelectionMode = 'line';
        editor.setSelectedBufferRange(nextSelectionRange);
      } else {
        let nextHunks = new Set(atom$1.Range.fromObject(nextSelectionRange).getRows().map(row => nextPatch.getHunkAt(row)).filter(item => item !== undefined));
        let nextRanges = nextHunks.size > 0 ? Array.from(nextHunks, hunk => hunk.getRange()) : [EMPTY_RANGE_AT_START_OF_BUFFER];
        nextSelectionMode = 'hunk';
        editor.setSelectedBufferRanges(nextRanges);
      }
    }
    if (lastScrollTop !== null) {
      editor.getElement().setScrollTop(lastScrollTop);
    }
    if (lastScrollLeft !== null) {
      editor.getElement().setScrollLeft(lastScrollLeft);
    }
    suppressChanges = false;
    didChangeSelectedRows();
  };
  const willUpdateSub = solid.untrack(() => props.onWillUpdatePatch(handleWillUpdatePatch));
  solid.onCleanup(() => willUpdateSub.dispose());
  const didUpdateSub = solid.untrack(() => props.onDidUpdatePatch(handleDidUpdatePatch));
  solid.onCleanup(() => didUpdateSub.dispose());
  const rootClassNames = () => index.cx('github-FilePatchView', {
    [`github-FilePatchView--${props.stagingStatus}`]: props.stagingStatus,
    'github-FilePatchView--blank': !props.multiFilePatch.anyPresent(),
    'github-FilePatchView--hunkMode': props.selectionMode === 'hunk'
  });
  const titleForFilePatchSymlinkView = filePatch => {
    let oldSymlink = filePatch.getOldSymlink();
    let newSymlink = filePatch.getNewSymlink();
    if (oldSymlink && newSymlink) {
      return 'Symlink changed';
    } else if (oldSymlink && !newSymlink) {
      return 'Symlink deleted';
    } else {
      return 'Symlink created';
    }
  };
  let stageModeCommand = () => {
    if (!props.multiFilePatch.didAnyChangeExecutableMode()) {
      return null;
    }
    const command = props.stagingStatus === 'unstaged' ? lib_packageConfig.commandName('stage-file-mode-change') : lib_packageConfig.commandName('unstage-file-mode-change');
    return solid.createComponent(lib_atom_commands.Command, {
      command: command,
      callback: didToggleModeChange
    });
  };
  let stageSymlinkCommand = () => {
    if (!props.multiFilePatch.anyHaveTypechange()) {
      return null;
    }
    const command = props.stagingStatus === 'unstaged' ? lib_packageConfig.commandName('stage-symlink-change') : lib_packageConfig.commandName('unstage-symlink-change');
    return solid.createComponent(lib_atom_commands.Command, {
      command: command,
      callback: didToggleSymlinkChange
    });
  };
  let devModeCommands = () => {
    if (!atom.inDevMode) return null;
    return [solid.createComponent(lib_atom_commands.Command, {
      get command() {
        return lib_packageConfig.commandName('inspect-patch');
      },
      callback: () => {
        console.log(props.multiFilePatch.getPatchBuffer().inspect({
          layerNames: ['patch', 'hunk']
        }));
      }
    }), solid.createComponent(lib_atom_commands.Command, {
      get command() {
        return lib_packageConfig.commandName('inspect-regions');
      },
      callback: () => {
        console.log(props.multiFilePatch.getPatchBuffer().inspect({
          layerNames: ['unchanged', 'deletion', 'addition', 'nonewline']
        }));
      }
    }), solid.createComponent(lib_atom_commands.Command, {
      get command() {
        return lib_packageConfig.commandName('inspect-mfp');
      },
      callback: () => {
        console.log(props.multiFilePatch.inspect());
      }
    })];
  };
  let isCommitOrIssueishDetailItem = () => ['CommitDetailItem', 'IssueishDetailItem'].includes(props.itemType);
  let lineDecorationRanges = () => {
    // Read the patch, so that a new one rebuilds these markers. Updating a
    // patch moves them along with the buffer's text, and the selected rows
    // often stay the same (e.g., after staging a line, the next one moves up
    // into its row), so they'd otherwise stay where the update moved them.
    //
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    props.multiFilePatch;
    return Array.from(props.selectedRows, row => atom$1.Range.fromObject([[row, 0], [row, Infinity]]));
  };
  const undoLastDiscardFromCoreUndo = () => {
    if (!props.hasUndoHistory) return;
    let selectedFilePatches = Array.from(getSelectedFilePatches());
    if (props.itemType === 'ChangedFileItem') {
      props.undoLastDiscard?.(selectedFilePatches[0]);
    }
  };
  const undoLastDiscardFromButton = filePatch => props.undoLastDiscard?.(filePatch);
  const discardSelectionFromCommand = () => {
    return props.discardRows?.(props.selectedRows, props.selectionMode);
  };
  const toggleHunkSelection = (hunk, containsSelection) => {
    if (containsSelection) {
      return props.toggleRows?.(props.selectedRows, props.selectionMode);
    } else {
      let changeRows = new Set(hunk.getChanges().reduce((rows, change) => {
        rows.push(...change.getBufferRows());
        return rows;
      }, []));
      return props.toggleRows?.(changeRows, 'hunk');
    }
  };
  const discardHunkSelection = (hunk, containsSelection) => {
    if (containsSelection) {
      return props.discardRows?.(props.selectedRows, props.selectionMode);
    } else {
      let changeRows = new Set(hunk.getChanges().reduce((rows, change) => {
        rows.push(...change.getBufferRows());
        return rows;
      }, []));
      return props.discardRows?.(changeRows, 'hunk');
    }
  };
  const didMouseDownOnHeader = (event, hunk) => {
    nextSelectionMode = 'hunk';
    handleSelectionEvent(event, hunk.getRange());
  };
  const didMouseDownOnLineNumber = event => {
    let line = event.bufferRow;
    if (line === undefined || isNaN(line)) return;
    nextSelectionMode = 'line';
    if (handleSelectionEvent(event.domEvent, [[line, 0], [line, Infinity]])) {
      mouseSelectionInProgress = true;
    }
  };
  const didMouseMoveOnLineNumber = event => {
    if (!mouseSelectionInProgress) return;
    let line = event.bufferRow;
    if (lastMouseMoveLine === line || line === undefined || isNaN(line)) return;
    lastMouseMoveLine = line;
    nextSelectionMode = 'line';
    handleSelectionEvent(event.domEvent, [[line, 0], [line, Infinity]], {
      add: true
    });
  };
  const didMouseUp = () => mouseSelectionInProgress = false;
  const handleSelectionEvent = (event, rangeLike, opts = {}) => {
    if (event.button !== 0) return false;
    if (event.ctrlKey && !IS_WINDOWS) {
      // Allow the context menu to open.
      return false;
    }
    let editor = refEditor();
    let options = {
      add: false,
      ...opts
    };
    // Normalize the target selection range.
    let converted = atom$1.Range.fromObject(rangeLike);
    let range = editor ? editor.clipBufferRange(converted) : converted;
    if ((event.metaKey || event.ctrlKey && IS_WINDOWS) && editor) {
      let intersects = false;
      let without = null;
      for (let selection of editor.getSelections()) {
        if (!selection.intersectsBufferRange(range)) continue;
        // Remove range from this selection by truncating it to the "near
        // edge" of the range and creating a new selection from the "far
        // edge" to the previous end. Omit either side if it is empty.
        intersects = true;
        const selectionRange = selection.getBufferRange();
        const newRanges = [];
        if (!range.start.isEqual(selectionRange.start)) {
          // Include the bit from the selection's previous start to the range's
          // start.
          let nudged = range.start;
          if (range.start.column === 0) {
            const lastColumn = editor.getBuffer().lineLengthForRow(range.start.row - 1);
            nudged = [range.start.row - 1, lastColumn];
          }
          newRanges.push([selectionRange.start, nudged]);
        }
        if (!range.end.isEqual(selectionRange.end)) {
          // Include the bit from the range's end to the selection's end.
          let nudged = range.end;
          const lastColumn = editor.getBuffer().lineLengthForRow(range.end.row);
          if (range.end.column === lastColumn) {
            nudged = [range.end.row + 1, 0];
          }
          newRanges.push([nudged, selectionRange.end]);
        }
        if (newRanges.length > 0) {
          selection.setBufferRange(newRanges[0]);
          for (const newRange of newRanges.slice(1)) {
            editor.addSelectionForBufferRange(newRange, {
              reversed: selection.isReversed()
            });
          }
        } else {
          without = selection;
        }
      }
      if (without !== null) {
        const replacementRanges = editor.getSelections().filter(each => each !== without).map(each => each.getBufferRange());
        if (replacementRanges.length > 0) {
          editor.setSelectedBufferRanges(replacementRanges);
        }
      }
      if (!intersects) {
        // Add this range as a new, distinct selection.
        editor.addSelectionForBufferRange(range);
      }
    } else if ((options.add || event.shiftKey) && editor) {
      const lastSelection = editor.getLastSelection();
      const lastSelectionRange = lastSelection.getBufferRange();
      // You are now entering the wall of ternery operators. This is your last exit before the tollbooth
      const isBefore = range.start.isLessThan(lastSelectionRange.start);
      const farEdge = isBefore ? range.start : range.end;
      const newRange = isBefore ? [farEdge, lastSelectionRange.end] : [lastSelectionRange.start, farEdge];
      lastSelection.setBufferRange(newRange, {
        reversed: isBefore
      });
    } else if (editor) {
      editor.setSelectedBufferRange(range);
    } else {
      console.error('[MultiFilePatchView] No editor reference!');
    }
    return true;
  };
  const didConfirm = () => {
    props.toggleRows?.(props.selectedRows, props.selectionMode);
  };
  const didToggleSelectionMode = () => {
    let editor = refEditor();
    let selectedHunks = getSelectedHunks();
    withSelectionMode({
      line() {
        let hunkRanges = selectedHunks.map(hunk => hunk.getRange());
        nextSelectionMode = 'hunk';
        editor?.setSelectedBufferRanges(hunkRanges);
      },
      hunk() {
        let firstChangeRow = Infinity;
        for (let hunk of selectedHunks) {
          let [firstChange] = hunk.getChanges();
          if (firstChange && (!firstChangeRow || firstChange.getStartBufferRow() < firstChangeRow)) {
            firstChangeRow = firstChange.getStartBufferRow();
          }
        }
        nextSelectionMode = 'line';
        editor?.setSelectedBufferRanges([[[firstChangeRow, 0], [firstChangeRow, Infinity]]]);
      }
    });
  };
  const didToggleModeChange = async () => {
    let patchesThatChangedExecutableMode = Array.from(getSelectedFilePatches()).reduce((acc, fp) => {
      if (fp.didChangeExecutableMode()) {
        acc.push(fp);
      }
      return acc;
    }, []);
    let promises = patchesThatChangedExecutableMode.map(fp => props.toggleModeChange?.(fp));
    await Promise.all(promises);
  };
  const didToggleSymlinkChange = async () => {
    let promises = Array.from(getSelectedFilePatches()).filter(fp => fp.hasTypechange()).map(fp => props.toggleSymlinkChange?.(fp));
    await Promise.all(promises);
  };
  const selectNextHunk = () => {
    let editor = refEditor();
    if (!editor) return;
    let nextHunks = new Set(withSelectedHunks(hunk => getHunkAfter(hunk) ?? hunk));
    let nextRanges = Array.from(nextHunks, hunk => hunk.getRange());
    nextSelectionMode = 'hunk';
    editor.setSelectedBufferRanges(nextRanges);
  };
  const selectPreviousHunk = () => {
    let editor = refEditor();
    if (!editor) return;
    const nextHunks = new Set(withSelectedHunks(hunk => getHunkBefore(hunk) ?? hunk));
    const nextRanges = Array.from(nextHunks, hunk => hunk.getRange());
    nextSelectionMode = 'hunk';
    editor.setSelectedBufferRanges(nextRanges);
  };
  const didOpenFile = selectedFilePatch => {
    CONSOLE.warn('Did open file:', selectedFilePatch, refEditor);
    let editor = refEditor();
    if (!editor) return;
    let cursorsByFilePatch = new Map();
    let placedRows = new Set();
    for (let cursor of editor.getCursors()) {
      let cursorRow = cursor.getBufferPosition().row;
      const hunk = props.multiFilePatch.getHunkAt(cursorRow);
      const filePatch = props.multiFilePatch.getFilePatchAt(cursorRow);
      if (!hunk) continue;
      let newRow = hunk.getNewRowAt(cursorRow);
      let newColumn = cursor.getBufferPosition().column;
      if (newRow === null) {
        let nearestRow = hunk.getNewStartRow();
        for (const region of hunk.getRegions()) {
          if (!region.includesBufferRow(cursorRow)) {
            region.when({
              unchanged: () => {
                nearestRow += region.bufferRowCount();
              },
              addition: () => {
                nearestRow += region.bufferRowCount();
              },
              default: () => {
                // No-op
              }
            });
          } else {
            break;
          }
        }
        if (!placedRows.has(nearestRow)) {
          newRow = nearestRow;
          newColumn = 0;
          placedRows.add(nearestRow);
        }
      }
      if (newRow !== null) {
        // Why is this needed? I _think_ everything is in terms of buffer
        // position so there shouldn't be an off-by-one issue.
        newRow -= 1;
        const cursors = cursorsByFilePatch.get(filePatch);
        if (!cursors) {
          cursorsByFilePatch.set(filePatch, [[newRow, newColumn]]);
        } else {
          cursors.push([newRow, newColumn]);
        }
      }
    }
    const filePatchesWithCursors = new Set(cursorsByFilePatch.keys());
    if (selectedFilePatch && !filePatchesWithCursors.has(selectedFilePatch)) {
      const [firstHunk] = selectedFilePatch.getHunks();
      const cursorRow = firstHunk ? firstHunk.getNewStartRow() - 1 : 0;
      return props.openFile?.(selectedFilePatch, [[cursorRow, 0]], true);
    } else {
      const pending = cursorsByFilePatch.size === 1;
      return Promise.all(Array.from(cursorsByFilePatch, value => {
        const [filePatch, cursors] = value;
        return props.openFile?.(filePatch, cursors, pending);
      }));
    }
  };
  const getSelectedRows = () => {
    let editor = refEditor();
    if (!editor) return new Set();
    let selections = editor.getSelections().map(s => s.getBufferRange()).reduce((acc, range) => {
      for (let row of range.getRows()) {
        if (isChangeRow(row)) acc.push(row);
      }
      return acc;
    }, []);
    return new Set(selections);
  };
  const didAddSelection = () => didChangeSelectedRows();
  const didDestroySelection = () => didChangeSelectedRows();
  const didChangeSelectionRange = event => {
    if (!event || event.oldBufferRange.start.row !== event.newBufferRange.start.row || event.oldBufferRange.end.row !== event.newBufferRange.end.row) {
      return didChangeSelectedRows();
    }
  };
  const didChangeSelectedRows = () => {
    let editor = refEditor();
    if (suppressChanges) return;
    let nextCursorRows = editor?.getCursorBufferPositions().map(p => p.row) ?? [];
    let hasMultipleFileSelections = props.multiFilePatch.spansMultipleFiles(nextCursorRows);
    props.selectedRowsChanged(getSelectedRows(), nextSelectionMode || 'line', hasMultipleFileSelections);
  };
  const oldLineNumberLabel = ({
    bufferRow,
    softWrapped
  }) => {
    const hunk = props.multiFilePatch.getHunkAt(bufferRow);
    if (hunk === undefined) {
      return pad('');
    }
    const oldRow = hunk.getOldRowAt(bufferRow);
    if (softWrapped) {
      return pad(oldRow === null ? '' : '•');
    }
    return pad(oldRow);
  };
  const newLineNumberLabel = ({
    bufferRow,
    softWrapped
  }) => {
    const hunk = props.multiFilePatch.getHunkAt(bufferRow);
    if (hunk === undefined) {
      return pad('');
    }
    const newRow = hunk.getNewRowAt(bufferRow);
    if (softWrapped) {
      return pad(newRow === null ? '' : '•');
    }
    return pad(newRow);
  };
  // Return a `Set` of the hunks that include at least one editor selection.
  // The selection need not contain an actual change row.
  const getSelectedHunks = () => withSelectedHunks(each => each);
  const withSelectedHunks = callback => {
    let editor = refEditor();
    if (!editor) return [];
    let seen = new Set();
    const multiFilePatch = props.multiFilePatch;
    return editor.getSelectedBufferRanges().reduce((acc, range) => {
      for (let row of range.getRows()) {
        let hunk = multiFilePatch.getHunkAt(row);
        if (!hunk || seen.has(hunk)) continue;
        seen.add(hunk);
        acc.push(callback(hunk));
      }
      return acc;
    }, []);
  };
  const getSelectedFilePatches = () => {
    let editor = refEditor();
    if (!editor) return new Set();
    let patches = new Set();
    for (let range of editor.getSelectedBufferRanges()) {
      for (let row of range.getRows()) {
        let patch = props.multiFilePatch.getFilePatchAt(row);
        if (!patch) continue;
        patches.add(patch);
      }
    }
    return patches;
  };
  const getHunkBefore = hunk => {
    let prevRow = hunk.getRange().start.row - 1;
    return props.multiFilePatch.getHunkAt(prevRow);
  };
  const getHunkAfter = hunk => {
    let nextRow = hunk.getRange().end.row + 1;
    return props.multiFilePatch.getHunkAt(nextRow);
  };
  const isChangeRow = bufferRow => {
    const changeLayers = [props.multiFilePatch.getAdditionLayer(), props.multiFilePatch.getDeletionLayer()];
    return changeLayers.some(layer => layer.findMarkers({
      intersectsRow: bufferRow
    }).length > 0);
  };
  const withSelectionMode = callbacks => {
    let callback = callbacks[props.selectionMode];
    if (!callback) {
      throw new Error(`Unknown selection mode: ${props.selectionMode}`);
    }
    return callback();
  };
  const pad = num => {
    const maxDigits = props.multiFilePatch.getMaxLineNumberWidth();
    if (num === null) {
      return lib_helpers.NBSP_CHARACTER.repeat(maxDigits);
    } else {
      return lib_helpers.NBSP_CHARACTER.repeat(maxDigits - num.toString().length) + num.toString();
    }
  };
  const scrollToFile = ({
    changedFilePath,
    changedFilePosition
  }) => {
    let editor = refEditor();
    if (!editor) return;
    let row = props.multiFilePatch.getBufferRowForDiffPosition(changedFilePath, changedFilePosition);
    if (row === null) return null;
    editor.scrollToBufferPosition({
      row,
      column: 0
    }, {
      center: true
    });
    editor.setCursorBufferPosition({
      row,
      column: 0
    });
  };
  return (() => {
    var _el$ = _tmpl$2(),
      _el$2 = _el$.firstChild;
    var _ref$ = refRoot;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : refRoot = _el$;
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return isCommitOrIssueishDetailItem();
      },
      get children() {
        return solid.createComponent(lib_atom_commands.default, {
          target: refRoot,
          get children() {
            return [solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('select-next-hunk');
              },
              callback: selectNextHunk
            }), solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('select-previous-hunk');
              },
              callback: selectPreviousHunk
            }), solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('toggle-patch-selection-mode');
              },
              callback: didToggleSelectionMode
            })];
          }
        });
      }
    }), _el$2);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return !isCommitOrIssueishDetailItem();
      },
      get children() {
        return solid.createComponent(lib_atom_commands.default, {
          target: refRoot,
          get children() {
            return [solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('select-next-hunk');
              },
              callback: selectNextHunk
            }), solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('select-previous-hunk');
              },
              callback: selectPreviousHunk
            }), solid.createComponent(lib_atom_commands.Command, {
              command: "core:confirm",
              callback: didConfirm
            }), solid.createComponent(lib_atom_commands.Command, {
              command: "core:undo",
              callback: undoLastDiscardFromCoreUndo
            }), solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('discard-selected-lines');
              },
              callback: discardSelectionFromCommand
            }), solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('jump-to-file');
              },
              callback: () => void didOpenFile()
            }), solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('surface');
              },
              callback: () => void props.surface?.()
            }), solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('toggle-patch-selection-mode');
              },
              callback: didToggleSelectionMode
            }), web.memo(() => stageModeCommand()), web.memo(() => stageSymlinkCommand()), web.memo(() => devModeCommands())];
          }
        });
      }
    }), _el$2);
    web.insert(_el$2, solid.createComponent(solid.Show, {
      get when() {
        return props.multiFilePatch.anyPresent();
      },
      get children() {
        return solid.createComponent(lib_atom_atomTextEditor.default, {
          ref(r$) {
            var _ref$2 = props.refInitialFocus;
            typeof _ref$2 === "function" ? _ref$2(r$) : props.refInitialFocus = r$;
          },
          refModel: editor => {
            setRefEditor(editor);
            props.refEditor?.(editor);
          },
          get buffer() {
            return props.multiFilePatch.getBuffer();
          },
          lineNumberGutterVisible: false,
          autoWidth: false,
          autoHeight: false,
          readOnly: true,
          softWrapped: true,
          didAddSelection: didAddSelection,
          didChangeSelectionRange: didChangeSelectionRange,
          didDestroySelection: didDestroySelection,
          hideEmptiness: true,
          get children() {
            return [solid.createComponent(lib_atom_gutter, {
              name: "old-line-numbers",
              priority: 1,
              "class": "old",
              type: "line-number",
              labelFn: oldLineNumberLabel,
              onMouseDown: didMouseDownOnLineNumber,
              onMouseMove: didMouseMoveOnLineNumber
            }), solid.createComponent(lib_atom_gutter, {
              name: "new-line-numbers",
              priority: 2,
              "class": "new",
              type: "line-number",
              labelFn: newLineNumberLabel,
              onMouseDown: didMouseDownOnLineNumber,
              onMouseMove: didMouseMoveOnLineNumber
            }), solid.createComponent(lib_atom_gutter, {
              name: lib_packageConfig.COMMENT_ICON_GUTTER,
              priority: 3,
              "class": "comment",
              type: "decorated"
            }), solid.createComponent(solid.Show, {
              get when() {
                return showDiffIconGutter();
              },
              get children() {
                return solid.createComponent(lib_atom_gutter, {
                  name: "diff-icons",
                  priority: 4,
                  type: "line-number",
                  "class": "icons",
                  labelFn: lib_helpers.blankLabel,
                  onMouseDown: didMouseDownOnLineNumber,
                  onMouseMove: didMouseMoveOnLineNumber
                });
              }
            }), solid.createComponent(solid.Show, {
              get when() {
                return web.memo(() => !!(props.itemType === 'IssueishDetailItem' && !props.reviewCommentsLoading))() && hasRequiredPropsForIssueishDetailItem();
              },
              get children() {
                return solid.createComponent(solid.For, {
                  get each() {
                    return props.reviewCommentThreads;
                  },
                  children: ({
                    comments,
                    thread
                  }) => {
                    let {
                      path,
                      position
                    } = comments[0];
                    if (position === null || !props.multiFilePatch.getPatchForPath(path)) {
                      return null;
                    }
                    let row = props.multiFilePatch.getBufferRowForDiffPosition(path, position);
                    if (row === null) return null;
                    const isRowSelected = () => props.selectedRows.has(row);
                    return solid.createComponent(lib_controllers_commentGutterDecorationController, {
                      commentRow: row,
                      get threadId() {
                        return thread.id;
                      },
                      get endpoint() {
                        return props.endpoint;
                      },
                      get owner() {
                        return props.owner;
                      },
                      get repo() {
                        return props.repo;
                      },
                      get number() {
                        return props.number;
                      },
                      get workdir() {
                        return props.workdirPath;
                      },
                      get extraClasses() {
                        return isRowSelected() ? ['github-FilePatchView-line--selected'] : [];
                      }
                    });
                  }
                });
              }
            }), solid.createComponent(solid.For, {
              get each() {
                return props.multiFilePatch.getFilePatches();
              },
              children: (filePatch, orderOffset) => {
                // Render status isn't reactive: `collapseFilePatch` and
                // `expandFilePatch` mutate it and emit an event. Bridge it
                // into a signal so only this file's blocks update. (Cleanup
                // runs when `<For>` drops this file patch.)
                const renderStatus = lib_hooks_useModelValue.useModelValue(() => filePatch, patch => patch.getRenderStatus(), (patch, cb) => patch.onDidChangeRenderStatus(cb));
                const isCollapsed = () => !renderStatus().isVisible();
                const isExpandable = () => renderStatus().isExpandable();
                const isUnavailable = () => isCollapsed() && !isExpandable();
                // Collapsing or expanding edits the buffer, which can empty
                // this file patch's marker, so recompute on status changes.
                const position = () => {
                  renderStatus();
                  const isEmpty = filePatch.getMarker().getRange().isEmpty();
                  const atEnd = filePatch.getStartRange().start.isEqual(props.multiFilePatch.getBuffer().getEndPosition());
                  return isEmpty && atEnd ? 'after' : 'before';
                };
                let symlinkRemovedClassNames = index.cx('github-FilePatchView-metaDiff', 'github-FilePatchView-metaDiff--fullWidth', 'github-FilePatchView-metaDiff--removed');
                let symlinkAddedClassNames = index.cx('github-FilePatchView-metaDiff', 'github-FilePatchView-metaDiff--fullWidth', 'github-FilePatchView-metaDiff--added');
                const showDiff = () => props.multiFilePatch.expandFilePatch(filePatch);
                const oldSymlink = () => filePatch.getOldSymlink();
                const newSymlink = () => filePatch.getNewSymlink();
                // `Decoration` reads its options once, so each block keyed on
                // `position()` below remounts when the position changes. (The
                // original destroyed and recreated decorations on any option
                // change.)
                return [solid.createComponent(solid.Show, {
                  get when() {
                    return position();
                  },
                  keyed: true,
                  children: pos => // A new range on each layout change, so `Marker` moves
                  // back to it (see `layoutChanged`).
                  solid.createComponent(lib_atom_markerLayer.Marker, {
                    invalidate: "never",
                    get bufferRange() {
                      return layoutChanged(), filePatch.getStartRange();
                    },
                    get children() {
                      return solid.createComponent(lib_atom_decoration, {
                        type: "block",
                        position: pos,
                        get order() {
                          return orderOffset();
                        },
                        "class": "github-FilePatchView-controlBlock",
                        get children() {
                          return [solid.createComponent(lib_views_filePatchHeaderView, {
                            get itemType() {
                              return props.itemType;
                            },
                            get relPath() {
                              return filePatch.getPath();
                            },
                            get newPath() {
                              return web.memo(() => filePatch.getStatus() === 'renamed')() ? filePatch.getNewPath() ?? undefined : undefined;
                            },
                            get stagingStatus() {
                              return props.stagingStatus;
                            },
                            get isPartiallyStaged() {
                              return props.isPartiallyStaged;
                            },
                            get hasUndoHistory() {
                              return props.hasUndoHistory;
                            },
                            get hasMultipleFileSelections() {
                              return props.hasMultipleFileSelections;
                            },
                            undoLastDiscard: () => undoLastDiscardFromButton(filePatch),
                            diveIntoMirrorPatch: () => props.diveIntoMirrorPatch?.(filePatch),
                            openFile: event => {
                              event.stopImmediatePropagation();
                              didOpenFile(filePatch);
                            },
                            toggleFile: () => props.toggleFile?.(filePatch),
                            get isCollapsed() {
                              return isCollapsed();
                            },
                            triggerCollapse: () => props.multiFilePatch.collapseFilePatch(filePatch),
                            triggerExpand: () => props.multiFilePatch.expandFilePatch(filePatch)
                          }), solid.createComponent(solid.Show, {
                            get when() {
                              return filePatch.hasSymlink();
                            },
                            get children() {
                              return solid.createComponent(lib_views_filePatchMetaView, {
                                get title() {
                                  return titleForFilePatchSymlinkView(filePatch);
                                },
                                get actionIcon() {
                                  return props.stagingStatus === 'unstaged' ? 'icon-move-down' : 'icon-move-up';
                                },
                                get actionText() {
                                  return props.stagingStatus === 'unstaged' ? 'Stage Symlink Change' : 'Unstage Symlink Change';
                                },
                                get itemType() {
                                  return props.itemType;
                                },
                                action: () => props.toggleSymlinkChange?.(filePatch),
                                get children() {
                                  return [solid.createComponent(solid.Show, {
                                    get when() {
                                      return web.memo(() => !!oldSymlink())() && newSymlink();
                                    },
                                    get children() {
                                      return ["Symlink changed", (() => {
                                        var _el$4 = _tmpl$3(),
                                          _el$5 = _el$4.firstChild,
                                          _el$6 = _el$5.nextSibling;
                                        web.className(_el$4, symlinkRemovedClassNames);
                                        web.insert(_el$6, oldSymlink);
                                        return _el$4;
                                      })(), (() => {
                                        var _el$7 = _tmpl$4(),
                                          _el$8 = _el$7.firstChild,
                                          _el$9 = _el$8.nextSibling;
                                        web.className(_el$7, symlinkAddedClassNames);
                                        web.insert(_el$9, newSymlink);
                                        return _el$7;
                                      })(), "."];
                                    }
                                  }), solid.createComponent(solid.Show, {
                                    get when() {
                                      return web.memo(() => !!oldSymlink())() && !newSymlink();
                                    },
                                    get children() {
                                      return ["Symlink", (() => {
                                        var _el$0 = _tmpl$5(),
                                          _el$1 = _el$0.firstChild,
                                          _el$10 = _el$1.nextSibling;
                                        web.insert(_el$10, oldSymlink);
                                        return _el$0;
                                      })(), "deleted."];
                                    }
                                  }), solid.createComponent(solid.Show, {
                                    get when() {
                                      return web.memo(() => !!!oldSymlink())() && newSymlink();
                                    },
                                    get children() {
                                      return ["Symlink", (() => {
                                        var _el$11 = _tmpl$6(),
                                          _el$12 = _el$11.firstChild,
                                          _el$13 = _el$12.nextSibling;
                                        web.insert(_el$13, newSymlink);
                                        return _el$11;
                                      })(), "created."];
                                    }
                                  })];
                                }
                              });
                            }
                          }), solid.createComponent(solid.Show, {
                            get when() {
                              return filePatch.didChangeExecutableMode();
                            },
                            get children() {
                              return solid.createComponent(lib_views_filePatchMetaView, {
                                title: "Mode change",
                                get actionIcon() {
                                  return props.stagingStatus === 'unstaged' ? 'icon-move-down' : 'icon-move-up';
                                },
                                get actionText() {
                                  return props.stagingStatus === 'unstaged' ? 'Stage Mode Change' : 'Unstage Mode Change';
                                },
                                get itemType() {
                                  return props.itemType;
                                },
                                action: () => props.toggleModeChange?.(filePatch),
                                get children() {
                                  return ["File changed mode", (() => {
                                    var _el$14 = _tmpl$7(),
                                      _el$15 = _el$14.firstChild,
                                      _el$18 = _el$15.nextSibling,
                                      _el$16 = _el$18.nextSibling,
                                      _el$17 = _el$16.nextSibling;
                                    web.insert(_el$14, () => executableText[filePatch.getOldMode()], _el$18);
                                    web.insert(_el$17, () => filePatch.getOldMode());
                                    return _el$14;
                                  })(), (() => {
                                    var _el$19 = _tmpl$8(),
                                      _el$20 = _el$19.firstChild,
                                      _el$23 = _el$20.nextSibling,
                                      _el$21 = _el$23.nextSibling,
                                      _el$22 = _el$21.nextSibling;
                                    web.insert(_el$19, () => executableText[filePatch.getNewMode()], _el$23);
                                    web.insert(_el$22, () => filePatch.getNewMode());
                                    return _el$19;
                                  })()];
                                }
                              });
                            }
                          })];
                        }
                      });
                    }
                  })
                }), solid.createComponent(solid.Show, {
                  get when() {
                    return isExpandable();
                  },
                  get children() {
                    return solid.createComponent(solid.Show, {
                      get when() {
                        return position();
                      },
                      keyed: true,
                      children: pos => solid.createComponent(lib_atom_markerLayer.Marker, {
                        invalidate: "never",
                        get bufferRange() {
                          return layoutChanged(), filePatch.getStartRange();
                        },
                        get children() {
                          return solid.createComponent(lib_atom_decoration, {
                            type: "block",
                            get order() {
                              return orderOffset() + 0.1;
                            },
                            position: pos,
                            "class": "github-FilePatchView-controlBlock",
                            get children() {
                              var _el$24 = _tmpl$9(),
                                _el$25 = _el$24.firstChild,
                                _el$26 = _el$25.nextSibling,
                                _el$27 = _el$26.nextSibling;
                              _el$27.addEventListener("click", showDiff);
                              return _el$24;
                            }
                          });
                        }
                      })
                    });
                  }
                }), solid.createComponent(solid.Show, {
                  get when() {
                    return isUnavailable();
                  },
                  get children() {
                    return solid.createComponent(solid.Show, {
                      get when() {
                        return position();
                      },
                      keyed: true,
                      children: pos => solid.createComponent(lib_atom_markerLayer.Marker, {
                        invalidate: "never",
                        get bufferRange() {
                          return layoutChanged(), filePatch.getStartRange();
                        },
                        get children() {
                          return solid.createComponent(lib_atom_decoration, {
                            type: "block",
                            get order() {
                              return orderOffset() + 0.1;
                            },
                            position: pos,
                            "class": "github-FilePatchView-controlBlock",
                            get children() {
                              return _tmpl$0();
                            }
                          });
                        }
                      })
                    });
                  }
                }), solid.createComponent(lib_atom_markerLayer.MarkerLayer, {
                  get children() {
                    return solid.createComponent(solid.For, {
                      get each() {
                        return renderStatus(), filePatch.getHunks();
                      },
                      children: (hunk, index) => {
                        let containsSelection = () => props.selectionMode === 'line' && selectedHunks().has(hunk);
                        let isSelected = () => props.selectionMode === 'hunk' && selectedHunks().has(hunk);
                        let buttonSuffix = () => containsSelection() ? lib_helpers.pluralizeWord(props.selectedRows.size, 'Selected Line', 'Selected Lines') : lib_helpers.pluralizeWord(selectedHunks().size || 1, 'Hunk', 'Hunks');
                        // Re-read on layout changes, like the file headers'
                        // (see `layoutChanged`): hunks outlive a collapse.
                        let startRange = () => {
                          layoutChanged();
                          let startPoint = hunk.getRange().start;
                          return new atom$1.Range(startPoint, startPoint);
                        };
                        return solid.createComponent(lib_atom_markerLayer.Marker, {
                          get ["data-key"]() {
                            return `hunkHeader-${index()}`;
                          },
                          get bufferRange() {
                            return startRange();
                          },
                          invalidate: "never",
                          get children() {
                            return solid.createComponent(lib_atom_decoration, {
                              type: "block",
                              get order() {
                                return orderOffset() + 0.2;
                              },
                              "class": "github-FilePatchView-controlBlock github-FilePatchView-controlBlockHunk",
                              get children() {
                                return solid.createComponent(lib_views_hunkHeaderView, {
                                  get refTarget() {
                                    return refEditor()?.getElement();
                                  },
                                  hunk: hunk,
                                  get isSelected() {
                                    return isSelected();
                                  },
                                  get stagingStatus() {
                                    return props.stagingStatus;
                                  },
                                  selectionMode: "line",
                                  get toggleSelectionLabel() {
                                    return `${toggleVerb()} ${buttonSuffix()}`;
                                  },
                                  get discardSelectionLabel() {
                                    return `Discard ${buttonSuffix()}`;
                                  },
                                  toggleSelection: () => toggleHunkSelection(hunk, containsSelection()),
                                  discardSelection: () => discardHunkSelection(hunk, containsSelection()),
                                  mouseDown: didMouseDownOnHeader,
                                  get itemType() {
                                    return props.itemType;
                                  }
                                });
                              }
                            });
                          }
                        });
                      }
                    });
                  }
                })];
              }
            }), solid.createComponent(solid.Show, {
              get when() {
                return lineDecorationRanges().length > 0;
              },
              get children() {
                return solid.createComponent(lib_atom_markerLayer.MarkerLayer, {
                  get children() {
                    return [solid.createComponent(solid.For, {
                      get each() {
                        return lineDecorationRanges();
                      },
                      children: range => solid.createComponent(lib_atom_markerLayer.Marker, {
                        bufferRange: range,
                        invalidate: "never"
                      })
                    }), solid.createComponent(MiscellaneousDecorations, {
                      "class": "github-FilePatchView-line--selected",
                      line: true,
                      gutter: true,
                      icon: true
                    })];
                  }
                });
              }
            }), solid.createComponent(DecorationsForLayer, {
              get layer() {
                return props.multiFilePatch.getAdditionLayer();
              },
              "class": "github-FilePatchView-line--added",
              icon: true,
              line: true
            }), solid.createComponent(DecorationsForLayer, {
              get layer() {
                return props.multiFilePatch.getDeletionLayer();
              },
              "class": "github-FilePatchView-line--deleted",
              icon: true,
              line: true
            }), solid.createComponent(DecorationsForLayer, {
              get layer() {
                return props.multiFilePatch.getNoNewlineLayer();
              },
              "class": "github-FilePatchView-line--nonewline",
              icon: true,
              line: true
            })];
          }
        });
      }
    }), null);
    web.insert(_el$2, solid.createComponent(solid.Show, {
      get when() {
        return !props.multiFilePatch.anyPresent();
      },
      get children() {
        return _tmpl$();
      }
    }), null);
    solid.createRenderEffect(_p$ => {
      var _v$ = rootClassNames(),
        _v$2 = String(props.multiFilePatch.getMaxLineNumberWidth());
      _v$ !== _p$.e && web.className(_el$, _p$.e = _v$);
      _v$2 !== _p$.t && web.setStyleProperty(_el$2, "--github-line-number-digits", _p$.t = _v$2);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$;
  })();
}

module.exports = MultiFilePatchView;
