import { For, Show, createEffect, createSignal, mergeProps, onCleanup, onMount, splitProps } from 'solid-js';
import cx from 'classnames';
import { Range } from 'atom';
import { CompositeDisposable, Disposable } from 'event-kit';

import { NBSP_CHARACTER, blankLabel, pluralizeWord } from '../helpers';
import AtomTextEditor from '../atom/atom-text-editor';
import Marker from '../atom/marker';
import MarkerLayer from '../atom/marker-layer';
import Decoration from '../atom/decoration';
import Gutter from '../atom/gutter';
import Commands, { Command } from '../atom/commands';
import FilePatchHeaderView from './file-patch-header-view';
import FilePatchMetaView from './file-patch-meta-view';
import HunkHeaderView from './hunk-header-view';
import ChangedFileItem from '../items/changed-file-item';
import CommitDetailItem from '../items/commit-detail-item';
import CommentGutterDecorationController from '../controllers/comment-gutter-decoration-controller';
import IssueishDetailItem from '../items/issueish-detail-item';
import File from '../models/patch/file';

const IS_WINDOWS = process.platform === 'win32';

const executableText = {
  [File.modes.NORMAL]: 'non executable',
  [File.modes.EXECUTABLE]: 'executable',
};

/**
 * @param {Object} props
 * @param {import('atom').MarkerLayer} props.layer
 * @param {boolean=} props.line
 * @param {boolean=} props.gutter
 * @param {boolean=} props.icon
 * @param {string?} props.class
 */
function DecorationsForLayer(props) {
  let [{ layer }, others] = splitProps(props, ['layer']);
  if (layer.getMarkerCount() === 0) return null;

  return (
    <MarkerLayer external={layer}>
      <MiscellaneousDecorations {...others} />
    </MarkerLayer>
  );
}

/**
 * @param {Object} props
 * @param {boolean=} props.line
 * @param {boolean=} props.gutter
 * @param {boolean=} props.icon
 * @param {string=} props.class
 */
function MiscellaneousDecorations(props) {
  return (
    <>
      <Show when={props.line}>
        <Decoration type="line" class={props.class} omitEmptyLastRow={false} />
      </Show>
      <Show when={props.gutter}>
        <Decoration
          type="line-number"
          gutterName="old-line-numbers"
          class={props.class}
          omitEmptyLastRow={false}
        />
        <Decoration
          type="line-number"
          gutterName="new-line-numbers"
          class={props.class}
          omitEmptyLastRow={false}
        />
        <Decoration
          type="gutter"
          gutterName="github-comment-icon"
          class={`github-editorCommentGutterIcon empty ${props.class}`}
          omitEmptyLastRow={false}
        />
      </Show>
      <Show when={props.icon}>
        <Decoration
          type="line-number"
          gutterName="diff-icons"
          class={props.class}
          omitEmptyLastRow={false}
        />
      </Show>
    </>
  )
}

