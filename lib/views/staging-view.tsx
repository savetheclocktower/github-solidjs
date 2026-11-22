import remote from '@electron/remote';
import { Pane } from 'atom';
import cx from 'classnames';
import { Disposable } from 'event-kit';
import * as fs from 'fs-extra';
import path from 'path';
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
  useContext
} from 'solid-js';

import Commands, { Command } from '../atom/commands';
import { useAtom } from '../atom-environment';

import CompositeListSelection from '../models/composite-list-selection';
import ResolutionProgress from '../models/conflicts/resolution-progress';
import Repository, { SimpleFilePatch } from '../models/repository';
import { SimpleMergeConflictItem } from '../models/repository-states/state';

import { focusStop } from '../focusable-group';
import { debounce, mergeRefs } from '../helpers';
import { useConfig } from '../hooks/use-config';
// import CommitView from './commit-view';
import ChangedFileItem from '../items/changed-file-item';
import GitTabItemContext from '../items/git-tab-item-context';
import { configKey } from '../package-config';
import Console from '../utils/console';

import FilePatchListItemView from './file-patch-list-item-view';
// import ObserveModel from './observe-model';
import MergeConflictListItemView from './merge-conflict-list-item-view';

const { Menu, MenuItem } = remote;

const DEBUG = true;
const CONSOLE = new Console('[StagingView]', { enabled: DEBUG });

const IS_WINDOWS = process.platform === 'win32';

/** The focus stop for the staging area as a whole. */
export const STAGING = 'staging';

type ChangeLists = {
  unstagedChanges: SimpleFilePatch[];
  stagedChanges: SimpleFilePatch[];
  mergeConflicts: SimpleMergeConflictItem[];
};

type TruncatedChanges = TruncatedList<ChangeLists>;
type ChangeListKeys = keyof ChangeLists;

type TruncatedList<TListType extends Record<string, Array<any>>> = {
  [K in keyof TListType]: TListType[K];
} & { source: TListType };

function calculateTruncatedLists<TItemType extends Record<string, any>>(
  lists: TItemType
): TruncatedList<TItemType> {
  return Object.keys(lists).reduce<any>(
    (acc, key) => {
      const list = lists[key];
      acc.source[key] = list;
      if (list.length <= MAXIMUM_LISTED_ENTRIES) {
        acc[key] = list;
      } else {
        acc[key] = list.slice(0, MAXIMUM_LISTED_ENTRIES);
      }
      return acc;
    },
    { source: {} }
  ) as TruncatedList<TItemType>;
}

const MAXIMUM_LISTED_ENTRIES = 1000;

interface TruncatedMessageProps {
  count: number;
}

function TruncatedMessage(props: TruncatedMessageProps) {
  return (
    <Show when={props.count > MAXIMUM_LISTED_ENTRIES}>
      <div class="github-StagingView-group-truncatedMsg">
        List truncated to the first {MAXIMUM_LISTED_ENTRIES} items
      </div>
    </Show>
  );
}

interface StagingViewProps {
  unstagedChanges: SimpleFilePatch[];
  stagedChanges: SimpleFilePatch[];
  mergeConflicts?: SimpleMergeConflictItem[];
  workingDirectoryPath?: string;
  resolutionProgress?: ResolutionProgress;
  hasUndoHistory: boolean;
  stagingOperationInProgress?: boolean;

  openFiles(filePaths: string[], repository?: Repository): Promise<object[]>;
  attemptFileStageOperation(
    filePaths: string[],
    selectedItem: string
  ): Promise<unknown>;
  attemptStageAllOperation(stagingStatus: 'staged' | 'unstaged'): unknown;
  discardWorkDirChangesForPaths(filePaths: string[]): unknown;
  undoLastDiscard(): void;
  resolveAsOurs(filePaths: string[]): unknown;
  resolveAsTheirs(filePaths: string[]): unknown;
}

type StagingViewCompositeListSelectionType = {
  unstaged: SimpleFilePatch[];
  conflicts: SimpleMergeConflictItem[];
  staged: SimpleFilePatch[];
};

