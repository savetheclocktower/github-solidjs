import {
  DecorationOptions,
  DisposableLike,
  LineDataEvent,
  Point,
  PointCompatible,
  Range,
  RangeCompatible,
  SelectionChangedEvent,
  TextEditor
} from 'atom';
import cx from 'classnames';
import { Disposable } from 'event-kit';
import {
  createEffect,
  createMemo,
  createSignal,
  For,
  mergeProps,
  on,
  onCleanup,
  onMount,
  Show,
  splitProps,
  untrack
} from 'solid-js';

import AtomTextEditor from '../atom/atom-text-editor';
import Commands, { Command } from '../atom/commands';
import Decoration from '../atom/decoration';
import Gutter from '../atom/gutter';
import Marker from '../atom/marker';
import MarkerLayer from '../atom/marker-layer';

import { Endpoint } from '../models/endpoint';
import File from '../models/patch/file';
import FilePatch from '../models/patch/file-patch';
import Hunk from '../models/patch/hunk';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';

import CommentGutterDecorationController from '../controllers/comment-gutter-decoration-controller';

import { blankLabel, NBSP_CHARACTER, pluralizeWord } from '../helpers';
import { useConfig } from '../hooks/use-config';
import { useModelValue } from '../hooks/use-model-value';
import { commandName, COMMENT_ICON_GUTTER, configKey } from '../package-config';
import Console from '../utils/console';
import { RefCallback } from '../utils/types';

import FilePatchHeaderView from './file-patch-header-view';
import FilePatchMetaView from './file-patch-meta-view';
import HunkHeaderView from './hunk-header-view';

const IS_WINDOWS = process.platform === 'win32';

const DEBUG = false;
const CONSOLE = new Console('[MultiFilePatchView]', { enabled: DEBUG });

export type ItemType =
  | 'ChangedFileItem'
  | 'CommitDetailItem'
  | 'IssueishDetailItem'
  | 'CommitPreviewItem';
export type SelectionMode = 'hunk' | 'line';

const executableText = {
  [File.modes.NORMAL]: 'non executable',
  [File.modes.EXECUTABLE]: 'executable'
};

const EMPTY_RANGE_AT_START_OF_BUFFER = new Range([0, 0], [0, 0]).freeze();

type SelectionModeCallbacks<T = unknown> = Record<SelectionMode, () => T>;

interface DecorationsForLayerProps {
  layer: MarkerLayer;
  class?: string;
  line?: boolean;
  gutter?: boolean;
  icon?: boolean;
}

function DecorationsForLayer(props: DecorationsForLayerProps) {
  const [local, others] = splitProps(props, ['layer']);
  // Decorate the layer even while it's empty: a layer decoration covers
  // markers added later, as when a held-back or collapsed diff is loaded.
  // (Checking `getMarkerCount()` here wouldn't re-run when markers arrive.)
  return (
    <Show when={local.layer} keyed>
      {(layer) => (
        <MarkerLayer external={layer}>
          <MiscellaneousDecorations {...others} />
        </MarkerLayer>
      )}
    </Show>
  );
}

interface MiscellaneousDecorationsProps {
  class?: string;
  line?: boolean;
  gutter?: boolean;
  icon?: boolean;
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
          gutterName={COMMENT_ICON_GUTTER}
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
  );
}

export type ReviewCommentThread = {
  comments: ReviewComment[];
  thread: {
    id: string;
  };
};

// TEMP: the fields this view reads. `position` is null for outdated comments,
// which have no place in the current diff.
type ReviewComment = {
  path: string;
  position: number | null;
};

type OpenFilesTabEvent = {
  changedFilePath: string;
  changedFilePosition: number;
};

export interface MultiFilePatchViewProps {
  // Behavior controls
  stagingStatus?: 'staged' | 'unstaged';
  isPartiallyStaged?: boolean;
  itemType: ItemType;

  // Models
  repository: Repository;
  multiFilePatch: MultiFilePatch;
  selectionMode: SelectionMode;
  selectedRows: Set<number>;
  hasMultipleFileSelections: boolean;
  hasUndoHistory?: boolean;

  // Review comments
  reviewCommentsLoading?: boolean;
  reviewCommentThreads?: ReviewCommentThread[]; // TODO
  pullRequest?: unknown; // TODO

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
  onDidUpdatePatch?(
    callback: (nextPatch: MultiFilePatch) => unknown
  ): DisposableLike;
  onWillUpdatePatch?(callback: () => unknown): DisposableLike;

  // External refs
  refEditor?: RefCallback<TextEditor>;
  refInitialFocus?: RefCallback<HTMLElement>;

