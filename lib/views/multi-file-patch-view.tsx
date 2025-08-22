import { For, Ref, Show, createEffect, createSignal, mergeProps, on, onCleanup, onMount, splitProps } from 'solid-js';
import cx from 'classnames';
import { CommandRegistry, Config, DecorationOptions, KeymapManager, Point, PointCompatible, Range, RangeCompatible, TextEditor, TooltipManager, Workspace } from 'atom';
import { CompositeDisposable, Disposable } from 'event-kit';

import { NBSP_CHARACTER, assignRef, blankLabel, pluralizeWord } from '../helpers';
import AtomTextEditor from '../atom/atom-text-editor';
import Marker from '../atom/marker';
import MarkerLayer from '../atom/marker-layer';
import Decoration from '../atom/decoration';
import Gutter from '../atom/gutter';
import Commands, { Command } from '../atom/commands';
import FilePatchHeaderView from './file-patch-header-view';
import FilePatchMetaView from './file-patch-meta-view';
import HunkHeaderView from './hunk-header-view';
import CommentGutterDecorationController from '../controllers/comment-gutter-decoration-controller';
import File from '../models/patch/file';
import Repository from '../models/repository';
import MultiFilePatch from '../models/patch/multi-file-patch';
import FilePatch from '../models/patch/file-patch';
import Hunk from '../models/patch/hunk';

const IS_WINDOWS = process.platform === 'win32';

export type ItemType = 'ChangedFileItem' | 'CommitDetailItem' | 'IssueishDetailItem' | 'CommitPreviewItem';
export type SelectionMode = 'hunk' | 'line'

const executableText = {
  [File.modes.NORMAL]: 'non executable',
  [File.modes.EXECUTABLE]: 'executable',
};

interface DecorationsForLayerProps {
  layer: MarkerLayer
  class?: string
  line?: boolean
  gutter?: boolean
  icon?: boolean
}

function DecorationsForLayer(props: DecorationsForLayerProps) {
  let [{ layer }, others] = splitProps(props, ['layer']);
  if (layer.getMarkerCount() === 0) return null;

  return (
    <MarkerLayer external={layer}>
      <MiscellaneousDecorations {...others} />
    </MarkerLayer>
  );
}

interface MiscellaneousDecorationsProps {
  class?: string
  line?: boolean
  gutter?: boolean
  icon?: boolean
}