export default function StagingView(rawProps: StagingViewProps) {
  let props = mergeProps(
    {
      mergeConflicts: [] as SimpleMergeConflictItem[],
      resolutionProgress: new ResolutionProgress()
    },
    rawProps
  );

  const { notifications, workspace } = useAtom();

  const rawMergeConflicts = createMemo<SimpleMergeConflictItem[]>(() => {
    return props.mergeConflicts ?? [];
  });

  let initialSelection =
    new CompositeListSelection<StagingViewCompositeListSelectionType>({
      listsByKey: [
        ['unstaged', props.unstagedChanges],
        ['conflicts', rawMergeConflicts()],
        ['staged', props.stagedChanges]
      ],
      idForItem: (item) => item.filePath
    });

  let [selection, setSelection] = createSignal<
    CompositeListSelection<StagingViewCompositeListSelectionType> | undefined
  >(initialSelection);

  let [mouseSelectionInProgress, setMouseSelectionInProgress] =
    createSignal(false);

  let refRoot: HTMLDivElement | undefined;

  const didChangeSelectedItems = (openNew: boolean = false) => {
    let sel = selection();
    if (!sel) return;
    let selectedItems = Array.from(sel.getSelectedItems());
    if (selectedItems.length === 1) {
      didSelectSingleItem(selectedItems[0], openNew);
    }
  };

  const keyboardNavigationDelay = useConfig<number>(
    configKey('keyboardNavigationDelay')
  );

  const debouncedDidChangeSelectedItems = createMemo(() => {
    let value = keyboardNavigationDelay();
    if (value === 0) return didChangeSelectedItems;
    return debounce<void, Parameters<typeof didChangeSelectedItems>>(
      didChangeSelectedItems,
      value
    );
  });

  const getFocusClass = (listKey: string) => {
    return selection()?.getActiveListKey() === listKey ? 'is-focused' : '';
  };

  createEffect(
    on(
      [() => props.workingDirectoryPath, selection],
      ([cWorkDirPath, cSelection], prevValues) => {
        if (!prevValues) return;
        let [pWorkDirPath, pSelection] = prevValues;
        CONSOLE.log(
          'CHANGED workingDirectoryPath? Comparing old',
          pWorkDirPath,
          'to new',
          cWorkDirPath
        );
        CONSOLE.log(
          'CHANGED selection? comparing old',
          pSelection,
          'to new',
          cSelection
        );

        let isRepoSame = pWorkDirPath === cWorkDirPath;
        let hasSelectionsPresent =
          (pSelection?.getSelectedItems().size ?? 0) > 0 &&
          (cSelection?.getSelectedItems().size ?? 0) > 0;
        let selectionChanged = pSelection !== cSelection;

        // Detect when the selection changes because of action by the user,
        // rather than implicitly when the repo itself changes.
        if (isRepoSame && hasSelectionsPresent && selectionChanged) {
          debouncedDidChangeSelectedItems?.();
        }

        let headItem = cSelection?.getHeadItem();
        if (headItem) {
          let element = listElementsByItem.get(headItem);
          CONSOLE.log(
            'listElementsByItem retrieved element',
            element,
            'for item',
            headItem
          );
          if (element?.scrollIntoViewIfNeeded) {
            element.scrollIntoViewIfNeeded();
          } else {
            CONSOLE.warn('No scrollIntoViewIfNeeded defined on', element);
          }
        }
      }
    )
  );

  let truncatedLists = createMemo<TruncatedChanges>(() => {
    return calculateTruncatedLists({
      unstagedChanges: props.unstagedChanges,
      stagedChanges: props.stagedChanges,
      mergeConflicts: rawMergeConflicts()
    });
  });

  createEffect(
    on(
      [
        () => props.unstagedChanges,
        () => props.stagedChanges,
        () => props.mergeConflicts,
        truncatedLists
      ],
      (
        [cUnstaged, cStaged, cConflicts, _cList],
        prevValues
        // [cUnstaged, pUnstaged],
        // [cStaged, pStaged],
        // [cConflicts, pConflicts],
        // [cList, pList]
      ) => {
        if (!prevValues) return;
        let [_pUnstaged, _pStaged, _pConflicts, pList] = prevValues;
        let nextProps = {
          unstagedChanges: cUnstaged,
          stagedChanges: cStaged,
          mergeConflicts: cConflicts
        };
        let keys: ChangeListKeys[] = [
          'unstagedChanges',
          'stagedChanges',
          'mergeConflicts'
        ];
        if (!keys.some((key) => pList.source[key] !== nextProps[key])) {
          return;
        }

        let nextLists = calculateTruncatedLists({
          unstagedChanges: cUnstaged,
          stagedChanges: cStaged,
          mergeConflicts: cConflicts
        });

        setSelection((prev) => {
          return prev?.updateLists([
            ['unstaged', nextLists.unstagedChanges],
            ['staged', nextLists.stagedChanges],
            ['conflicts', nextLists.mergeConflicts]
          ]);
        });
      }
    )
  );

  // createEffect(() => {
  //   console.log('[StagingView] truncatedLists is now:', truncatedLists());
  //
  //   let {
  //     unstagedChanges,
  //     mergeConflicts,
  //     stagedChanges
  //   } = truncatedLists();
  //   setSelection(prev => {
  //     return prev?.updateLists([
  //       ['unstaged', unstagedChanges],
  //       ['conflicts', mergeConflicts],
  //       ['staged', stagedChanges]
  //     ])
  //   });
  // });

  const listElementsByItem = new WeakMap();

  onMount(() => {
    window.addEventListener('mouseup', handleMouseUp);
    onCleanup(() => window.removeEventListener('mouseup', handleMouseUp));
  });

  const activeItemSub = workspace.onDidChangeActivePaneItem(() =>
    syncWithWorkspace()
  );
  onCleanup(() => activeItemSub.dispose());

  const isPopulated = createMemo(
    () =>
      props.workingDirectoryPath != null &&
      (props.unstagedChanges.length > 0 ||
        props.stagedChanges.length > 0 ||
        props.mergeConflicts.length > 0)
  );

  createEffect(
    on(isPopulated, (now, before) => {
      if (now && !before) syncWithWorkspace();
    })
  );

  let classNames = () =>
    cx('github-StagingView', {
      [`${selection()?.getActiveListKey() ?? ''}-changes-focused`]:
        !!selection(),
      'github-StagingView--busy': props.stagingOperationInProgress
    });

  let unstagedChangesClassNames = () =>
    cx(
      'github-StagingView-group',
      'github-UnstagedChanges',
      getFocusClass('unstaged')
    );

  let mergeConflictsClassNames = () =>
    cx(
      'github-StagingView-group',
      'github-MergeConflictPaths',
      getFocusClass('conflicts')
    );

  let stagedChangesClassNames = () =>
    cx(
      'github-StagingView-group',
      'github-StagedChanges',
      getFocusClass('staged')
    );

  let unstagedChanges = () => truncatedLists().unstagedChanges;
  let stagedChanges = () => truncatedLists().stagedChanges;
  let mergeConflicts = () => truncatedLists().mergeConflicts;

  let hasMergeConflicts = () => (mergeConflicts()?.length ?? 0) > 0;

  let anyMergeConflictsUnresolved = createMemo(() => {
    if (!hasMergeConflicts()) return false;
    let workdirPath = props.workingDirectoryPath;
    if (!workdirPath) return false;
    return mergeConflicts()
      .map((c) => path.join(workdirPath, c.filePath))
      .some((cPath) => props.resolutionProgress.getRemaining(cPath) !== 0);
  });

  let selectedItems = () => {
    return selection()?.getSelectedItems() ?? new Set();
  };

  const changedFileExists = (
    filePath: string,
    stagingStatus: 'staged' | 'unstaged'
  ) => {
    let sel = selection();
    if (!sel) return false;
    return sel.findItem((item, key) => {
      return key === stagingStatus && item.filePath === filePath;
    });
  };

  const getPanesWithStalePendingFilePatchItem = () => {
    // "Stale" means there is no longer a changed file associated with item due
    // to changes being fully staged/unstaged/stashed/deleted.
    return workspace.getPanes().filter((pane) => {
      const pendingItem = pane.getPendingItem();
      if (!(pendingItem instanceof ChangedFileItem)) return false;

      // We only want to update pending diff views for the currently active
      // repo.
      const isInActiveRepo =
        pendingItem.getWorkingDirectory() === props.workingDirectoryPath;
      const isStale = !changedFileExists(
        pendingItem.getFilePath(),
        pendingItem.getStagingStatus()
      );
      return isInActiveRepo && isStale;
    });
  };

  // TODO: Not used now; may be used as part of focus management?
  const getSelectedItems = () => {
    let sel = selection();
    if (!sel) return [];
    let stagingStatus = sel.getActiveListKey();
    return Array.from(sel.getSelectedItems(), (item) => ({
      filePath: item.filePath,
      stagingStatus
    }));
  };

  const showBulkResolveMenu = (event: Event) => {
    event.preventDefault();
    let conflictPaths = rawMergeConflicts().map((c) => c.filePath);
    let menu = new Menu();

    menu.append(
      new MenuItem({
        label: 'Resolve All as Ours',
        click: () => props.resolveAsOurs(conflictPaths)
      })
    );

    menu.append(
      new MenuItem({
        label: 'Resolve All as Theirs',
        click: () => props.resolveAsTheirs(conflictPaths)
      })
    );

    menu.popup({ window: remote.getCurrentWindow() });
  };

  const showActionsMenu = (event: Event) => {
    event.preventDefault();

    const menu = new Menu();

    const selectedItemCount = selection()?.getSelectedItems().size ?? 0;
    const pluralization = selectedItemCount > 1 ? 's' : '';

    menu.append(
      new MenuItem({
        label: 'Discard All Changes',
        click: () => discardAll(),
        enabled: props.unstagedChanges.length > 0
      })
    );

    menu.append(
      new MenuItem({
        label: 'Discard Changes in Selected File' + pluralization,
        click: () => discardChanges(),
        enabled: !!(props.unstagedChanges.length && selectedItemCount)
      })
    );

    menu.append(
      new MenuItem({
        label: 'Undo Last Discard',
        click: () => undoLastDiscard(),
        enabled: props.hasUndoHistory
      })
    );

    menu.popup({ window: remote.getCurrentWindow() });
  };

  // TODO
  let hasFocus = () => true;

  const didSelectSingleItem = async (
    selectedItem: SimpleMergeConflictItem | SimpleFilePatch,
    openNew = false
  ) => {
    if (!hasFocus()) return;
    let sel = selection();
    if (!sel) return;

    if (sel.getActiveListKey() === 'conflicts') {
      if (openNew) {
        await showMergeConflictFileForPath(selectedItem.filePath, {
          activate: true
        });
      }
    } else {
      if (openNew) {
        // User explicitly asked to view diff, such as via click.
        await showFilePatchItem(
          selectedItem.filePath,
          sel.getActiveListKey()!,
          { activate: false }
        );
      } else {
        const panesWithStaleItemsToUpdate =
          getPanesWithStalePendingFilePatchItem();
        if (panesWithStaleItemsToUpdate.length > 0) {
          // Update stale items to reflect new selection.
          let promises = panesWithStaleItemsToUpdate.map((pane) => {
            return showFilePatchItem(
              selectedItem.filePath,
              sel.getActiveListKey()!,
              { activate: false, pane }
            );
          });
          await Promise.all(promises);
        } else {
          // Selection was changed via keyboard navigation, update pending item in active pane
          const activePane = workspace.getCenter().getActivePane();
          const activePendingItem = activePane.getPendingItem();

          const activePaneHasPendingFilePatchItem =
            activePendingItem instanceof ChangedFileItem;

          if (activePaneHasPendingFilePatchItem) {
            await showFilePatchItem(
              selectedItem.filePath,
              sel.getActiveListKey()!,
              { activate: false, pane: activePane }
            );
          }
        }
      }
    }
  };

  const showFilePatchItem = async (
    filePath: string,
    stagingStatus: string,
    { activate = false, pane }: { activate?: boolean; pane?: Pane } = {}
  ) => {
    let uri = ChangedFileItem.buildURI(
      filePath,
      props.workingDirectoryPath ?? '',
      stagingStatus
    );
    const changedFileItem = await workspace.open(uri, {
      pending: true,
      activatePane: activate,
      activateItem: activate,
      pane
    });

    if (!(changedFileItem instanceof ChangedFileItem)) {
      throw new Error(`Expected a ChangedFileItem for URI: ${uri}`);
    }

    if (activate) {
      let itemRoot = changedFileItem.getElement();
      let focusRoot = itemRoot.querySelector('[tabIndex]');
      // TODO
      // focusRoot?.focus();
    } else {
      // TODO: Fix.
      workspace.paneForItem(changedFileItem)?.activateItem(changedFileItem);
    }
  };

  const showMergeConflictFileForPath = async (
    relativeFilePath: string,
    { activate = false } = {}
  ) => {
    if (!props.workingDirectoryPath) return;
    let absolutePath = path.join(props.workingDirectoryPath, relativeFilePath);
    if (await fs.exists(absolutePath)) {
      return workspace.open(absolutePath, {
        activatePane: activate,
        activateItem: activate,
        pending: true
      });
    } else {
      notifications.addInfo('File has been deleted');
      return null;
    }
  };

  // HANDLERS
  const dblclickOnItem = (
    _event: MouseEvent,
    item: SimpleMergeConflictItem | SimpleFilePatch
  ) => {
    let listKey = selection()?.listKeyForItem(item);
    if (!listKey) return;
    return props.attemptFileStageOperation([item.filePath], listKey);
  };

  const mousedownOnItem = (
    event: MouseEvent,
    item: SimpleMergeConflictItem | SimpleFilePatch
  ) => {
    if (event.ctrlKey && IS_WINDOWS) return; // Open context menu instead.
    if (event.button !== 0) return;

    setMouseSelectionInProgress(true);

    let isAdditionOrSubtraction =
      event.metaKey || (IS_WINDOWS && event.ctrlKey);

    setSelection((prev) => {
      if (isAdditionOrSubtraction) {
        return prev?.addOrSubtractSelection(item);
      } else {
        return prev?.selectItem(item, event.shiftKey);
      }
    });
  };

  const mousemoveOnItem = (
    _event: MouseEvent,
    item: SimpleMergeConflictItem | SimpleFilePatch
  ) => {
    if (!mouseSelectionInProgress()) return;
    setSelection((prev) => prev?.selectItem(item, true));
  };

  const handleMouseUp = () => {
    let hadSelectionInProgress = mouseSelectionInProgress();
    setMouseSelectionInProgress(false);
    setSelection((prev) => prev?.coalesce());

    if (hadSelectionInProgress) {
      didChangeSelectedItems(true);
    }
  };

  const resolveCurrentAsOurs = () =>
    props.resolveAsOurs(getSelectedConflictPaths());
  const resolveCurrentAsTheirs = () =>
    props.resolveAsTheirs(getSelectedConflictPaths());

  const getSelectedItemFilePaths = () => {
    return Array.from(
      selection()?.getSelectedItems() ?? [],
      (item) => item.filePath
    );
  };

  const getSelectedConflictPaths = () => {
    if (selection()?.getActiveListKey() !== 'conflicts') return [];
    return getSelectedItemFilePaths();
  };

  const openFile = () => props.openFiles(getSelectedItemFilePaths());

  const discardChanges = () => {
    const filePaths = getSelectedItemFilePaths();
    return props.discardWorkDirChangesForPaths(filePaths);
  };

  const undoLastDiscard = () => {
    if (!props.hasUndoHistory) return;
    props.undoLastDiscard();
  };

  // NOTE: Unlike React's `setState`, a Solid setter stores whatever the
  // updater returns. To leave the selection unchanged, return `prev`.

  const activateNextList = () => {
    let advanced = false;
    setSelection((prev) => {
      let next = prev?.activateNextSelection();
      if (prev === next) return prev;
      advanced = true;
      return next?.coalesce();
    });
    return advanced;
  };

  const activatePreviousList = () => {
    let retreated = false;
    setSelection((prev) => {
      let next = prev?.activatePreviousSelection();
      if (prev === next) return prev;
      retreated = true;
      return next?.coalesce();
    });
    return retreated;
  };

  const activateLastList = () => {
    let emptySelection = false;
    setSelection((prev) => {
      let next = prev?.activateLastSelection();
      emptySelection = (next?.getSelectedItems().size ?? 0) > 0;
      if (prev === next) return prev;
      return next?.coalesce();
    });
    return emptySelection;
  };

  // FOCUS MANAGEMENT
  // ================

  // The staging view is a single focus stop with internal structure: Tab
  // cycles through its lists before leaving, and entering it backward
  // activates the last list.
  const stagingFocusStop = focusStop(STAGING, {
    focus(element, direction) {
      if (direction === 'backward') activateLastList();
      element.focus();
    },
    move(direction) {
      if (direction === 'forward') return activateNextList();
      // Retreating always stays within the staging view, even from the
      // first list.
      activatePreviousList();
      return true;
    }
  });

  const stageAll = () => {
    if (props.unstagedChanges.length === 0) return null;
    return props.attemptStageAllOperation('unstaged');
  };

  const unstageAll = () => {
    if (props.stagedChanges.length === 0) return null;
    return props.attemptStageAllOperation('staged');
  };

  const stageAllMergeConflicts = () => {
    if (props.mergeConflicts.length === 0) return null;
    let filePaths = props.mergeConflicts.map((c) => c.filePath);
    return props.attemptFileStageOperation(filePaths, 'unstaged');
  };

  const discardAll = () => {
    if (props.unstagedChanges.length === 0) return null;
    let filePaths = props.unstagedChanges.map((fp) => fp.filePath);
    return props.discardWorkDirChangesForPaths(filePaths);
  };

  const discardChangesFromCommand = () => discardChanges();

  const discardAllFromCommand = () => discardAll();

  const confirmSelectedItems = async () => {
    let itemPaths = getSelectedItemFilePaths();
    let sel = selection();
    if (!sel) return;
    await props.attemptFileStageOperation(itemPaths, sel.getActiveListKey()!);
    setSelection((prev) => prev?.coalesce());
  };

  const selectPrevious = (preserveTail = false) => {
    setSelection((prev) => prev?.selectPreviousItem(preserveTail).coalesce());
  };

  const selectNext = (preserveTail = false) => {
    setSelection((prev) => prev?.selectNextItem(preserveTail).coalesce());
  };

  const selectAll = () => {
    setSelection((prev) => prev?.selectAllItems().coalesce());
  };

  const selectFirst = (preserveTail: boolean = false) => {
    setSelection((prev) => prev?.selectFirstItem(preserveTail).coalesce());
  };

  const selectLast = (preserveTail: boolean = false) => {
    setSelection((prev) => prev?.selectLastItem(preserveTail).coalesce());
  };

  // The number of items to move for page-up/page-down: however many fit in
  // the visible part of the active list, minus one so that the user keeps a
  // row of context.
  const pageSize = () => {
    let head = selection()?.getActiveSelection().getHeadItem();
    let element: HTMLElement | undefined = head
      ? listElementsByItem.get(head)
      : undefined;
    let viewport = element?.closest<HTMLElement>('.github-StagingView-list');
    if (!element || !viewport || element.offsetHeight === 0) return 1;
    return Math.max(
      1,
      Math.floor(viewport.clientHeight / element.offsetHeight) - 1
    );
  };

  // Moves the selection a page up or down. Unlike moving by a single item,
  // this stops at the edges of the active list rather than continuing into
  // the adjacent one.
  const selectPage = (direction: 1 | -1, preserveTail = false) => {
    let distance = pageSize();
    setSelection((prev) => {
      if (!prev) return prev;
      let active = prev.getActiveSelection();
      let items = active.getItems();
      if (items.length === 0) return prev;
      let head = active.getHeadItem();
      let index = head ? items.indexOf(head) : -1;
      let targetIndex = Math.min(
        items.length - 1,
        Math.max(0, index + direction * distance)
      );
      return prev.selectItem(items[targetIndex], preserveTail).coalesce();
    });
  };

  const diveIntoSelection = async () => {
    let sel = selection();
    if (!sel) return;
    let selectedItems = sel.getSelectedItems();
    if (selectedItems.size !== 1) return;

    let selectedItem = selectedItems.values().next().value; // ???
    let stagingStatus = sel.getActiveListKey();

    if (!selectedItem) return;

    if (stagingStatus === 'conflicts') {
      showMergeConflictFileForPath(selectedItem.filePath, { activate: true });
    } else {
      await showFilePatchItem(selectedItem.filePath, sel.getActiveListKey()!, {
        activate: true
      });
    }
  };

  /** Selects a file without opening its diff. Returns whether it was found. */
  const quietlySelectItem = (
    filePath: string,
    stagingStatus: 'staged' | 'unstaged'
  ) => {
    let found = false;
    setSelection((prev) => {
      let item = prev?.findItem(
        (each, key) => each.filePath === filePath && key === stagingStatus
      );
      if (!item) {
        // FIXME: make staging view display no selected item

        console.log(
          `Unable to find item at path ${filePath} with staging status ${stagingStatus}`
        );
        // Leave the selection as it was.
        return prev;
      }
      found = true;
      return prev?.selectItem(item);
    });
    return found;
  };

  // Let the Git tab item route requests (e.g., from `RootController`) here.
  const gitTabItem = useContext(GitTabItemContext);
  if (gitTabItem) {
    const registration = gitTabItem.registerStagingView({ quietlySelectItem });
    onCleanup(() => registration.dispose());
  }

  const syncWithWorkspace = async () => {
    let item = workspace.getActivePaneItem();
    if (!(item instanceof ChangedFileItem)) return;

    if (item.getWorkingDirectory() === props.workingDirectoryPath) {
      quietlySelectItem(item.getFilePath(), item.getStagingStatus());
    }
  };

  const showDiffView = async () => {
    let sel = selection();
    if (!sel) return;
    let selectedItems = sel.getSelectedItems();
    if (selectedItems.size !== 1) return;

    let selectedItem = selectedItems.values().next().value; // ???
    let stagingStatus = sel.getActiveListKey();

    if (!selectedItem) return;

    if (stagingStatus === 'conflicts') {
      showMergeConflictFileForPath(selectedItem.filePath);
    } else {
      await showFilePatchItem(selectedItem.filePath, stagingStatus!);
    }
  };

  const contextMenuOnItem = (
    event: MouseEvent,
    item: SimpleMergeConflictItem | SimpleFilePatch
  ) => {
    let sel = selection();
    if (!sel) return;
    if (sel.getSelectedItems().has(item)) return;
    let target = event.target;
    if (!target || !(target instanceof HTMLElement)) return;

    event.stopPropagation();
    // event.persist(); // WAT?

    setSelection((prev) => {
      return prev?.selectItem(item, event.shiftKey);
    });

    let newEvent = new MouseEvent(event.type, event);
    requestAnimationFrame(() => {
      if (!target?.parentNode) return;
      target.parentNode.dispatchEvent(newEvent);
    });
  };

  const registerItemElement = (
    item: SimpleMergeConflictItem | SimpleFilePatch,
    element: HTMLElement
  ) => {
    CONSOLE.log('registerItemElement:', item, element);
    listElementsByItem.set(item, element);
    return new Disposable(() => listElementsByItem.delete(item));
  };

  const workdir = () => props.workingDirectoryPath;
  return (
    <Show when={props.resolutionProgress} fallback={null}>
      <div
        class={classNames()}
        tabIndex="-1"
        ref={mergeRefs(
          (el: HTMLDivElement) => (refRoot = el),
          stagingFocusStop
        )}
      >
        <Commands target=".github-StagingView">
          <Command command="core:move-up" callback={() => selectPrevious()} />
          <Command command="core:move-down" callback={() => selectNext()} />
          <Command command="core:move-left" callback={diveIntoSelection} />
          <Command
            command="github-solidjs:show-diff-view"
            callback={showDiffView}
          />
          <Command
            command="core:select-up"
            callback={() => selectPrevious(true)}
          />
          <Command
            command="core:select-down"
            callback={() => selectNext(true)}
          />
          <Command command="core:select-all" callback={selectAll} />
          <Command command="core:page-up" callback={() => selectPage(-1)} />
          <Command command="core:page-down" callback={() => selectPage(1)} />
          <Command
            command="core:select-page-up"
            callback={() => selectPage(-1, true)}
          />
          <Command
            command="core:select-page-down"
            callback={() => selectPage(1, true)}
          />
          <Command command="core:move-to-top" callback={() => selectFirst()} />
          <Command
            command="core:move-to-bottom"
            callback={() => selectLast()}
          />
          <Command
            command="core:select-to-top"
            callback={() => selectFirst(true)}
          />
          <Command
            command="core:select-to-bottom"
            callback={() => selectLast(true)}
          />
          <Command command="core:confirm" callback={confirmSelectedItems} />
          <Command
            command="github-solidjs:activate-next-list"
            callback={() => void activateNextList()}
          />
          <Command
            command="github-solidjs:activate-previous-list"
            callback={() => void activatePreviousList()}
          />
          <Command
            command="github-solidjs:jump-to-file"
            callback={() => void openFile()}
          />
          <Command
            command="github-solidjs:resolve-file-as-ours"
            callback={() => void resolveCurrentAsOurs()}
          />
          <Command
            command="github-solidjs:resolve-file-as-theirs"
            callback={() => void resolveCurrentAsTheirs()}
          />
          <Command
            command="github-solidjs:discard-changes-in-selected-files"
            callback={() => void discardChangesFromCommand()}
          />
          <Command command="core:undo" callback={undoLastDiscard} />
        </Commands>

        <Commands target="atom-workspace">
          <Command
            command="github-solidjs:stage-all-changes"
            callback={() => void stageAll()}
          />
          <Command
            command="github-solidjs:unstage-all-changes"
            callback={() => void unstageAll()}
          />
          <Command
            command="github-solidjs:discard-all-changes"
            callback={() => void discardAllFromCommand()}
          />
          <Command
            command="github-solidjs:undo-last-discard-in-git-tab"
            callback={undoLastDiscard}
          />
        </Commands>

        {/* UNSTAGED CHANGES */}
        <div class={unstagedChangesClassNames()}>
          <header class="github-StagingView-header">
            <span class="icon icon-list-unordered" />
            <span class="github-StagingView-title">Unstaged Changes</span>
            <Show when={props.unstagedChanges.length || props.hasUndoHistory}>
              <button
                class="github-StagingView-headerButton github-StagingView-headerButton--iconOnly icon icon-ellipses"
                onClick={showActionsMenu}
              />
            </Show>

            <button
              class="github-StagingView-headerButton icon icon-move-down"
              disabled={props.unstagedChanges.length === 0}
              onClick={stageAll}
            >
              Stage All
            </button>
          </header>
          <div class="github-StagingView-list github-FilePatchListView github-StagingView-unstaged">
            <For each={unstagedChanges()}>
              {(filePatch) => (
                <FilePatchListItemView
                  registerItemElement={registerItemElement}
                  filePatch={filePatch}
                  onDoubleClick={(event) => dblclickOnItem(event, filePatch)}
                  onContextMenu={(event) => contextMenuOnItem(event, filePatch)}
                  onMouseDown={(event) => mousedownOnItem(event, filePatch)}
                  onMouseMove={(event) => mousemoveOnItem(event, filePatch)}
                  selected={selectedItems().has(filePatch)}
                />
              )}
            </For>
            <TruncatedMessage count={unstagedChanges().length} />
          </div>
        </div>

        {/* MERGE CONFLICTS */}
        <Show when={(mergeConflicts()?.length ?? 0) > 0}>
          <div class={mergeConflictsClassNames()}>
            <header class="github-StagingView-header">
              <span
                class={
                  'github-FilePatchListView-icon icon icon-alert status-modified'
                }
              />
              <span class="github-StagingView-title">Merge Conflicts</span>
              <Show when={anyMergeConflictsUnresolved()}>
                <span
                  class="inline-block icon icon-ellipses"
                  onClick={showBulkResolveMenu}
                />
              </Show>
              <button
                class="github-StagingView-headerButton icon icon-move-down"
                disabled={anyMergeConflictsUnresolved()}
                onClick={stageAllMergeConflicts}
              >
                Stage All
              </button>
            </header>

            <div class="github-StagingView-list github-FilePatchListView github-StagingView-merge">
              <For each={mergeConflicts()}>
                {(mergeConflict) => {
                  let fullPath = path.join(workdir()!, mergeConflict.filePath);
                  return (
                    <MergeConflictListItemView
                      mergeConflict={mergeConflict}
                      remainingConflicts={props.resolutionProgress.getRemaining(
                        fullPath
                      )}
                      registerItemElement={registerItemElement}
                      onDoubleClick={(event) =>
                        dblclickOnItem(event, mergeConflict)
                      }
                      onContextMenu={(event) =>
                        contextMenuOnItem(event, mergeConflict)
                      }
                      onMouseDown={(event) =>
                        mousedownOnItem(event, mergeConflict)
                      }
                      onMouseMove={(event) =>
                        mousemoveOnItem(event, mergeConflict)
                      }
                      selected={selectedItems().has(mergeConflict)}
                    />
                  );
                }}
              </For>
              <TruncatedMessage count={mergeConflicts().length} />
            </div>
          </div>
        </Show>

        {/* STAGED CHANGES */}
        <div class={stagedChangesClassNames()}>
          <header class="github-StagingView-header">
            <span class="icon icon-tasklist" />
            <span class="github-StagingView-title">Staged Changes</span>
            <button
              class="github-StagingView-headerButton icon icon-move-up"
              disabled={props.stagedChanges.length === 0}
              onClick={unstageAll}
            >
              Unstage All
            </button>
          </header>
          <div class="github-StagingView-list github-FilePatchListView github-StagingView-staged">
            <For each={stagedChanges()}>
              {(filePatch) => (
                <FilePatchListItemView
                  filePatch={filePatch}
                  registerItemElement={registerItemElement}
                  onDoubleClick={(event) => dblclickOnItem(event, filePatch)}
                  onContextMenu={(event) => contextMenuOnItem(event, filePatch)}
                  onMouseDown={(event) => mousedownOnItem(event, filePatch)}
                  onMouseMove={(event) => mousemoveOnItem(event, filePatch)}
                  selected={selectedItems().has(filePatch)}
                />
              )}
            </For>
          </div>
          <TruncatedMessage count={stagedChanges().length} />
        </div>
      </div>
    </Show>
  );
}