  // For navigating the PR "changed files" tab
  onOpenFilesTab?(callback: (event: OpenFilesTabEvent) => void): DisposableLike;
  initChangedFilePath?: string;
  initChangedFilePosition?: number;

  // For opening the reviews dock item
  endpoint?: Endpoint;
  owner?: string;
  repo?: string;
  number?: number;
  workdirPath?: string;
}

type MultiFilePatchViewPropsForIssueishDetailItem = MultiFilePatchViewProps & {
  endpoint: Endpoint;
  owner: string;
  repo: string;
  number: number;
  workdirPath: string;
};

const ISSUISH_DETAIL_ITEM_REQUIRED_PROPS: Array<keyof MultiFilePatchViewProps> =
  ['endpoint', 'owner', 'repo', 'number', 'workdirPath'];

function isMultiFilePatchViewPropsForIssueishDetailItem(
  source: MultiFilePatchViewProps
): source is MultiFilePatchViewPropsForIssueishDetailItem {
  return ISSUISH_DETAIL_ITEM_REQUIRED_PROPS.every((propName) => {
    return source[propName] !== undefined;
  });
}

export default function MultiFilePatchView(rawProps: MultiFilePatchViewProps) {
  const props = mergeProps(
    {
      onWillUpdatePatch: () => new Disposable(),
      onDidUpdatePatch: () => new Disposable(),
      reviewCommentsLoading: false,
      reviewCommentThreads: []
    },
    rawProps
  );

  const selectedHunks = createMemo(
    () =>
      new Set(
        Array.from(props.selectedRows, (row) =>
          props.multiFilePatch.getHunkAt(row)
        )
      )
  );

  const toggleVerb = () =>
    props.stagingStatus === 'unstaged' ? 'Stage' : 'Unstage';

  const hasRequiredPropsForIssueishDetailItem = () => {
    return isMultiFilePatchViewPropsForIssueishDetailItem(props);
  };

  const showDiffIconGutter = useConfig<boolean>(
    configKey('showDiffIconGutter')
  );

  // The root `div` of this component.
  let refRoot: HTMLDivElement | undefined;
  const [refEditor, setRefEditor] = createSignal<TextEditor | undefined>();

  // Bumped whenever any file patch collapses or expands. Each file header's
  // marker reads it, so that every header moves back to its file's start.
  //
  // Collapsing a file leaves its (now empty) header marker at the same point
  // as the headers of any collapsed files after it. Expanding it re-inserts
  // its text right there, and every one of those empty markers grows to
  // cover it; no marker direction is right for all of them. The patch
  // buffer's own markers do end up in the right places, so headers follow
  // `getStartRange()`. (The original re-rendered every header on any change.)
  const [layoutChanged, noteLayoutChanged] = createSignal(undefined, {
    equals: false
  });
  createEffect(() => {
    for (let filePatch of props.multiFilePatch.getFilePatches()) {
      let sub = filePatch.onDidChangeRenderStatus(() => noteLayoutChanged());
      onCleanup(() => sub.dispose());
    }
  });

  let mouseSelectionInProgress = false;
  let lastMouseMoveLine: number | null = null;
  let nextSelectionMode: MultiFilePatchViewProps['selectionMode'] | null = null;

  // Synchronously maintain the editor's scroll position and logical selection
  // across buffer updates.
  let suppressChanges = false;
  let lastScrollTop: number | null = null;
  let lastScrollLeft: number | null = null;
  let lastSelectionIndex: number | null = null;

  // Once the parent has re-rendered in response to a selection change, forget
  // the pending mode we were keeping track of. Wait until the current editor
  // operation is over: one `setSelectedBufferRanges` call reports once per
  // selection, and the parent re-renders after the first. (React batched the
  // original's re-render until afterward.) Declared before the initial
  // selection below, so that its report clears the mode too.
  createEffect(
    on(
      () => props.selectedRows,
      () => {
        queueMicrotask(() => {
          nextSelectionMode = null;
        });
      },
      { defer: true }
    )
  );

  onMount(() => {
    window.addEventListener('mouseup', didMouseUp);

    const editor = refEditor();
    const firstHunk = props.multiFilePatch.getFilePatches()[0]?.getHunks()[0];
    if (editor && firstHunk) {
      nextSelectionMode = 'hunk';
      editor.setSelectedBufferRange(firstHunk.getRange());
    }

    if (
      props.initChangedFilePath &&
      (props.initChangedFilePosition ?? 0) >= 0
    ) {
      scrollToFile({
        changedFilePath: props.initChangedFilePath,
        changedFilePosition: props.initChangedFilePosition ?? 0
      });
    }

    if (props.onOpenFilesTab) {
      const openFilesTabSub = props.onOpenFilesTab(scrollToFile);
      onCleanup(() => openFilesTabSub.dispose());
    }
  });

  onCleanup(() => {
    window.removeEventListener('mouseup', didMouseUp);
  });

  const handleWillUpdatePatch = () => {
    const editor = refEditor();
    if (!editor) return;
    suppressChanges = true;
    lastSelectionIndex = props.multiFilePatch.getMaxSelectionIndex(
      props.selectedRows
    );
    lastScrollTop = editor.getElement().getScrollTop();
    lastScrollLeft = editor.getElement().getScrollLeft();
  };

  const handleDidUpdatePatch = (nextPatch: MultiFilePatch) => {
    const editor = refEditor();
    if (!editor) return;
    if (lastSelectionIndex !== null) {
      const nextSelectionRange =
        nextPatch.getSelectionRangeForIndex(lastSelectionIndex);
      if (props.selectionMode === 'line') {
        nextSelectionMode = 'line';
        editor.setSelectedBufferRange(nextSelectionRange);
      } else {
        let nextHunks = new Set(
          Range.fromObject(nextSelectionRange)
            .getRows()
            .map((row) => nextPatch.getHunkAt(row))
            .filter((item) => item !== undefined)
        );
        let nextRanges =
          nextHunks.size > 0
            ? Array.from(nextHunks, (hunk) => hunk.getRange())
            : [EMPTY_RANGE_AT_START_OF_BUFFER];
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

  const willUpdateSub = untrack(() =>
    props.onWillUpdatePatch(handleWillUpdatePatch)
  );
  onCleanup(() => willUpdateSub.dispose());

  const didUpdateSub = untrack(() =>
    props.onDidUpdatePatch(handleDidUpdatePatch)
  );
  onCleanup(() => didUpdateSub.dispose());

  const rootClassNames = () =>
    cx('github-FilePatchView', {
      [`github-FilePatchView--${props.stagingStatus}`]: props.stagingStatus,
      'github-FilePatchView--blank': !props.multiFilePatch.anyPresent(),
      'github-FilePatchView--hunkMode': props.selectionMode === 'hunk'
    });

  const titleForFilePatchSymlinkView = (filePatch: FilePatch) => {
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
    const command =
      props.stagingStatus === 'unstaged'
        ? commandName('stage-file-mode-change')
        : commandName('unstage-file-mode-change');

    return <Command command={command} callback={didToggleModeChange} />;
  };

  let stageSymlinkCommand = () => {
    if (!props.multiFilePatch.anyHaveTypechange()) {
      return null;
    }
    const command =
      props.stagingStatus === 'unstaged'
        ? commandName('stage-symlink-change')
        : commandName('unstage-symlink-change');
    return <Command command={command} callback={didToggleSymlinkChange} />;
  };

  let devModeCommands = () => {
    if (!atom.inDevMode) return null;

    return (
      <>
        <Command
          command={commandName('inspect-patch')}
          callback={() => {
            console.log(
              props.multiFilePatch.getPatchBuffer().inspect({
                layerNames: ['patch', 'hunk']
              })
            );
          }}
        />
        <Command
          command={commandName('inspect-regions')}
          callback={() => {
            console.log(
              props.multiFilePatch.getPatchBuffer().inspect({
                layerNames: ['unchanged', 'deletion', 'addition', 'nonewline']
              })
            );
          }}
        />
        <Command
          command={commandName('inspect-mfp')}
          callback={() => {
            console.log(props.multiFilePatch.inspect());
          }}
        />
      </>
    );
  };

  let isCommitOrIssueishDetailItem = () =>
    ['CommitDetailItem', 'IssueishDetailItem'].includes(props.itemType);

  let lineDecorationRanges = () => {
    // Read the patch, so that a new one rebuilds these markers. Updating a
    // patch moves them along with the buffer's text, and the selected rows
    // often stay the same (e.g., after staging a line, the next one moves up
    // into its row), so they'd otherwise stay where the update moved them.
    //
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    props.multiFilePatch;
    return Array.from(props.selectedRows, (row) =>
      Range.fromObject([
        [row, 0],
        [row, Infinity]
      ])
    );
  };

  const undoLastDiscardFromCoreUndo = () => {
    if (!props.hasUndoHistory) return;
    let selectedFilePatches = Array.from(getSelectedFilePatches());
    if (props.itemType === 'ChangedFileItem') {
      props.undoLastDiscard?.(selectedFilePatches[0]);
    }
  };

  const undoLastDiscardFromButton = (filePatch: FilePatch) =>
    props.undoLastDiscard?.(filePatch);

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

  const didMouseDownOnHeader = (event: MouseEvent, hunk: Hunk) => {
    nextSelectionMode = 'hunk';
    handleSelectionEvent(event, hunk.getRange());
  };

  const didMouseDownOnLineNumber = (event: LineDataEvent) => {
    let line = event.bufferRow;
    if (line === undefined || isNaN(line)) return;
    nextSelectionMode = 'line';
    if (
      handleSelectionEvent(event.domEvent, [
        [line, 0],
        [line, Infinity]
      ])
    ) {
      mouseSelectionInProgress = true;
    }
  };

  const didMouseMoveOnLineNumber = (event: LineDataEvent) => {
    if (!mouseSelectionInProgress) return;

    let line = event.bufferRow;
    if (lastMouseMoveLine === line || line === undefined || isNaN(line)) return;

    lastMouseMoveLine = line;
    nextSelectionMode = 'line';
    handleSelectionEvent(
      event.domEvent,
      [
        [line, 0],
        [line, Infinity]
      ],
      { add: true }
    );
  };

  const didMouseUp = () => (mouseSelectionInProgress = false);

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

    let editor = refEditor();
    let options = { add: false, ...opts };

    // Normalize the target selection range.
    let converted = Range.fromObject(rangeLike);
    let range = editor ? editor.clipBufferRange(converted) : converted;

    if ((event.metaKey || (event.ctrlKey && IS_WINDOWS)) && editor) {
      let intersects = false;
      let without = null;

      for (let selection of editor.getSelections()) {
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
            const lastColumn = editor
              .getBuffer()
              .lineLengthForRow(range.start.row - 1);
            nudged = [range.start.row - 1, lastColumn];
          }

          newRanges.push([selectionRange.start, nudged]);
        }

        if (!range.end.isEqual(selectionRange.end)) {
          // Include the bit from the range's end to the selection's end.
          let nudged: PointCompatible = range.end;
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
        const replacementRanges = editor
          .getSelections()
          .filter((each) => each !== without)
          .map((each) => each.getBufferRange());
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

      const newRange: [Point, Point] = isBefore
        ? [farEdge, lastSelectionRange.end]
        : [lastSelectionRange.start, farEdge];

      lastSelection.setBufferRange(newRange, { reversed: isBefore });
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
        let hunkRanges = selectedHunks.map((hunk) => hunk.getRange());
        nextSelectionMode = 'hunk';
        editor?.setSelectedBufferRanges(hunkRanges);
      },
      hunk() {
        let firstChangeRow = Infinity;
        for (let hunk of selectedHunks) {
          let [firstChange] = hunk.getChanges();
          if (
            firstChange &&
            (!firstChangeRow ||
              firstChange.getStartBufferRow() < firstChangeRow)
          ) {
            firstChangeRow = firstChange.getStartBufferRow();
          }
        }

        nextSelectionMode = 'line';
        editor?.setSelectedBufferRanges([
          [
            [firstChangeRow, 0],
            [firstChangeRow, Infinity]
          ]
        ]);
      }
    });
  };

  const didToggleModeChange = async () => {
    let patchesThatChangedExecutableMode = Array.from(
      getSelectedFilePatches()
    ).reduce<FilePatch[]>((acc, fp) => {
      if (fp.didChangeExecutableMode()) {
        acc.push(fp);
      }
      return acc;
    }, []);
    let promises = patchesThatChangedExecutableMode.map((fp) =>
      props.toggleModeChange?.(fp)
    );
    await Promise.all(promises);
  };

  const didToggleSymlinkChange = async () => {
    let promises = Array.from(getSelectedFilePatches())
      .filter((fp) => fp.hasTypechange())
      .map((fp) => props.toggleSymlinkChange?.(fp));
    await Promise.all(promises);
  };

  const selectNextHunk = () => {
    let editor = refEditor();
    if (!editor) return;
    let nextHunks = new Set(
      withSelectedHunks((hunk) => getHunkAfter(hunk) ?? hunk)
    );
    let nextRanges = Array.from(nextHunks, (hunk) => hunk.getRange());
    nextSelectionMode = 'hunk';
    editor.setSelectedBufferRanges(nextRanges);
  };

  const selectPreviousHunk = () => {
    let editor = refEditor();
    if (!editor) return;
    const nextHunks = new Set(
      withSelectedHunks((hunk) => getHunkBefore(hunk) ?? hunk)
    );
    const nextRanges = Array.from(nextHunks, (hunk) => hunk.getRange());
    nextSelectionMode = 'hunk';
    editor.setSelectedBufferRanges(nextRanges);
  };

  const didOpenFile = (selectedFilePatch?: FilePatch) => {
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
      return Promise.all(
        Array.from(cursorsByFilePatch, (value) => {
          const [filePatch, cursors] = value;
          return props.openFile?.(filePatch, cursors, pending);
        })
      );
    }
  };

  const getSelectedRows = () => {
    let editor = refEditor();
    if (!editor) return new Set<number>();
    let selections = editor
      .getSelections()
      .map((s) => s.getBufferRange())
      .reduce<number[]>((acc, range) => {
        for (let row of range.getRows()) {
          if (isChangeRow(row)) acc.push(row);
        }
        return acc;
      }, []);
    return new Set<number>(selections);
  };

  const didAddSelection = () => didChangeSelectedRows();
  const didDestroySelection = () => didChangeSelectedRows();

  const didChangeSelectionRange = (event: SelectionChangedEvent) => {
    if (
      !event ||
      event.oldBufferRange.start.row !== event.newBufferRange.start.row ||
      event.oldBufferRange.end.row !== event.newBufferRange.end.row
    ) {
      return didChangeSelectedRows();
    }
  };

  const didChangeSelectedRows = () => {
    let editor = refEditor();
    if (suppressChanges) return;

    let nextCursorRows =
      editor?.getCursorBufferPositions().map((p) => p.row) ?? [];
    let hasMultipleFileSelections =
      props.multiFilePatch.spansMultipleFiles(nextCursorRows);

    props.selectedRowsChanged(
      getSelectedRows(),
      nextSelectionMode || 'line',
      hasMultipleFileSelections
    );
  };

  const oldLineNumberLabel = ({
    bufferRow,
    softWrapped
  }: {
    bufferRow: number;
    softWrapped: boolean;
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
  }: {
    bufferRow: number;
    softWrapped: boolean;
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
  const getSelectedHunks = () => withSelectedHunks((each) => each);

  const withSelectedHunks = <TReturnValue = unknown,>(
    callback: (hunk: Hunk) => TReturnValue
  ): TReturnValue[] => {
    let editor = refEditor();
    if (!editor) return [];
    let seen = new Set();
    const multiFilePatch = props.multiFilePatch;
    return editor
      .getSelectedBufferRanges()
      .reduce<TReturnValue[]>((acc, range) => {
        for (let row of range.getRows()) {
          let hunk = multiFilePatch.getHunkAt(row);
          if (!hunk || seen.has(hunk)) continue;

          seen.add(hunk);
          acc.push(callback(hunk));
        }
        return acc;
      }, []);
  };

  const getSelectedFilePatches = (): Set<FilePatch> => {
    let editor = refEditor();
    if (!editor) return new Set();
    let patches = new Set<FilePatch>();
    for (let range of editor.getSelectedBufferRanges()) {
      for (let row of range.getRows()) {
        let patch = props.multiFilePatch.getFilePatchAt(row);
        if (!patch) continue;
        patches.add(patch);
      }
    }
    return patches;
  };

  const getHunkBefore = (hunk: Hunk) => {
    let prevRow = hunk.getRange().start.row - 1;
    return props.multiFilePatch.getHunkAt(prevRow);
  };

  const getHunkAfter = (hunk: Hunk) => {
    let nextRow = hunk.getRange().end.row + 1;
    return props.multiFilePatch.getHunkAt(nextRow);
  };

  const isChangeRow = (bufferRow: number) => {
    const changeLayers = [
      props.multiFilePatch.getAdditionLayer(),
      props.multiFilePatch.getDeletionLayer()
    ];
    return changeLayers.some(
      (layer) => layer.findMarkers({ intersectsRow: bufferRow }).length > 0
    );
  };

  const withSelectionMode = <T,>(callbacks: SelectionModeCallbacks<T>) => {
    let callback = callbacks[props.selectionMode];
    if (!callback) {
      throw new Error(`Unknown selection mode: ${props.selectionMode}`);
    }
    return callback();
  };

  const pad = (num: number | string | null) => {
    const maxDigits = props.multiFilePatch.getMaxLineNumberWidth();
    if (num === null) {
      return NBSP_CHARACTER.repeat(maxDigits);
    } else {
      return (
        NBSP_CHARACTER.repeat(maxDigits - num.toString().length) +
        num.toString()
      );
    }
  };

  const scrollToFile = ({
    changedFilePath,
    changedFilePosition
  }: {
    changedFilePath: string;
    changedFilePosition: number;
  }) => {
    let editor = refEditor();
    if (!editor) return;
    let row = props.multiFilePatch.getBufferRowForDiffPosition(
      changedFilePath,
      changedFilePosition
    );
    if (row === null) return null;

    editor.scrollToBufferPosition({ row, column: 0 }, { center: true });
    editor.setCursorBufferPosition({ row, column: 0 });
  };

  return (
    <div class={rootClassNames()} ref={refRoot}>
      <Show when={isCommitOrIssueishDetailItem()}>
        <Commands target={refRoot}>
          <Command
            command={commandName('select-next-hunk')}
            callback={selectNextHunk}
          />
          <Command
            command={commandName('select-previous-hunk')}
            callback={selectPreviousHunk}
          />
          <Command
            command={commandName('toggle-patch-selection-mode')}
            callback={didToggleSelectionMode}
          />
        </Commands>
      </Show>

      <Show when={!isCommitOrIssueishDetailItem()}>
        <Commands target={refRoot}>
          <Command
            command={commandName('select-next-hunk')}
            callback={selectNextHunk}
          />
          <Command
            command={commandName('select-previous-hunk')}
            callback={selectPreviousHunk}
          />
          <Command command="core:confirm" callback={didConfirm} />
          <Command command="core:undo" callback={undoLastDiscardFromCoreUndo} />
          <Command
            command={commandName('discard-selected-lines')}
            callback={discardSelectionFromCommand}
          />
          <Command
            command={commandName('jump-to-file')}
            callback={() => void didOpenFile()}
          />
          <Command
            command={commandName('surface')}
            callback={() => void props.surface?.()}
          />
          <Command
            command={commandName('toggle-patch-selection-mode')}
            callback={didToggleSelectionMode}
          />
          {stageModeCommand()}
          {stageSymlinkCommand()}
          {devModeCommands()}
        </Commands>
      </Show>

      <main
        class="github-FilePatchView-container"
        // Pulsar sizes a line-number gutter for the editor's own line count,
        // not for the labels we give it (the original files' line numbers).
        // The stylesheet uses this to fit the widest label. See
        // `styles/file-patch-view.less`. (pulsar-edit/github#18)
        style={{
          '--github-line-number-digits': String(
            props.multiFilePatch.getMaxLineNumberWidth()
          )
        }}
      >
        {/* NON-EMPTY PATCH */}
        <Show when={props.multiFilePatch.anyPresent()}>
          <AtomTextEditor
            ref={props.refInitialFocus}
            refModel={(editor) => {
              setRefEditor(editor);
              props.refEditor?.(editor);
            }}
            buffer={props.multiFilePatch.getBuffer()}
            lineNumberGutterVisible={false}
            autoWidth={false}
            autoHeight={false}
            readOnly={true}
            softWrapped={true}
            didAddSelection={didAddSelection}
            didChangeSelectionRange={didChangeSelectionRange}
            didDestroySelection={didDestroySelection}
            hideEmptiness={true}
          >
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
              name={COMMENT_ICON_GUTTER}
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
            <Show
              when={
                props.itemType === 'IssueishDetailItem' &&
                !props.reviewCommentsLoading &&
                hasRequiredPropsForIssueishDetailItem()
              }
            >
              <For each={props.reviewCommentThreads}>
                {({ comments, thread }) => {
                  let { path, position } = comments[0];
                  if (
                    position === null ||
                    !props.multiFilePatch.getPatchForPath(path)
                  ) {
                    return null;
                  }

                  let row = props.multiFilePatch.getBufferRowForDiffPosition(
                    path,
                    position
                  );
                  if (row === null) return null;

                  const isRowSelected = () => props.selectedRows.has(row);

                  return (
                    <CommentGutterDecorationController
                      commentRow={row}
                      threadId={thread.id}
                      endpoint={props.endpoint!}
                      owner={props.owner!}
                      repo={props.repo!}
                      number={props.number!}
                      workdir={props.workdirPath!}
                      extraClasses={
                        isRowSelected()
                          ? ['github-FilePatchView-line--selected']
                          : []
                      }
                    />
                  );
                }}
              </For>
            </Show>

            {/* FILE PATCH DECORATIONS */}
            <For each={props.multiFilePatch.getFilePatches()}>
              {(filePatch, orderOffset) => {
                // Render status isn't reactive: `collapseFilePatch` and
                // `expandFilePatch` mutate it and emit an event. Bridge it
                // into a signal so only this file's blocks update. (Cleanup
                // runs when `<For>` drops this file patch.)
                const renderStatus = useModelValue(
                  () => filePatch,
                  (patch) => patch.getRenderStatus(),
                  (patch, cb) => patch.onDidChangeRenderStatus(cb)
                );

                const isCollapsed = () => !renderStatus().isVisible();
                const isExpandable = () => renderStatus().isExpandable();
                const isUnavailable = () => isCollapsed() && !isExpandable();

                // Collapsing or expanding edits the buffer, which can empty
                // this file patch's marker, so recompute on status changes.
                const position = (): DecorationOptions['position'] => {
                  renderStatus();
                  const isEmpty = filePatch.getMarker().getRange().isEmpty();
                  const atEnd = filePatch
                    .getStartRange()
                    .start.isEqual(
                      props.multiFilePatch.getBuffer().getEndPosition()
                    );
                  return isEmpty && atEnd ? 'after' : 'before';
                };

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

                const showDiff = () =>
                  props.multiFilePatch.expandFilePatch(filePatch);
                const oldSymlink = () => filePatch.getOldSymlink();
                const newSymlink = () => filePatch.getNewSymlink();

                // `Decoration` reads its options once, so each block keyed on
                // `position()` below remounts when the position changes. (The
                // original destroyed and recreated decorations on any option
                // change.)
                return (
                  <>
                    <Show when={position()} keyed>
                      {(pos) => (
                        // A new range on each layout change, so `Marker` moves
                        // back to it (see `layoutChanged`).
                        <Marker
                          invalidate="never"
                          bufferRange={
                            (layoutChanged(), filePatch.getStartRange())
                          }
                        >
                          <Decoration
                            type="block"
                            position={pos}
                            order={orderOffset()}
                            class="github-FilePatchView-controlBlock"
                          >
                            <FilePatchHeaderView
                              itemType={props.itemType}
                              relPath={filePatch.getPath()!}
                              newPath={
                                filePatch.getStatus() === 'renamed'
                                  ? (filePatch.getNewPath() ?? undefined)
                                  : undefined
                              }
                              stagingStatus={props.stagingStatus!}
                              isPartiallyStaged={props.isPartiallyStaged}
                              hasUndoHistory={props.hasUndoHistory}
                              hasMultipleFileSelections={
                                props.hasMultipleFileSelections
                              }
                              undoLastDiscard={() =>
                                undoLastDiscardFromButton(filePatch)
                              }
                              diveIntoMirrorPatch={() =>
                                props.diveIntoMirrorPatch?.(filePatch)
                              }
                              openFile={(event: MouseEvent) => {
                                event.stopImmediatePropagation();
                                didOpenFile(filePatch);
                              }}
                              toggleFile={() => props.toggleFile?.(filePatch)}
                              isCollapsed={isCollapsed()}
                              triggerCollapse={() =>
                                props.multiFilePatch.collapseFilePatch(
                                  filePatch
                                )
                              }
                              triggerExpand={() =>
                                props.multiFilePatch.expandFilePatch(filePatch)
                              }
                            />

                            {/* Symlink change */}
                            <Show when={filePatch.hasSymlink()}>
                              <FilePatchMetaView
                                title={titleForFilePatchSymlinkView(filePatch)}
                                actionIcon={
                                  props.stagingStatus === 'unstaged'
                                    ? 'icon-move-down'
                                    : 'icon-move-up'
                                }
                                actionText={
                                  props.stagingStatus === 'unstaged'
                                    ? 'Stage Symlink Change'
                                    : 'Unstage Symlink Change'
                                }
                                itemType={props.itemType}
                                action={() =>
                                  props.toggleSymlinkChange?.(filePatch)
                                }
                              >
                                <Show when={oldSymlink() && newSymlink()}>
                                  Symlink changed
                                  <span class={symlinkRemovedClassNames}>
                                    from <code>{oldSymlink()}</code>
                                  </span>
                                  <span class={symlinkAddedClassNames}>
                                    to <code>{newSymlink()}</code>
                                  </span>
                                  .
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
                                actionIcon={
                                  props.stagingStatus === 'unstaged'
                                    ? 'icon-move-down'
                                    : 'icon-move-up'
                                }
                                actionText={
                                  props.stagingStatus === 'unstaged'
                                    ? 'Stage Mode Change'
                                    : 'Unstage Mode Change'
                                }
                                itemType={props.itemType}
                                action={() =>
                                  props.toggleModeChange?.(filePatch)
                                }
                              >
                                File changed mode
                                <span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--removed">
                                  from {executableText[filePatch.getOldMode()!]}{' '}
                                  <code>{filePatch.getOldMode()}</code>
                                </span>
                                <span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--added">
                                  to {executableText[filePatch.getNewMode()!]}{' '}
                                  <code>{filePatch.getNewMode()}</code>
                                </span>
                              </FilePatchMetaView>
                            </Show>
                          </Decoration>
                        </Marker>
                      )}
                    </Show>

                    {/* Diff gate */}
                    <Show when={isExpandable()}>
                      <Show when={position()} keyed>
                        {(pos) => (
                          <Marker
                            invalidate="never"
                            bufferRange={
                              (layoutChanged(), filePatch.getStartRange())
                            }
                          >
                            <Decoration
                              type="block"
                              order={orderOffset() + 0.1}
                              position={pos}
                              class="github-FilePatchView-controlBlock"
                            >
                              <p class="github-FilePatchView-message icon icon-info">
                                Large diffs are collapsed by default for
                                performance reasons.
                                <br />
                                <button
                                  class="github-FilePatchView-showDiffButton"
                                  onClick={showDiff}
                                >
                                  {' '}
                                  Load Diff
                                </button>
                              </p>
                            </Decoration>
                          </Marker>
                        )}
                      </Show>
                    </Show>

                    {/* Diff unavailable */}
                    <Show when={isUnavailable()}>
                      <Show when={position()} keyed>
                        {(pos) => (
                          <Marker
                            invalidate="never"
                            bufferRange={
                              (layoutChanged(), filePatch.getStartRange())
                            }
                          >
                            <Decoration
                              type="block"
                              order={orderOffset() + 0.1}
                              position={pos}
                              class="github-FilePatchView-controlBlock"
                            >
                              <p class="github-FilePatchView-message icon icon-warning">
                                This diff is too large to load at all. Use the
                                command line to view it.
                              </p>
                            </Decoration>
                          </Marker>
                        )}
                      </Show>
                    </Show>

                    {/* HUNK HEADERS (hunk-specific actions) */}
                    <MarkerLayer>
                      {/* Re-read when the file collapses or expands: a large
                          diff only gets its hunks once it's loaded. */}
                      <For each={(renderStatus(), filePatch.getHunks())}>
                        {(hunk, index) => {
                          let containsSelection = () =>
                            props.selectionMode === 'line' &&
                            selectedHunks().has(hunk);
                          let isSelected = () =>
                            props.selectionMode === 'hunk' &&
                            selectedHunks().has(hunk);

                          let buttonSuffix = () =>
                            containsSelection()
                              ? pluralizeWord(
                                  props.selectedRows.size,
                                  'Selected Line',
                                  'Selected Lines'
                                )
                              : pluralizeWord(
                                  selectedHunks().size || 1,
                                  'Hunk',
                                  'Hunks'
                                );

                          // Re-read on layout changes, like the file headers'
                          // (see `layoutChanged`): hunks outlive a collapse.
                          let startRange = () => {
                            layoutChanged();
                            let startPoint = hunk.getRange().start;
                            return new Range(startPoint, startPoint);
                          };

                          return (
                            <Marker
                              data-key={`hunkHeader-${index()}`}
                              bufferRange={startRange()}
                              invalidate="never"
                            >
                              <Decoration
                                type="block"
                                order={orderOffset() + 0.2}
                                class="github-FilePatchView-controlBlock github-FilePatchView-controlBlockHunk"
                              >
                                <HunkHeaderView
                                  refTarget={refEditor()?.getElement()}
                                  hunk={hunk}
                                  isSelected={isSelected()}
                                  stagingStatus={props.stagingStatus}
                                  selectionMode="line"
                                  toggleSelectionLabel={`${toggleVerb()} ${buttonSuffix()}`}
                                  discardSelectionLabel={`Discard ${buttonSuffix()}`}
                                  toggleSelection={() =>
                                    toggleHunkSelection(
                                      hunk,
                                      containsSelection()
                                    )
                                  }
                                  discardSelection={() =>
                                    discardHunkSelection(
                                      hunk,
                                      containsSelection()
                                    )
                                  }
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
                );
              }}
            </For>

            {/* LINE DECORATIONS (green/red backgrounds for deletions/additions) */}
            <Show when={lineDecorationRanges().length > 0}>
              <MarkerLayer>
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
              layer={props.multiFilePatch.getAdditionLayer()}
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
          <p class="github-FilePatchView-message icon icon-info">
            No changes to display
          </p>
        </Show>
      </main>
    </div>
  );
}