// // Behavior controls
// stagingStatus: PropTypes.oneOf(['staged', 'unstaged']),
// isPartiallyStaged: PropTypes.bool,
// itemType: ItemTypePropType.isRequired,
//
// // Models
// repository: PropTypes.object.isRequired,
// multiFilePatch: MultiFilePatchPropType.isRequired,
// selectionMode: PropTypes.oneOf(['hunk', 'line']).isRequired,
// selectedRows: PropTypes.object.isRequired,
// hasMultipleFileSelections: PropTypes.bool.isRequired,
// hasUndoHistory: PropTypes.bool,
//
// // Review comments
// reviewCommentsLoading: PropTypes.bool,
// reviewCommentThreads: PropTypes.arrayOf(PropTypes.shape({
//   thread: PropTypes.object.isRequired,
//   comments: PropTypes.arrayOf(PropTypes.object).isRequired,
// })),
//
// // Atom environment
// workspace: PropTypes.object.isRequired,
// commands: PropTypes.object.isRequired,
// keymaps: PropTypes.object.isRequired,
// tooltips: PropTypes.object.isRequired,
// config: PropTypes.object.isRequired,
// pullRequest: PropTypes.object,
//
// // Callbacks
// selectedRowsChanged: PropTypes.func,
//
// // Action methods
// switchToIssueish: PropTypes.func,
// diveIntoMirrorPatch: PropTypes.func,
// surface: PropTypes.func,
// openFile: PropTypes.func,
// toggleFile: PropTypes.func,
// toggleRows: PropTypes.func,
// toggleModeChange: PropTypes.func,
// toggleSymlinkChange: PropTypes.func,
// undoLastDiscard: PropTypes.func,
// discardRows: PropTypes.func,
// onWillUpdatePatch: PropTypes.func,
// onDidUpdatePatch: PropTypes.func,
//
// // External refs
// refEditor: RefHolderPropType,
// refInitialFocus: RefHolderPropType,
//
// // for navigating the PR changed files tab
// onOpenFilesTab: PropTypes.func,
// initChangedFilePath: PropTypes.string, initChangedFilePosition: PropTypes.number,
//
// // for opening the reviews dock item
// endpoint: EndpointPropType,
// owner: PropTypes.string,
// repo: PropTypes.string,
// number: PropTypes.number,
// workdirPath: PropTypes.string,
export default function MultiFilePatchView(rawProps) {
  const props = mergeProps({
    onWillUpdatePatch: new Disposable(),
    onDidUpdatePatch: new Disposable(),
    reviewCommentsLoading: false,
    reviewCommentThreads: []
  }, rawProps);

  let [showDiffIconGutter, setShowDiffIconGutter] = createSignal(null);

  let refRoot;
  /** @type {import('atom').TextEditor} */
  let refEditor;
  let refEditorElement;

  let mounted = false;

  let subs = new CompositeDisposable();

  let mouseSelectionInProgress = false;
  let lastMouseMoveLine = null;
  let nextSelectionMode = null;

  // Synchronously maintain the editor's scroll position and logical selection
  // across buffer updates.
  let suppressChanges = false;
  let lastScrollTop = null;
  let lastScrollLeft = null;
  let lastSelectionIndex = null;

  onMount(() => {
    mounted = true;
    measurePerformance('mount');

    window.addEventListener('mouseup', didMouseUp);

    let [firstPatch] = props.multiFilePatch.getFilePatches();
    let [firstHunk] = firstPatch.getHunks();
    if (!firstHunk) return null;

    nextSelectionMode = 'hunk';
    refEditor?.setSelectedBufferRange(firstHunk.getRange());

    subs.add(
      props.config.onDidChange(
        'github.showDiffIconGutter',
        (value) => setShowDiffIconGutter(value)
      )
    );

    if (props.initChangedFilePath && props.initChangedFilePosition >= 0) {
      scrollToFile({
        changedFilePath: props.initChangedFilePath,
        changedFilePosition: props.initChangedFilePosition
      });
    }

    if (props.onOpenFilesTab) {
      subs.add(props.onOpenFilesTab(scrollToFile));
    }
  });

  onCleanup(() => {
    window.removeEventListener('mouseup', didMouseUp);
    subs.dispose();
    mounted = false;
    performance.clearMarks();
    performance.clearMeasures();
  });

  // TODO: componentDidUpdate?

  let refInitialFocus;
  let refLineDecorations;

  createEffect((prevInitialFocus) => {
    if (prevInitialFocus !== props.refInitialFocus) {
      if (props.refInitialFocus) {
        refInitialFocus = props.refInitialFocus;
      }
    }
    return props.refInitialFocus;
  }, props.refInitialFocus);

  createEffect((prevMultiFilePatch) => {
    if (prevMultiFilePatch !== props.multiFilePatch) {
      nextSelectionMode = null;
    }
  }, props.multiFilePatch);

  subs.add(
    props.onWillUpdatePatch(() => {
      if (!refEditor) return;
      suppressChanges = true;
      lastSelectionIndex = props.multiFilePatch.getMaxSelectionIndex(
        props.selectedRows
      );
      // @ts-ignore
      lastScrollTop = refEditor.getElement().getScrollTop();
      // @ts-ignore
      lastScrollLeft = refEditor.getElement().getScrollLeft();
    }),

    props.onDidUpdatePatch((nextPatch) => {
      if (!refEditor) return;
      if (lastSelectionIndex !== null) {
        const nextSelectionRange = nextPatch.getSelectionRangeForIndex(lastSelectionIndex);
        if (props.selectionMode === 'line') {
          nextSelectionMode = 'line';
          refEditor.setSelectedBufferRange(nextSelectionRange);
        } else {
          let nextHunks = new Set(
            Range.fromObject(nextSelectionRange).getRows()
              .map(row => nextPatch.getHunkAt(row))
              .filter(Boolean)
          );
          let nextRanges = nextHunks.size > 0
            ? Array.from(nextHunks, hunk => hunk.getRange())
            : [[[0, 0], [0, 0]]];
          nextSelectionMode = 'hunk';
          refEditor.setSelectedBufferRanges(nextRanges);
        }
      }

      if (lastScrollTop !== null) {
        // @ts-ignore
        refEditor.getElement().setScrollTop(lastScrollTop);
      }
      if (lastScrollLeft !== null) {
        // @ts-ignore
        refEditor.getElement().setScrollLeft(lastScrollLeft);
      }
      suppressChanges = false;
      didChangeSelectedRows();
    })
  );

  const rootClassNames = cx(
    'github-FilePatchView',
    {
      [`github-FilePatchView--${this.props.stagingStatus}`]: props.stagingStatus,
      'github-FilePatchView--blank': !props.multiFilePatch.anyPresent(),
      'github-FilePatchView--hunkMode': props.selectionMode === 'hunk'
    }
  );

  const titleForFilePatchSymlinkView = (filePatch) => {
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
    const command = props.stagingStatus === 'unstaged'
      ? 'github:stage-file-mode-change'
      : 'github:unstage-file-mode-change';

    return <Command command={command} callback={didToggleModeChange} />;
  };

  let stageSymlinkCommand = () => {
    if (!props.multiFilePatch.anyHaveTypechange()) {
      return null;
    }
    const command = props.stagingStatus === 'unstaged'
      ? 'github:stage-symlink-change'
      : 'github:unstage-symlink-change';
    return <Command command={command} callback={didToggleSymlinkChange} />;
  };

  let devModeCommands = () => {
    if (!atom.inDevMode) return null;

    return (
      <>
        <Command command="github-solidjs:inspect-patch" callback={() => {
          // eslint-disable-next-line no-console
          console.log(this.props.multiFilePatch.getPatchBuffer().inspect({
            layerNames: ['patch', 'hunk'],
          }));
        }}
        />
        <Command command="github-solidjs:inspect-regions" callback={() => {
          // eslint-disable-next-line no-console
          console.log(this.props.multiFilePatch.getPatchBuffer().inspect({
            layerNames: ['unchanged', 'deletion', 'addition', 'nonewline'],
          }));
        }}
        />
        <Command command="github-solidjs:inspect-mfp" callback={() => {
          // eslint-disable-next-line no-console
          console.log(this.props.multiFilePatch.inspect());
        }}
        />
      </>
    );
  };


  let isCommitOrIssueishDetailItem = () => (
    [CommitDetailItem, IssueishDetailItem].includes(props.itemType)
  );

  let lineDecorationRanges = () => {
    return Array.from(props.selectedRows, row => Range.fromObject([[row, 0], [row, Infinity]]));
  };

  const undoLastDiscardFromCoreUndo = () => {
    if (!props.hasUndoHistory) return
    let selectedFilePatches = Array.from(getSelectedFilePatches());
    if (props.itemType === ChangedFileItem) {
      props.undoLastDiscard(selectedFilePatches[0]);
    }
  };

  const undoLastDiscardFromButton = (filePatch) => props.undoLastDiscard(filePatch);

  const discardSelectionFromCommand = () => {
    return props.discardRows(props.selectedRows, props.selectionMode);
  };

  const toggleHunkSelection = (hunk, containsSelection) => {
    if (containsSelection) {
      return props.toggleRows(props.selectedRows, props.selectionMode);
    } else {
      let changeRows = new Set(
        hunk.getChanges().reduce((rows, change) => {
          rows.push(...change.getBufferRows());
          return rows;
        }, [])
      );
      return props.toggleRows(changeRows, 'hunk');
    }
  };

  const discardHunkSelection = (hunk, containsSelection) => {
    if (containsSelection) {
      return props.discardRows(props.selectedRows, props.selectionMode);
    } else {
      let changeRows = new Set(
        hunk.getChanges().reduce((rows, change) => {
          rows.push(...change.getBufferRows());
          return rows;
        }, [])
      );
      return props.discardRows(changeRows, 'hunk');
    }
  };

  const didMouseDownOnHeader = (event, hunk) => {
    nextSelectionMode = 'hunk';
    handleSelectionEvent(event, hunk.getRange());
  };

  const didMouseDownOnLineNumber = (event) => {
    let line = event.bufferRow;
    if (line === undefined || isNaN(line)) return;
    nextSelectionMode = 'line';
    if (handleSelectionEvent(event, [[line, 0], [line, Infinity]])) {
      mouseSelectionInProgress = true;
    }
  };

  const didMouseMoveOnLineNumber = (event) => {
    if (!mouseSelectionInProgress) return;

    let line = event.bufferRow;
    if (lastMouseMoveLine === line || line === undefined || isNaN(line)) return;

    lastMouseMoveLine = line;
    nextSelectionMode = 'line';
    handleSelectionEvent(event, [[line, 0], [line, Infinity]], { add: true });
  };

  const didMouseUp = () => mouseSelectionInProgress = false;

  const handleSelectionEvent = (event, rangeLike, opts) => {
    if (event.button !== 0) return false;
    if (event.ctrlKey && !IS_WINDOWS) {
      // Allow the context menu to open.
      return false;
    }

    let options = { add: false, ...opts };

    // Normalize the target selection range.
    let converted = Range.fromObject(rangeLike);
    let range = refEditor ? refEditor.clipBufferRange(converted) : converted;

    if ((event.metaKey || (event.ctrlKey && IS_WINDOWS)) && refEditor) {
      let intersects = false;
      let without = null;

      for (let selection of refEditor.getSelections()) {
        if (!selection.intersectsBufferRange(range)) continue;
        // Remove range from this selection by truncating it to the "near
        // edge" of the range and creating a new selection from the "far
        // edge" to the previous end. Omit either side if it is empty.
        intersects = true;
        const selectionRange = selection.getBufferRange();

        /** @type {import('atom').RangeCompatible[]} */
        const newRanges = [];

        if (!range.start.isEqual(selectionRange.start)) {
          // Include the bit from the selection's previous start to the range's
          // start.
          /** @type {import('atom').PointCompatible} */
          let nudged = range.start;
          if (range.start.column === 0) {
            const lastColumn = refEditor.getBuffer()
              .lineLengthForRow(range.start.row - 1);
            nudged = [range.start.row - 1, lastColumn];
          }

          // @ts-ignore
          newRanges.push([selectionRange.start, wtfNudged]);
        }

        if (!range.end.isEqual(selectionRange.end)) {
          // Include the bit from the range's end to the selection's end.
          /** @type {import('atom').PointCompatible} */
          let nudged = range.end;
          const lastColumn = refEditor.getBuffer()
            .lineLengthForRow(range.end.row);
          if (range.end.column === lastColumn) {
            nudged = [range.end.row + 1, 0];
          }

          // @ts-ignore
          newRanges.push([nudged, selectionRange.end]);
        }

        if (newRanges.length !== 2) {
          throw new Error('Invalid!')
        }

        if (newRanges.length > 0) {
          selection.setBufferRange(newRanges[0]);
          for (const newRange of newRanges.slice(1)) {
            refEditor.addSelectionForBufferRange(
              newRange,
              { reversed: selection.isReversed() }
            );
          }
        } else {
          without = selection;
        }
      }

      if (without !== null) {
        const replacementRanges = refEditor.getSelections()
          .filter(each => each !== without)
          .map(each => each.getBufferRange());
        if (replacementRanges.length > 0) {
          refEditor.setSelectedBufferRanges(replacementRanges);
        }
      }

      if (!intersects) {
        // Add this range as a new, distinct selection.
        refEditor.addSelectionForBufferRange(range);
      }
    } else if ((options.add || event.shiftKey) && refEditor) {
      const lastSelection = refEditor.getLastSelection();
      const lastSelectionRange = lastSelection.getBufferRange();

      // You are now entering the wall of ternery operators. This is your last exit before the tollbooth
      const isBefore = range.start.isLessThan(lastSelectionRange.start);
      const farEdge = isBefore ? range.start : range.end;

      /** @type {[import('atom').Point, import('atom').Point]} */
      const newRange = isBefore ? [farEdge, lastSelectionRange.end] : [lastSelectionRange.start, farEdge];

      lastSelection.setBufferRange(newRange, { reversed: isBefore });
    } else if (refEditor) {
      refEditor.setSelectedBufferRange(range);
    } else {
      console.error(`No editor reference!`);
    }

    return true;
  };

  const didConfirm = () => {
    props.toggleRows(props.selectedRows, props.selectionMode);
  };

  const didToggleSelectionMode = () => {
    let selectedHunks = getSelectedHunks();
    withSelectionMode({
      line() {
        let hunkRanges = selectedHunks.map(hunk => hunk.getRange());
        nextSelectionMode = 'hunk';
        refEditor?.setSelectedBufferRanges(hunkRanges);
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
        refEditor?.setSelectedBufferRanges([
          [[firstChangeRow, 0], [firstChangeRow, Infinity]]
        ]);
      },
    });
  };

  const didToggleModeChange = () => {
    let promises = Array.from(getSelectedFilePatches())
      .filter(fp => fp.didChangeExecutableMode())
      .map(props.toggleModeChange);
    return Promise.all(promises);
  };

  const didToggleSymlinkChange = () => {
    let promises = Array.from(getSelectedFilePatches())
      .filter(fp => fp.hasTypechange())
      .map(props.toggleSymlinkChange);
    return Promise.all(promises);
  };

  const selectNextHunk = () => {
    if (!refEditor) return;
    let nextHunks = new Set(
      withSelectedHunks(hunk => getHunkAfter(hunk) ?? hunk)
    );
    let nextRanges = Array.from(nextHunks, hunk => hunk.getRange());
    nextSelectionMode = 'hunk';
    refEditor.setSelectedBufferRanges(nextRanges);
  };

  const selectPreviousHunk = () => {
    if (!refEditor) return;
    const nextHunks = new Set(
      withSelectedHunks(hunk => getHunkBefore(hunk) ?? hunk),
    );
    const nextRanges = Array.from(nextHunks, hunk => hunk.getRange());
    nextSelectionMode = 'hunk';
    refEditor.setSelectedBufferRanges(nextRanges);
  };

  const didOpenFile = ({ selectedFilePatch }) => {
    if (!refEditor) return;
    let cursorsByFilePatch = new Map();
    let placedRows = new Set();

    for (let cursor of refEditor.getCursors()) {
      let cursorRow = cursor.getBufferPosition().row;
      const hunk = this.props.multiFilePatch.getHunkAt(cursorRow);
      const filePatch = this.props.multiFilePatch.getFilePatchAt(cursorRow);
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
      return props.openFile(selectedFilePatch, [[cursorRow, 0]], true);
    } else {
      const pending = cursorsByFilePatch.size === 1;
      return Promise.all(
        Array.from(cursorsByFilePatch, value => {
          const [filePatch, cursors] = value;
          return props.openFile(filePatch, cursors, pending);
        })
      );
    }
  };

  const getSelectedRows = () => {
    if (!refEditor) return new Set();
    let selections = refEditor.getSelections()
      .map(s => s.getBufferRange())
      .reduce((acc, range) => {
        for (let row of range.getRows()) {
          if (isChangeRow(row)) acc.push(row);
        }
        return acc;
      }, [])
    return new Set(selections);
  };

  const didAddSelection = () => didChangeSelectedRows();
  const didDestroySelection = () => didChangeSelectedRows();

  const didChangeSelectionRange = (event) => {
    if (
      !event ||
      event.oldBufferRange.start.row !== event.newBufferRange.start.row ||
      event.oldBufferRange.end.row !== event.newBufferRange.end.row
    ) {
      return didChangeSelectedRows();
    }
  };

  const didChangeSelectedRows = () => {
    if (suppressChanges) return;

    let nextCursorRows = refEditor?.getCursorBufferPositions().map(p => p.row) ?? [];
    let hasMultipleFileSelections = props.multiFilePatch.spansMultipleFiles(nextCursorRows);

    props.selectedRowsChanged(
      getSelectedRows(),
      nextSelectionMode || 'line',
      hasMultipleFileSelections
    );
  };

  const oldLineNumberLabel = ({ bufferRow, softWrapped }) => {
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

  const newLineNumberLabel = ({ bufferRow, softWrapped }) => {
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

  const withSelectedHunks = (callback) => {
    if (!refEditor) return [];
    let seen = new Set();
    return refEditor.getSelectedBufferRanges()
      .reduce((acc, range) => {
        for (let row of range.getRows()) {
          let hunk = props.multiFilePatch.getHunkAt(row);
          if (!hunk || seen.has(hunk)) continue;

          seen.add(hunk);
          acc.push(callback(hunk));
        }
        return acc;
      }, []);
  };

  const getSelectedFilePatches = () => {
    if (!refEditor) return new Set();
    let patches = new Set();
    for (let range of refEditor.getSelectedBufferRanges()) {
      for (let row of range.getRows()) {
        let patch = props.multiFilePatch.getFilePatchAt(row);
        patches.add(patch);
      }
    }
    return patches;
  };

  const getHunkBefore = (hunk) => {
    let prevRow = hunk.getRange().start.row - 1;
    return props.multiFilePatch.getHunkAt(prevRow);
  };

  const getHunkAfter = (hunk) => {
    let nextRow = hunk.getRange().start.row + 1;
    return props.multiFilePatch.getHunkAt(nextRow);
  };

  const isChangeRow = (bufferRow) => {
    const changeLayers = [
      props.multiFilePatch.getAdditionLayer(),
      props.multiFilePatch.getDeletionLayer()
    ];
    return changeLayers.some(
      layer => layer.findMarkers({ intersectsRow: bufferRow }).length > 0
    );
  };

  const withSelectionMode = (callbacks) => {
    let callback = callbacks[props.selectionMode];
    if (!callback) {
      throw new Error(`Unknown selection mode: ${props.selectionMode}`);
    }
    return callback();
  };

  const pad = (num) => {
    const maxDigits = props.multiFilePatch.getMaxLineNumberWidth();
    if (num === null) {
      return NBSP_CHARACTER.repeat(maxDigits);
    } else {
      return NBSP_CHARACTER.repeat(maxDigits - num.toString().length) + num.toString();
    }
  };

  const scrollToFile = ({ changedFilePath, changedFilePosition }) => {
    if (!refEditor) return;
    let row = props.multiFilePatch.getBufferRowForDiffPosition(changedFilePath, changedFilePosition);
    if (row === null) return null;

    refEditor.scrollToBufferPosition({ row, column: 0 }, { center: true });
    refEditor.setCursorBufferPosition({ row, column: 0 });
  };

  const measurePerformance = (action) => {
    if (
      action !== 'update' && action !== 'mount'
      && performance.getEntriesByName(`MultiFilePatchView-${action}-start`).length === 0
    ) return;

    performance.mark(`MultiFilePatchView-${action}-end`);
    performance.measure(
      `MultiFilePatchView-${action}`,
      `MultiFilePatchView-${action}-start`,
      `MultiFilePatchView-${action}-end`
    );
    performance.clearMarks(`MultiFilePatchView-${action}-start`);
    performance.clearMarks(`MultiFilePatchView-${action}-end`);
    performance.clearMeasures(`MultiFilePatchView-${action}`);
  };

  const oldSymlink = () => props.filePatch.getOldSymlink();
  const newSymlink = () => props.filePatch.getNewSymlink();

  return (
    <div class={rootClassNames} ref={refRoot}>
      <Show when={isCommitOrIssueishDetailItem()}>
        <Commands registry={props.commands} target={refRoot}>
          <Command command="github-solidjs:select-next-hunk" callback={selectNextHunk} />
          <Command command="github-solidjs:select-previous-hunk" callback={selectPreviousHunk} />
          <Command command="github-solidjs:toggle-patch-selection-mode" callback={didToggleSelectionMode} />
        </Commands>
      </Show>

      <Show when={!isCommitOrIssueishDetailItem()}>
        <Commands registry={props.commands} target={refRoot}>
          <Command command="github-solidjs:select-next-hunk" callback={selectNextHunk} />
          <Command command="github-solidjs:select-previous-hunk" callback={selectPreviousHunk} />
          <Command command="core:confirm" callback={didConfirm} />
          <Command command="core:undo" callback={undoLastDiscardFromCoreUndo} />
          <Command command="github-solidjs:discard-selected-lines" callback={discardSelectionFromCommand} />
          <Command command="github-solidjs:jump-to-file" callback={didOpenFile} />
          <Command command="github-solidjs:surface" callback={props.surface} />
          <Command command="github-solidjs:toggle-patch-selection-mode" callback={this.didToggleSelectionMode} />
          {stageModeCommand()}
          {stageSymlinkCommand()}
          {devModeCommands()}
        </Commands>
      </Show>


      <main class="github-FilePatchView-container">
        {/* NON-EMPTY PATCH */}
        <Show when={props.multiFilePatch.anyPresent()}>
          <AtomTextEditor
            workspace={props.workspace}

            buffer={props.multiFilePatch.getBuffer()}
            lineNumberGutterVisible={false}
            autoWidth={false}
            autoHeight={false}
            readOnly={true}
            softWrapped={true}

            didAddSelection={didAddSelection}
            didChangeSelectionRange={didChangeSelectionRange}
            didDestroySelection={didDestroySelection}
            refModel={refEditor}
            hideEmptiness={true}>

            <Gutter
              name="old-line-numbers"
              priority={1}
              class="old"
              type="line-number"
              labelFn={this.oldLineNumberLabel}
              onMouseDown={didMouseDownOnLineNumber}
              onMouseMove={didMouseMoveOnLineNumber}
            />
            <Gutter
              name="new-line-numbers"
              priority={2}
              class="new"
              type="line-number"
              labelFn={this.newLineNumberLabel}
              onMouseDown={didMouseDownOnLineNumber}
              onMouseMove={didMouseMoveOnLineNumber}
            />
            <Gutter
              name="github-comment-icon"
              priority={3}
              class="comment"
              type="decorated"
            />
            <Show when={showDiffIconGutter()}>
              <Gutter
                name="diff-icons"
                priority={4}
                type="line-number"
                class="icons"
                labelFn={blankLabel}
                onMouseDown={didMouseDownOnLineNumber}
                onMouseMove={didMouseMoveOnLineNumber}
              />
            </Show>

            {/* PR COMMENT ICONS */}
            <Show when={props.itemType === IssueishDetailItem && !props.reviewCommentsLoading}>
              <For each={props.reviewCommentThreads}>
                {({ comments, thread }) => {
                  let { path, position } = comments[0];
                  if (props.multiFilePatch.getPatchForPath(path)) {
                    return null;
                  }

                  let row = props.multiFilePatch.getBufferRowForDiffPosition(path, position);
                  if (row === null) return null;

                  let isRowSelected = props.selectedRows.has(row);

                  return (
                    <CommentGutterDecorationController
                      key={`github-comment-gutter-decoration-${thread.id}`}
                      commentRow={row}
                      threadId={thread.id}
                      workspace={props.workspace}
                      endpoint={props.endpoint}
                      owner={props.owner}
                      repo={props.repo}
                      number={props.number}
                      workdir={props.workdirPath}
                      extraClasses={isRowSelected ? ['github-FilePatchView-line--selected'] : []}
                      parent={'MultiFilePatchView'}
                    />
                  );
                }}
              </For>
            </Show>

            {/* FILE PATCH DECORATIONS */}
            <For each={props.multiFilePatch.getFilePatches()}>
              {(filePatch, orderOffset) => {
                let rs = filePatch.getRenderStatus();
                let isCollapsed = !rs.isVisible();
                let isExpandable = rs.isExpandable();
                let isUnavailable = isCollapsed && !isExpandable;
                let isEmpty = filePatch.getMarker().getRange().isEmpty();
                let atEnd = filePatch.getStartRange().start.isEqual(
                  props.multiFilePatch.getBuffer().getEndPosition()
                );
                let position = isEmpty && atEnd ? 'after' : 'before';

                let symlinkRemovedClassNames = cx(
                  'github-FilePatchView-metaDiff',
                  'github-FilePatchView-metaDiff--fullWidth',
                  'github-FilePatchView-metaDiff--removed'
                );

                let symlinkAddedClassNames = cx(
                  'github-FilePatchView-metaDiff',
                  'github-FilePatchView-metaDiff--fullWidth',
                  'github-FilePatchView-metaDiff--added'
                );

                const toggleVerb = props.stagingStatus === 'unstaged' ? 'Stage' : 'Unstage';

                let selectedHunks = new Set(
                  Array.from(props.selectedRows, row => props.multiFilePatch.getHunkAt(row))
                );

                const showDiff = () => props.multiFilePatch.expandFilePatch(filePatch);

                return (
                  <>
                    <Marker invalidate="never" bufferRange={filePatch.getStartRange()}>
                      <Decoration
                        type="block"
                        position={position}
                        order={orderOffset}
                        class="github-FilePatchView-controlBlock"
                      >
                        <FilePatchHeaderView
                          itemType={props.itemType}
                          relPath={filePatch.getPath()}
                          newPath={filePatch.getStatus() === 'renamed' ? filePatch.getNewPath() : null}
                          stagingStatus={props.stagingStatus}
                          isPartiallyStaged={props.isPartiallyStaged}
                          hasUndoHistory={props.hasUndoHistory}
                          hasMultipleFileSelections={props.hasMultipleFileSelections}

                          tooltips={props.tooltips}

                          undoLastDiscard={() => undoLastDiscardFromButton(filePatch)}
                          diveIntoMirrorPatch={() => props.diveIntoMirrorPatch(filePatch)}
                          openFile={() => didOpenFile({ selectedFilePatch: filePatch })}
                          toggleFile={() => props.toggleFile(filePatch)}

                          isCollapsed={isCollapsed}
                          triggerCollapse={() => props.multiFilePatch.collapseFilePatch(filePatch)}
                          triggerExpand={() => props.multiFilePatch.expandFilePatch(filePatch)}
                        />

                        {/* Symlink change */}
                        <Show when={filePatch.hasSymlink()}>
                          <FilePatchMetaView
                            title={titleForFilePatchSymlinkView(filePatch)}
                            actionId={props.stagingStatus === 'unstaged' ? 'icon-move-down' : 'icon-move-up'}
                            actionText={props.stagingStatus === 'unstaged' ? 'Stage Symlink Change' : 'Unstage Symlink Change'}
                            itemType={props.itemType}
                            action={() => props.toggleSymlinkChange(filePatch)}
                          >
                            <Show when={filePatch.getOldSymlink() && filePatch.getNewSymlink()}>
                              Symlink changed
                              <span class={symlinkRemovedClassNames}>from <code>{filePatch.getOldSymlink()}</code></span>
                              <span class={symlinkAddedClassNames}>to <code>{filePatch.getNewSymlink()}</code></span>.
                            </Show>
                            <Show when={filePatch.getOldSymlink() && !filePatch.getNewSymlink()}>
                              Symlink
                              <span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--removed">
                                to <code>{filePatch.getOldSymlink()}</code>
                              </span>
                              deleted.
                            </Show>
                            <Show when={!filePatch.getOldSymlink()}>
                              Symlink
                              <span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--added">
                                to <code>{newSymlink()}</code>
                              </span>
                              created.
                            </Show>
                          </FilePatchMetaView>
                        </Show>

                        {/* File executable mode changed */}
                        <Show when={filePatch.didChangeExecutableMode()}>
                          <FilePatchMetaView
                            title="Mode change"
                            actionIcon={props.stagingStatus === 'unstaged' ? 'icom-move-down' : 'icon-move-up'}
                            actionText={props.stagingStatus === 'unstaged' ? 'Stage Mode Change' : 'Unstage Mode Change'}
                            itemType={props.itemType}
                            action={() => props.toggleModeChange(filePatch)}
                          >
                            File changed mode
                            <span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--removed">
                              from {executableText[filePatch.getOldMode()]} <code>{filePatch.getOldMode()}</code>
                            </span>
                            <span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--added">
                              to {executableText[filePatch.getNewMode()]} <code>{filePatch.getNewMode()}</code>
                            </span>
                          </FilePatchMetaView>
                        </Show>
                      </Decoration>
                    </Marker>

                    {/* Diff gate */}
                    <Show when={isExpandable}>
                      <Marker invalidate="never" bufferRange={filePatch.getStartRange()}>
                        <Decoration
                          type="b;ocl"
                          order={orderOffset() + 0.1}
                          position={position}
                          class="github-FilePatchView-controlBlock"
                        >
                          <p class="github-FilePatchView-message icon icon-info">
                            Large diffs are collapsed by default for performance reasons.
                            <br />
                            <button class="github-FilePatchView-showDiffButton" onClick={showDiff}> Load Diff</button>
                          </p>
                        </Decoration>
                      </Marker>
                    </Show>

                    {/* Diff unavailable */}
                    <Show when={isUnavailable}>
                      <Marker invalidate="never" bufferRange={filePatch.getStartRange()}>
                        <Decoration
                          type="block"
                          order={orderOffset() + 0.1}
                          position={position}
                          class="github-FilePatchView-controlBlock"
                        >
                          <p class="github-FilePatchView-message icon icon-warning">
                            This diff is too large to load at all. Use the command line to view it.
                          </p>
                        </Decoration>
                      </Marker>
                    </Show>

                    {/* HUNK HEADERS */}
                    <MarkerLayer>
                      <For each={filePatch.getHunks()}>
                        {(hunk, index) => {
                          let containsSelection = props.selectionMode === 'line' && selectedHunks.has(hunk);
                          let isSelected = props.selectionMode === 'hunk' && selectedHunks.has(hunk);

                          let buttonSuffix = '';
                          if (containsSelection) {
                            buttonSuffix = pluralizeWord(props.selectedRows.size, 'Selected Line', 'Selected Lines');
                          } else {
                            buttonSuffix = pluralizeWord(selectedHunks.size, 'Hunk', 'Hunks');
                          }

                          let toggleSelectionLabel = `${toggleVerb} ${buttonSuffix}`;
                          let discardSelectionLabel = `Discard ${buttonSuffix}`;

                          let startPoint = hunk.getRange().start;
                          let startRange = new Range(startPoint, startPoint);

                          return (
                            <Marker data-key={`hunkHeader-${index()}`} bufferRange={startRange} invalidate="never">
                              <Decoration type="block" order={orderOffset() + 0.2} class="github-FilePatchView-controlBlock">
                                <HunkHeaderView
                                  refTarget={refEditorElement}
                                  hunk={hunk}
                                  isSelected={isSelected}
                                  stagingStatus={props.stagingStatus}
                                  selectionMode="line"
                                  toggleSelectionLabel={toggleSelectionLabel}
                                  discardSelectionLabel={discardSelectionLabel}

                                  tooltops={props.tooltips}
                                  keymaps={props.keymaps}

                                  toggleSelection={() => toggleHunkSelection(hunk, containsSelection)}
                                  discardSelection={() => discardHunkSelection(hunk, containsSelection)}
                                  mouseDown={didMouseDownOnHeader}
                                  itemType={props.itemType}
                                />
                              </Decoration>
                            </Marker>
                          );
                        }}
                      </For>
                    </MarkerLayer>
                  </>
                )
              }}
            </For>

            {/* LINE DECORATIONS */}
            {this.renderLineDecorations(
              Array.from(this.props.selectedRows, row => Range.fromObject([[row, 0], [row, Infinity]])),
              'github-FilePatchView-line--selected',
              { gutter: true, icon: true, line: true },
            )}
            <Show when={lineDecorationRanges().length > 0}>
              <MarkerLayer handleLayer={refLineDecorations}>
                <For each={lineDecorationRanges()}>
                  {(range, index) => (
                    <Marker
                      bufferRange={range}
                      invalidate="never"
                    />
                  )}
                </For>
                <MiscellaneousDecorations
                  class="github-FilePatchView-line--selected"
                  line={true}
                  gutter={true}
                  icon={true}
                />
              </MarkerLayer>
            </Show>

            {/* ADDITION LAYER DECORATIONS */}
            <DecorationsForLayer
              layer={/** @type {import('atom').MarkerLayer} */ (props.multiFilePatch.getAdditionLayer())}
              class="github-FilePatchView-line--added"
              icon={true}
              line={true}
            />

            {/* DELETION LAYER DECORATIONS */}
            <DecorationsForLayer
              layer={props.multiFilePatch.getDeletionLayer()}
              class="github-FilePatchView-line--deleted"
              icon={true}
              line={true}
            />

            {/* NO-NEWLINE LAYER DECORATIONS */}
            <DecorationsForLayer
              layer={props.multiFilePatch.getNoNewlineLayer()}
              class="github-FilePatchView-line--nonewline"
              icon={true}
              line={true}
            />
          </AtomTextEditor>
        </Show>

        {/* EMPTY PATCH */}
        <Show when={!props.multiFilePatch.anyPresent()}>
          <p class="github-FilePatchView-message icon icon-info">No changes to display</p>;
        </Show>
      </main>
    </div>
  );

}