function MiscellaneousDecorations(props: MiscellaneousDecorationsProps) {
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

export type ReviewCommentThread = {
  comments: ReviewComment[],
  thread: {
    id: string
  }
}

// TEMP
type ReviewComment = {
  path: string
  position: number
};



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

type OpenFilesTabEvent = {
  changedFilePath: string;
  changedFilePosition: number;
};

interface MultiFilePatchViewProps {
  // Behavior controls
  stagingStatus?: 'staged' | 'unstaged'
  isPartiallyStaged?: boolean
  itemType: ItemType

  // Models
  repository: Repository
  multiFilePatch: MultiFilePatch
  selectionMode: SelectionMode
  selectedRows: Set<number>
  hasMultipleFileSelections: boolean
  hasUndoHistory?: boolean

  // Review comments
  reviewCommentsLoading?: boolean
  reviewCommentThreads?: ReviewCommentThread[] // TODO
  pullRequest?: unknown // TODO

  // Atom environment
  commands: CommandRegistry
  config: Config
  keymaps: KeymapManager
  tooltips: TooltipManager
  workspace: Workspace

  // Callbacks
  selectedRowsChanged(
    selectedRows: Set<number>,
    selectionMode: SelectionMode,
    hasMultipleFileSelections: boolean
  ): void;

  // Action methods
  switchToIssueish?(): void;
  diveIntoMirrorPatch?(filePatch: FilePatch): void;
  surface?(): void;
  openFile?(
    filePatch: FilePatch,
    cursorPositions: PointCompatible[],
    isPending: boolean
  ): void;
  toggleFile?(filePatch: FilePatch): void;
  toggleRows?(selectedRows: Set<number>, selectionMode: SelectionMode): void;
  toggleModeChange?(filePatch: FilePatch): void;
  toggleSymlinkChange?(filePatch: FilePatch): void;
  undoLastDiscard?(filePatch: FilePatch): void;
  discardRows?(selectedRows: Set<number>, selectionMode: SelectionMode): void;
  onDidUpdatePatch?(): void;
  onWillUpdatePatch?(): void;

  // External refs
  refEditor?: Ref<TextEditor>
  refInitialFocus?: HTMLElement

  // For navigating the PR "changed files" tab
  onOpenFilesTab?(callback: (event: OpenFilesTabEvent) => void): Disposable
  initChangedFilePath?: string
  initChangedFilePosition?: number

  // For opening the reviews dock item
  endpoint?: unknown // TODO
  owner?: string
  repo?: string
  number?: string
  workdirPath?: string
}

export default function MultiFilePatchView(rawProps: MultiFilePatchViewProps) {
  const props = mergeProps({
    onWillUpdatePatch: new Disposable(),
    onDidUpdatePatch: new Disposable(),
    reviewCommentsLoading: false,
    reviewCommentThreads: []
  }, rawProps);

  let [showDiffIconGutter, setShowDiffIconGutter] = createSignal<boolean>(false);

  // let [editor, setEditor] = createSignal<TextEditor>();

  // The root `div` of this component.
  let refRoot: HTMLDivElement | undefined;
  let refEditor: TextEditor | undefined;

  let subs = new CompositeDisposable();

  let mouseSelectionInProgress = false;
  let lastMouseMoveLine: number | null = null;
  let nextSelectionMode: MultiFilePatchViewProps['selectionMode'] | null = null;

  // Synchronously maintain the editor's scroll position and logical selection
  // across buffer updates.
  let suppressChanges = false;
  let lastScrollTop: number | null = null;
  let lastScrollLeft: number | null = null;
  let lastSelectionIndex: number | null = null;

  onMount(() => {
    window.addEventListener('mouseup', didMouseUp);

    let [firstPatch] = props.multiFilePatch.getFilePatches();
    let [firstHunk] = firstPatch.getHunks();
    if (!firstHunk) return null;

    nextSelectionMode = 'hunk';
    refEditor?.setSelectedBufferRange(firstHunk.getRange());

    subs.add(
      props.config.onDidChange(
        'github.showDiffIconGutter',
        ({ newValue }) => setShowDiffIconGutter(newValue as boolean)
      )
    );

    if (props.initChangedFilePath && (props.initChangedFilePosition ?? 0) >= 0) {
      scrollToFile({
        changedFilePath: props.initChangedFilePath,
        changedFilePosition: props.initChangedFilePosition ?? 0
      });
    }

    if (props.onOpenFilesTab) {
      subs.add(props.onOpenFilesTab(scrollToFile));
    }

    if (props.refEditor && !!refEditor) {
      assignRef(props.refEditor, refEditor);
    }
  });

  onCleanup(() => {
    window.removeEventListener('mouseup', didMouseUp);
    subs.dispose();
    performance.clearMarks();
    performance.clearMeasures();
  });

  const [lineDecorationsLayer, setLineDecorationsLayer] = createSignal<MarkerLayer | undefined>();

  createEffect(
    on(
      () => props.multiFilePatch,
      (prev, curr) => {
        if (prev !== curr) nextSelectionMode = null;
      }
    )
  );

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

  const rootClassNames = () => cx(
    'github-FilePatchView',
    {
      [`github-FilePatchView--${props.stagingStatus}`]: props.stagingStatus,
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
          console.log(props.multiFilePatch.getPatchBuffer().inspect({
            layerNames: ['patch', 'hunk'],
          }));
        }}
        />
        <Command command="github-solidjs:inspect-regions" callback={() => {
          // eslint-disable-next-line no-console
          console.log(props.multiFilePatch.getPatchBuffer().inspect({
            layerNames: ['unchanged', 'deletion', 'addition', 'nonewline'],
          }));
        }}
        />
        <Command command="github-solidjs:inspect-mfp" callback={() => {
          // eslint-disable-next-line no-console
          console.log(props.multiFilePatch.inspect());
        }}
        />
      </>
    );
  };

  let isCommitOrIssueishDetailItem = () => (
    ['CommitDetailItem', 'IssueishDetailItem'].includes(props.itemType)
  );

  let lineDecorationRanges = () => {
    return Array.from(props.selectedRows, row => Range.fromObject([[row, 0], [row, Infinity]]));
  };

  const undoLastDiscardFromCoreUndo = () => {
    if (!props.hasUndoHistory) return
    let selectedFilePatches = Array.from(getSelectedFilePatches());
    if (props.itemType === 'ChangedFileItem') {
      props.undoLastDiscard?.(selectedFilePatches[0]);
    }
  };

  const undoLastDiscardFromButton = (filePatch) => props.undoLastDiscard?.(filePatch);

  const discardSelectionFromCommand = () => {
    return props.discardRows?.(props.selectedRows, props.selectionMode);
  };

  const toggleHunkSelection = (hunk: Hunk, containsSelection: boolean) => {
    if (containsSelection) {
      return props.toggleRows?.(props.selectedRows, props.selectionMode);
    } else {
      let changeRows = new Set<number>(
        hunk.getChanges().reduce<number[]>((rows, change) => {
          rows.push(...change.getBufferRows());
          return rows;
        }, [])
      );
      return props.toggleRows?.(changeRows, 'hunk');
    }
  };

  const discardHunkSelection = (hunk: Hunk, containsSelection: boolean) => {
    if (containsSelection) {
      return props.discardRows?.(props.selectedRows, props.selectionMode);
    } else {
      let changeRows = new Set<number>(
        hunk.getChanges().reduce<number[]>((rows, change) => {
          rows.push(...change.getBufferRows());
          return rows;
        }, [])
      );
      return props.discardRows?.(changeRows, 'hunk');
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

  const handleSelectionEvent = (
    event: MouseEvent,
    rangeLike: RangeCompatible,
    opts: { add?: boolean } = {}
  ) => {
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

        const newRanges: RangeCompatible[] = [];

        if (!range.start.isEqual(selectionRange.start)) {
          // Include the bit from the selection's previous start to the range's
          // start.
          let nudged: PointCompatible = range.start;
          if (range.start.column === 0) {
            const lastColumn = refEditor.getBuffer()
              .lineLengthForRow(range.start.row - 1);
            nudged = [range.start.row - 1, lastColumn];
          }

          // @ts-ignore
          newRanges.push([selectionRange.start, nudged]);
        }

        if (!range.end.isEqual(selectionRange.end)) {
          // Include the bit from the range's end to the selection's end.
          let nudged: PointCompatible = range.end;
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

      const newRange: [Point, Point] = isBefore ? [farEdge, lastSelectionRange.end] : [lastSelectionRange.start, farEdge];

      lastSelection.setBufferRange(newRange, { reversed: isBefore });
    } else if (refEditor) {
      refEditor.setSelectedBufferRange(range);
    } else {
      console.error('[MultiFilePatchView] No editor reference!');
    }

    return true;
  };

  const didConfirm = () => {
    props.toggleRows?.(props.selectedRows, props.selectionMode);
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

  const didToggleModeChange = async () => {
    let promises = Array.from(getSelectedFilePatches())
      .filter(fp => fp.didChangeExecutableMode())
      .map(() => fp => props.toggleModeChange?.(fp));
    await Promise.all(promises);
  };

  const didToggleSymlinkChange = async () => {
    let promises = Array.from(getSelectedFilePatches())
      .filter(fp => fp.hasTypechange())
      .map(fp => props.toggleSymlinkChange?.(fp));
    await Promise.all(promises);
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

  const didOpenFile = (selectedFilePatch?: FilePatch) => {
    if (!refEditor) return;
    let cursorsByFilePatch = new Map();
    let placedRows = new Set();

    for (let cursor of refEditor.getCursors()) {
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
      return Promise.all(
        Array.from(cursorsByFilePatch, value => {
          const [filePatch, cursors] = value;
          return props.openFile?.(filePatch, cursors, pending);
        })
      );
    }
  };

  const getSelectedRows = () => {
    if (!refEditor) return new Set<number>();
    let selections = refEditor.getSelections()
      .map(s => s.getBufferRange())
      .reduce<number[]>((acc, range) => {
        for (let row of range.getRows()) {
          if (isChangeRow(row)) acc.push(row);
        }
        return acc;
      }, [])
    return new Set<number>(selections);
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

  const oldLineNumberLabel = (
    { bufferRow, softWrapped }: { bufferRow: number, softWrapped: boolean }
  ) => {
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

  const newLineNumberLabel = (
    { bufferRow, softWrapped }: { bufferRow: number, softWrapped: boolean }
  ) => {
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

  const withSelectedHunks = <TReturnValue = unknown>(
    callback: (hunk: Hunk) => TReturnValue
  ): TReturnValue[] => {
    if (!refEditor) return [];
    let seen = new Set();
    return refEditor.getSelectedBufferRanges()
      .reduce<TReturnValue[]>((acc, range) => {
        for (let row of range.getRows()) {
          let hunk = props.multiFilePatch.getHunkAt(row);
          if (!hunk || seen.has(hunk)) continue;

          seen.add(hunk);
          acc.push(callback(hunk));
        }
        return acc;
      }, []);
  };

  const getSelectedFilePatches = (): Set<FilePatch> => {
    if (!refEditor) return new Set();
    let patches = new Set<FilePatch>();
    for (let range of refEditor.getSelectedBufferRanges()) {
      for (let row of range.getRows()) {
        let patch = props.multiFilePatch.getFilePatchAt(row);
        if (!patch) continue;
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

  const scrollToFile = (
    { changedFilePath, changedFilePosition }: {
      changedFilePath: string,
      changedFilePosition: number
    }
  ) => {
    if (!refEditor) return;
    let row = props.multiFilePatch.getBufferRowForDiffPosition(changedFilePath, changedFilePosition);
    if (row === null) return null;

    refEditor.scrollToBufferPosition({ row, column: 0 }, { center: true });
    refEditor.setCursorBufferPosition({ row, column: 0 });
  };

  // const measurePerformance = (action) => {
  //   // if (
  //   //   action !== 'update' && action !== 'mount'
  //   //   && performance.getEntriesByName(`MultiFilePatchView-${action}-start`).length === 0
  //   // ) return;
  //   //
  //   // performance.mark(`MultiFilePatchView-${action}-end`);
  //   // performance.measure(
  //   //   `MultiFilePatchView-${action}`,
  //   //   `MultiFilePatchView-${action}-start`,
  //   //   `MultiFilePatchView-${action}-end`
  //   // );
  //   // performance.clearMarks(`MultiFilePatchView-${action}-start`);
  //   // performance.clearMarks(`MultiFilePatchView-${action}-end`);
  //   // performance.clearMeasures(`MultiFilePatchView-${action}`);
  // };

  return (
    <div class={rootClassNames()} ref={refRoot}>
      <Show when={isCommitOrIssueishDetailItem() && refRoot}>
        <Commands registry={props.commands} target={refRoot!}>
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
          <Command command="github-solidjs:jump-to-file" callback={() => void didOpenFile()} />
          <Command command="github-solidjs:surface" callback={() => void props.surface?.()} />
          <Command command="github-solidjs:toggle-patch-selection-mode" callback={didToggleSelectionMode} />
          {stageModeCommand()}
          {stageSymlinkCommand()}
          {devModeCommands()}
        </Commands>
      </Show>


      <main class="github-FilePatchView-container">
        {/* NON-EMPTY PATCH */}
        <Show when={props.multiFilePatch.anyPresent()}>
          <AtomTextEditor
            refModel={refEditor}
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
            hideEmptiness={true}>

            <Gutter
              name="old-line-numbers"
              priority={1}
              class="old"
              type="line-number"
              labelFn={oldLineNumberLabel}
              onMouseDown={didMouseDownOnLineNumber}
              onMouseMove={didMouseMoveOnLineNumber}
            />
            <Gutter
              name="new-line-numbers"
              priority={2}
              class="new"
              type="line-number"
              labelFn={newLineNumberLabel}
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
            <Show when={props.itemType === 'IssueishDetailItem' && !props.reviewCommentsLoading}>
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
                console.log('[MultiFilePatchView] rendering decoration for patch:', filePatch, 'order:', orderOffset);
                let rs = filePatch.getRenderStatus();
                let isCollapsed = !rs.isVisible();
                let isExpandable = rs.isExpandable();
                let isUnavailable = isCollapsed && !isExpandable;
                let isEmpty = filePatch.getMarker().getRange().isEmpty();
                let atEnd = filePatch.getStartRange().start.isEqual(
                  props.multiFilePatch.getBuffer().getEndPosition()
                );

                let position: DecorationOptions['position'] = isEmpty && atEnd ? 'after' : 'before';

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
                const oldSymlink = () => filePatch.getOldSymlink();
                const newSymlink = () => filePatch.getNewSymlink();

                return (
                  <>
                    <Marker invalidate="never" bufferRange={filePatch.getStartRange()}>
                      <Decoration
                        type="block"
                        position={position}
                        order={orderOffset()}
                        class="github-FilePatchView-controlBlock"
                      >
                        <FilePatchHeaderView
                          itemType={props.itemType}
                          relPath={filePatch.getPath()!}
                          newPath={filePatch.getStatus() === 'renamed' ? filePatch.getNewPath() ?? undefined : undefined}
                          stagingStatus={props.stagingStatus!}
                          isPartiallyStaged={props.isPartiallyStaged}
                          hasUndoHistory={props.hasUndoHistory}
                          hasMultipleFileSelections={props.hasMultipleFileSelections}

                          tooltips={props.tooltips}

                          undoLastDiscard={() => undoLastDiscardFromButton(filePatch)}
                          diveIntoMirrorPatch={() => props.diveIntoMirrorPatch?.(filePatch)}
                          openFile={() => didOpenFile(filePatch)}
                          toggleFile={() => props.toggleFile?.(filePatch)}

                          isCollapsed={isCollapsed}
                          triggerCollapse={() => props.multiFilePatch.collapseFilePatch(filePatch)}
                          triggerExpand={() => props.multiFilePatch.expandFilePatch(filePatch)}
                        />

                        {/* Symlink change */}
                        <Show when={filePatch.hasSymlink()}>
                          <FilePatchMetaView
                            title={titleForFilePatchSymlinkView(filePatch)}
                            actionIcon={props.stagingStatus === 'unstaged' ? 'icon-move-down' : 'icon-move-up'}
                            actionText={props.stagingStatus === 'unstaged' ? 'Stage Symlink Change' : 'Unstage Symlink Change'}
                            itemType={props.itemType}
                            action={() => props.toggleSymlinkChange?.(filePatch)}
                          >
                            <Show when={oldSymlink() && newSymlink()}>
                              Symlink changed
                              <span class={symlinkRemovedClassNames}>from <code>{oldSymlink()}</code></span>
                              <span class={symlinkAddedClassNames}>to <code>{newSymlink()}</code></span>.
                            </Show>
                            <Show when={oldSymlink() && !newSymlink()}>
                              Symlink
                              <span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--removed">
                                to <code>{oldSymlink()}</code>
                              </span>
                              deleted.
                            </Show>
                            <Show when={!oldSymlink() && newSymlink()}>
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
                            action={() => props.toggleModeChange?.(filePatch)}
                          >
                            File changed mode
                            <span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--removed">
                              from {executableText[filePatch.getOldMode()!]} <code>{filePatch.getOldMode()}</code>
                            </span>
                            <span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--added">
                              to {executableText[filePatch.getNewMode()!]} <code>{filePatch.getNewMode()}</code>
                            </span>
                          </FilePatchMetaView>
                        </Show>
                      </Decoration>
                    </Marker>

                    {/* Diff gate */}
                    <Show when={isExpandable}>
                      <Marker invalidate="never" bufferRange={filePatch.getStartRange()}>
                        <Decoration
                          type="block"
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

                    {/* HUNK HEADERS (hunk-specific actions) */}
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

                          console.log('[MultiFilePatchView] rendering HunkHeaderView for hunk:', hunk);

                          return (
                            <Marker data-key={`hunkHeader-${index()}`} bufferRange={startRange} invalidate="never">
                              <Decoration type="block" order={orderOffset() + 0.2} class="github-FilePatchView-controlBlock github-FilePatchView-controlBlockHunk">
                                <HunkHeaderView
                                  refTarget={refEditor?.getElement()}
                                  hunk={hunk}
                                  isSelected={isSelected}
                                  stagingStatus={props.stagingStatus}
                                  selectionMode="line"
                                  toggleSelectionLabel={toggleSelectionLabel}
                                  discardSelectionLabel={discardSelectionLabel}

                                  tooltips={props.tooltips}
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

            {/* LINE DECORATIONS (green/red backgrounds for deletions/additions) */}
            <Show when={lineDecorationRanges().length > 0}>
              <MarkerLayer handleLayer={setLineDecorationsLayer}>
                <For each={lineDecorationRanges()}>
                  {(range) => <Marker bufferRange={range} invalidate="never" />}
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
