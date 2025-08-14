import cx from 'classnames'
import * as fs from 'fs-extra'
import { For, Show, createEffect, createMemo, createSignal, mergeProps, on, onCleanup, onMount } from 'solid-js'
import { Disposable, CompositeDisposable } from 'event-kit';
// @ts-ignore
import { remote } from 'electron';
const { Menu, MenuItem } = remote;
import path from 'path';

import FilePatchListItemView from './file-patch-list-item-view';
// import ObserveModel from './observe-model';
import MergeConflictListItemView from './merge-conflict-list-item-view';
import CompositeListSelection from '../models/composite-list-selection';
import ResolutionProgress from '../models/conflicts/resolution-progress';
// import CommitView from './commit-view';
import ChangedFileItem from '../items/changed-file-item';
import Commands, { Command } from '../atom/commands';

const IS_WINDOWS = process.platform === 'win32';

const debounce = (fn, wait) => {
  let timeout;
  /** @param {unknown[]} args */
  return (...args) => {
    return new Promise(resolve => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        resolve(fn(...args));
      }, wait);
    });
  };
};

/** @return {Record<any, Array<any>>} */
function calculateTruncatedLists(lists) {
  let result = Object.keys(lists).reduce((acc, key) => {
    const list = lists[key];
    acc.source[key] = list;
    if (list.length <= MAXIMUM_LISTED_ENTRIES) {
      acc[key] = list;
    } else {
      acc[key] = list.slice(0, MAXIMUM_LISTED_ENTRIES);
    }
    return acc;
  }, { source: {} });

  return /** @type {Record<any, Array<any>>} */ ( /** @type {unknown} */ (result));
}

const MAXIMUM_LISTED_ENTRIES = 1000;

function TruncatedMessage(props) {
  return (
    <Show when={props.count > MAXIMUM_LISTED_ENTRIES}>
      <div class="github-StagingView-group-truncatedMsg">
        List truncated to the first {MAXIMUM_LISTED_ENTRIES} items
      </div>
    </Show>
  );
}

// unstagedChanges: PropTypes.arrayOf(FilePatchItemPropType).isRequired,
// stagedChanges: PropTypes.arrayOf(FilePatchItemPropType).isRequired,
// mergeConflicts: PropTypes.arrayOf(MergeConflictItemPropType),
// workingDirectoryPath: PropTypes.string,
// resolutionProgress: PropTypes.object,
// hasUndoHistory: PropTypes.bool.isRequired,
// commands: PropTypes.object.isRequired,
// notificationManager: PropTypes.object.isRequired,
// workspace: PropTypes.object.isRequired,
// openFiles: PropTypes.func.isRequired,
// attemptFileStageOperation: PropTypes.func.isRequired,
// discardWorkDirChangesForPaths: PropTypes.func.isRequired,
// undoLastDiscard: PropTypes.func.isRequired,
// attemptStageAllOperation: PropTypes.func.isRequired,
// resolveAsOurs: PropTypes.func.isRequired,
// resolveAsTheirs: PropTypes.func.isRequired,
export default function StagingView(rawProps) {
  let props = mergeProps({
    mergeConflicts: [],
    resolutionProgress: new ResolutionProgress()
  }, rawProps);

  let debouncedDidChangeSelectedItem;

  const didChangeSelectedItems = (openNew) => {
    let selectedItems = Array.from(selection().getSelectedItems());
    if (selectedItems.length === 1) {
      didSelectSingleItem(selectedItems[0], openNew);
    }
  };

  let subs = new CompositeDisposable(
    atom.config.observe('github.keyboardNavigationDelay', value => {
      if (value === 0) {
        debouncedDidChangeSelectedItem = didChangeSelectedItems;
      } else {
        debouncedDidChangeSelectedItem = debounce(didChangeSelectedItems, value);
      }
    })
  );

  const getFocusClass = (listKey) => {
    return selection().getActiveListKey() === listKey ?
      'is-focused' : '';
  };

  createEffect(() => {
    console.error(`[StagingView][wtf] unstagedChanges:`, props.unstagedChanges);
  })

  createEffect(() => {
    on(
      [
        () => props.workingDirectoryPath,
        selection
      ],
      ([cWorkDirPath, cSelection], [pWorkDirPath, pSelection]) => {
        console.log('CHANGED! comparing old', pWorkDirPath, 'to new', cWorkDirPath);
        console.log('CHANGED! comparing old', pSelection, 'to new', cSelection);
        let isRepoSame = pWorkDirPath === cWorkDirPath;
        let hasSelectionsPresent = pSelection.getSelectedItems().size > 0 &&
          cSelection.getSelectedItems().size > 0;
        let selectionChanged = pSelection !== cSelection;

        if (isRepoSame && hasSelectionsPresent && selectionChanged) {
          debouncedDidChangeSelectedItem();
        }

        let headItem = cSelection.getHeadItem();
        if (headItem) {
          let element = listElementsByItem.get(headItem);
          if (element) {
            element.scrollIntoViewIfNeeded();
          }
        }

        if (!pWorkDirPath && !pSelection) {
          syncWithWorkspace();
        }
      }
    );
  });

  onCleanup(() => subs.dispose());

  let truncatedLists = createMemo(() => {
    return calculateTruncatedLists({
      unstagedChanges: props.unstagedChanges,
      stagedChanges: props.stagedChanges,
      mergeConflicts: props.mergeConflicts
    });
  });

  let initialSelection = new CompositeListSelection({
    listsByKey: [
      ['unstaged', props.unstagedChanges],
      ['conflicts', props.mergeConflicts],
      ['staged', props.stagedChanges],
    ],
    idForItem: item => item.filePath
  });

  let [selection, setSelection] = createSignal(initialSelection)

  let [mouseSelectionInProgress, setMouseSelectionInProgress] = createSignal(false);

  const listElementsByItem = new WeakMap();
  let refRoot;

  let mouseUpAbortController = new AbortController();

  onMount(() => {
    window.addEventListener('mouseup', handleMouseUp, { signal: mouseUpAbortController.signal });
    subs.add(
      new Disposable(() => mouseUpAbortController.abort()),
      props.workspace.onDidChangeActivePaneItem(() => syncWithWorkspace())
    );
    // TODO: syncWithWorkspace?
  });

  let classNames = () => cx(
    'github-StagingView',
    `${selection().getActiveListKey()}-changes-focused`
  )

  let unstagedChangesClassNames = () => cx(
    'github-StagingView-group',
    'github-UnstagedChanges',
    getFocusClass('unstaged')
  )

  let mergeConflictsClassNames = () => cx(
    'github-StagingView-group',
    'github-MergeConflictPaths',
    getFocusClass('conflicts')
  )

  let stagedChangesClassNames = () => cx(
    'github-StagingView-group',
    'github-StagedChanges',
    getFocusClass('staged')
  )

  let unstagedChanges = () => truncatedLists().unstagedChanges;
  let stagedChanges = () => truncatedLists().stagedChanges;
  let mergeConflicts = () => truncatedLists().mergeConflicts;

  let hasMergeConflicts = () => (mergeConflicts()?.length ?? 0) > 0;

  let anyMergeConflictsUnresolved = createMemo(() => {
    if (!hasMergeConflicts()) return false
    let workdirPath = props.workingDirectoryPath
    return mergeConflicts()
      .map(c => path.join(workdirPath, c.filePath))
      .some(cPath => props.resolutionProgress.getRemaining(cPath) !== 0);
  });

  let selectedItems = () => selection().getSelectedItems();

  const changedFileExists = (filePath, stagingStatus) => {
    return selection().findItem((item, key) => {
      return key === stagingStatus && item.filePath === filePath;
    });
  };

  const getPanesWithStalePendingFilePatchItem = () => {
    // "Stale" means there is no longer a changed file associated with item due
    // to changes being fully staged/unstaged/stashed/deleted.
    return props.workspace.getPanes().filter(pane => {
      const pendingItem = pane.getPendingItem();
      if (!pendingItem) return false;

      // TODO: Fix this.
      const realItem = pendingItem?.getRealItem();
      if (!ChangedFileItem.is(realItem)) {
        return false;
      }

      // We only want to update pending diff views for the currently active
      // repo.
      const isInActiveRepo = realItem.getWorkingDirectory() === this.props.workingDirectoryPath;
      const isStale = !changedFileExists(realItem.getFilePath(), realItem.getStagingStatus());
      return isInActiveRepo && isStale;
    });
  };

  // TODO: Not used now; may be used as part of focus management?
  const getSelectedItems = () => {
    let stagingStatus = selection().getActiveListKey();
    return Array.from(
      selection().getSelectedItems(),
      item => ({ filePath: item.filePath, stagingStatus })
    );
  };

  const showBulkResolveMenu = (event) => {
    event.preventDefault();
    let conflictPaths = props.mergeConflicts.map(c => c.filePath);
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
        click: () => props.resolveAstheirs(conflictPaths)
      })
    );

    menu.popup(remote.getCurrentWindow());
  };

  const showActionsMenu = (event) => {
    event.preventDefault();

    const menu = new Menu();

    const selectedItemCount = selection().getSelectedItems().size;
    const pluralization = selectedItemCount > 1 ? 's' : '';

    menu.append(
      new MenuItem({
        label: 'Discard All Changes',
        click: () => discardAll(),
        enabled: props.unstagedChanges.length > 0,
      })
    );

    menu.append(
      new MenuItem({
        label: 'Discard Changes in Selected File' + pluralization,
        click: () => discardChanges(),
        enabled: !!(props.unstagedChanges.length && selectedItemCount),
      })
    );

    menu.append(
      new MenuItem({
        label: 'Undo Last Discard',
        click: () => undoLastDiscard(),
        enabled: props.hasUndoHistory,
      })
    );

    menu.popup(remote.getCurrentWindow());
  };

  // TODO
  let hasFocus = () => true;

  const didSelectSingleItem = async (selectedItem, openNew = false) => {
    if (!hasFocus()) return;

    if (selection().getActiveListKey() === 'conflicts') {
      if (openNew) {
        await showMergeConflictFileForPath(selectedItem.filePath, { activate: true });
      }
    } else {
      if (openNew) {
        // User explicitly asked to view diff, such as via click.
        await showFilePatchItem(
          selectedItem.filePath,
          selection().getActiveListKey(),
          { activate: false }
        );
      } else {
        const panesWithStaleItemsToUpdate = getPanesWithStalePendingFilePatchItem();
        if (panesWithStaleItemsToUpdate.length > 0) {
          // Update stale items to reflect new selection.
          let promises = panesWithStaleItemsToUpdate.map(async (pane) => {
            await showFilePatchItem(
              selectedItem.filePath,
              selection().getActiveListKey(),
              { activate: false, pane }
            );
          });
          await promises;
        } else {
          // Selection was changed via keyboard navigation, update pending item in active pane
          const activePane = props.workspace.getCenter().getActivePane();
          const activePendingItem = activePane.getPendingItem();

          const activePaneHasPendingFilePatchItem = activePendingItem &&
            activePendingItem.getRealItem &&
            ChangedFileItem.is(activePendingItem.getRealItem());

          if (activePaneHasPendingFilePatchItem) {
            await showFilePatchItem(
              selectedItem.filePath,
              selection().getActiveListKey(),
              { activate: false, pane: activePane }
            );
          }
        }
      }
    }
  };

  const showFilePatchItem = async (
    filePath,
    stagingStatus,
    { activate = false, pane = undefined } = {}
  ) => {
    let uri = ChangedFileItem.buildURI(filePath, props.workingDirectoryPath, stagingStatus);
    const changedFileItem = await props.workspace.open(
      uri, { pending: true, activatePane: activate, activateItem: activate, pane },
    );

    if (activate) {
      let itemRoot = changedFileItem.getElement();
      let focusRoot = itemRoot.querySelector('[tabIndex]');
      focusRoot?.focus();
    } else {
      props.workspace.paneForItem(changedFileItem).activateItem(changedFileItem);
    }
  };

  const showMergeConflictFileForPath = async (relativeFilePath, { activate = false } = {}) => {
    let absolutePath = path.join(props.workingDirectoryPath, relativeFilePath);
    if (await fs.exists(absolutePath)) {
      return props.workspace.open(
        absolutePath,
        {
          activatePane: activate,
          activateItem: activate,
          pending: true
        }
      );
    } else {
      props.notificationManager.addInfo('File has been deleted');
      return null;
    }
  };

  // HANDLERS
  const dblclickOnItem = (_event, item) => {
    return props.attemptFileStageOperation(
      [item.filePath],
      selection().listKeyForItem(item)
    );
  };

  const mousedownOnItem = (event, item) => {
    if (event.ctrlKey && IS_WINDOWS) return; // Open context menu instead.
    if (event.button !== 0) return;

    setMouseSelectionInProgress(true);

    let isAdditionOrSubtraction = event.metaKey || (IS_WINDOWS && event.ctrlKey);

    setSelection(prev => {
      if (isAdditionOrSubtraction) {
        return prev.addOrSubtractSelection(item);
      } else {
        return prev.selectItem(item, event.shiftKey);
      }
    });
  };

  const mousemoveOnItem = (_event, item) => {
    if (!mouseSelectionInProgress()) return;
    setSelection(prev => prev.selectItem(item, true));
  };

  const handleMouseUp = () => {
    let hadSelectionInProgress = mouseSelectionInProgress();
    setMouseSelectionInProgress(false);
    setSelection(prev => prev.coalesce());

    if (hadSelectionInProgress) {
      didChangeSelectedItems(true);
    }
  };

  const resolveCurrentAsOurs = () => props.resolveAsOurs(getSelectedConflictPaths());
  const resolveCurrentAsTheirs = () => props.resolveAsTheirs(getSelectedConflictPaths());

  const getSelectedItemFilePaths = () => {
    return Array.from(selection().getSelectedItems(), item => item.filePath);
  };

  const getSelectedConflictPaths = () => {
    if (selection().getActiveListKey() !== 'conflicts') return [];
    return getSelectedItemFilePaths();
  };

  const openFile = () => props.openFiles(getSelectedItemFilePaths());

  const discardChanges = () => {
    const filePaths = this.getSelectedItemFilePaths();
    return props.discardWorkDirChangesForPaths(filePaths);
  };

  const undoLastDiscard = () => {
    if (!props.hasUndoHistory) return;
    props.undoLastDiscard();
  };

  const activateNextList = () => {
    let advanced = false;
    setSelection(prev => {
      let next = prev.activateNextSelection();
      if (prev === next) return undefined;
      advanced = true;
      return next.coalesce();
    });
    return advanced;
  };

  const activatePreviousList = () => {
    let retreated = false;
    setSelection(prev => {
      let next = prev.activatePreviousSelection();
      if (prev === next) return undefined;
      retreated = true;
      return next.coalesce();
    });
    return retreated;
  };

  // TODO: Not used now; may be used as part of focus management?
  const activateLastList = () => {
    let emptySelection = false;
    setSelection(prev => {
      let next = prev.activateLastSelection();
      emptySelection = next.getSelectedItems().size > 0
      if (prev === next) return undefined;
      return next.coalesce();
    });
    return emptySelection;
  };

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
    let filePaths = props.mergeConflicts.map(c => c.filePath);
    return props.attemptFileStageOperation(filePaths, 'unstaged');
  };

  const discardAll = () => {
    if (props.unstagedChanges.length === 0) return null;
    let filePaths = props.unstagedChanges.map(fp => fp.filePath);
    return props.discardWorkDirChangesForPaths(filePaths);
  };

  const discardChangesFromCommand = () => discardChanges();

  const discardAllFromCommand = () => discardAll();

  const confirmSelectedItems = async () => {
    let itemPaths = getSelectedItemFilePaths();
    await props.attemptFileStageOperation(itemPaths, selection().getActiveListKey());
    setSelection(prev => prev.coalesce());
  };

  const selectPrevious = (preserveTail = false) => {
    setSelection(prev => prev.selectPreviousItem(preserveTail).coalesce());
  };

  const selectNext = (preserveTail = false) => {
    setSelection(prev => prev.selectNextItem(preserveTail).coalesce());
  };

  const selectAll = () => {
    setSelection(prev => prev.selectAllItems().coalesce());
  };

  const selectFirst = (preserveTail = false) => {
    setSelection(prev => prev.selectFirstItem(preserveTail).coalesce());
  };

  const selectLast = (preserveTail = false) => {
    setSelection(prev => prev.selectLastItem(preserveTail).coalesce());
  };

  const diveIntoSelection = async () => {
    let selectedItems = selection().getSelectedItems();
    if (selectedItems.size !== 1) return;

    let selectedItem = selectedItems.values().next().value; // ???
    let stagingStatus = selection().getActiveListKey();

    if (stagingStatus === 'conflicts') {
      showMergeConflictFileForPath(selectedItem.filePath, { activate: true });
    } else {
      await showFilePatchItem(
        selectedItem.filePath,
        selection().getActiveListKey(),
        { activate: true }
      );
    }
  };

  const syncWithWorkspace = () => {
    let item = props.workspace.getActivePaneItem();
    if (!item) return;

    // UGH, "real items"

    // TODO
  };

  const showDiffView = async () => {
    let selectedItems = selection().getSelectedItems();
    if (selectedItems.size !== 1) return;

    let selectedItem = selectedItems.values().next().value; // ???
    let stagingStatus = selection().getActiveListKey();

    if (stagingStatus === 'conflicts') {
      showMergeConflictFileForPath(selectedItem.filePath);
    } else {
      await showFilePatchItem(
        selectedItem.filePath,
        selection().getActiveListKey()
      );
    }
  };

  const contextMenuOnItem = (event, item) => {
    if (selection().getSelectedItems().has(item)) return;

    event.stopPropagation();
    // event.persist(); // WAT?

    setSelection((prev) => {
      return prev.selectItem(item, event.shiftKey);
    });

    let newEvent = new MouseEvent(event.type, event);
    requestAnimationFrame(() => {
      if (!event.target.parentNode) return;
      event.target.parentNode.dispatchEvent(newEvent);
    });
  };

  const registerItemElement = (item, element) => {
    listElementsByItem.set(item, element);
  };

  if (!props.resolutionProgress) return null
  console.log('[StagingView][wtf] Rendering!!!', performance.now());
  return (
    <div
      class={classNames()}
      tabIndex="-1"
      ref={refRoot}
    >
      <Commands registry={props.commands} target=".github-StagingView">
        <Command command="core:move-up" callback={() => selectPrevious()} />
        <Command command="core:move-down" callback={() => selectNext()} />
        <Command command="core:move-left" callback={diveIntoSelection} />
        <Command command="github-solidjs:show-diff-view" callback={showDiffView} />
        <Command command="core:select-up" callback={() => selectPrevious(true)} />
        <Command command="core:select-down" callback={() => selectNext(true)} />
        <Command command="core:select-all" callback={selectAll} />
        <Command command="core:move-to-top" callback={selectFirst} />
        <Command command="core:move-to-bottom" callback={selectLast} />
        <Command command="core:select-to-top" callback={() => selectFirst(true)} />
        <Command command="core:select-to-bottom" callback={() => selectLast(true)} />
        <Command command="core:confirm" callback={confirmSelectedItems} />
        <Command command="github-solidjs:activate-next-list" callback={activateNextList} />
        <Command command="github-solidjs:activate-previous-list" callback={activatePreviousList} />
        <Command command="github-solidjs:jump-to-file" callback={openFile} />
        <Command command="github-solidjs:resolve-file-as-ours" callback={resolveCurrentAsOurs} />
        <Command command="github-solidjs:resolve-file-as-theirs" callback={resolveCurrentAsTheirs} />
        <Command command="github-solidjs:discard-changes-in-selected-files" callback={discardChangesFromCommand} />
        <Command command="core:undo" callback={undoLastDiscard} />
      </Commands>

      <Commands registry={props.commands} target="atom-workspace">
        <Command command="github-solidjs:stage-all-changes" callback={stageAll} />
        <Command command="github-solidjs:unstage-all-changes" callback={unstageAll} />
        <Command command="github-solidjs:discard-all-changes" callback={discardAllFromCommand} />
        <Command command="github-solidjs:undo-last-discard-in-git-tab"
          callback={undoLastDiscard}
        />
      </Commands>

      {/* UNSTAGED CHANGES */}
      <div class={unstagedChangesClassNames()}>
        <header class="github-StagingView-header">
          <span class="icon icon-list-unordered"></span>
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
            onClick={stageAll}>
            Stage All
          </button>
        </header>
        <div class="github-StagingView-list github-FilePatchListView github-StagingView-unstaged">
          <For each={unstagedChanges()}>
            {(filePatch) => (
              <FilePatchListItemView
                key={filePatch.filePath}
                registerItemElement={registerItemElement}
                filePatch={filePatch}
                onDoubleClick={event => dblclickOnItem(event, filePatch)}
                onContextMenu={event => contextMenuOnItem(event, filePatch)}
                onMouseDown={event => mousedownOnItem(event, filePatch)}
                onMouseMove={event => mousemoveOnItem(event, filePatch)}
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
            <span class={'github-FilePatchListView-icon icon icon-alert status-modified'} />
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
              onClick={stageAllMergeConflicts}>
              Stage All
            </button>
          </header>

          <div class="github-StagingView-list github-FilePatchListView github-StagingView-merge">
            <For each={mergeConflicts()}>
              {(mergeConflict) => {
                let fullPath = path.join(props.workingDirectoryPath, mergeConflict.filePath);
                return (
                  <MergeConflictListItemView
                    key={fullPath}
                    mergeConflict={mergeConflict}
                    remainingConflicts={props.resolutionProgress.getRemaining(fullPath)}
                    registerItemElement={registerItemElement}
                    onDoubleClick={event => dblclickOnItem(event, mergeConflict)}
                    onContextMenu={event => contextMenuOnItem(event, mergeConflict)}
                    onMouseDown={event => mousedownOnItem(event, mergeConflict)}
                    onMouseMove={event => mousemoveOnItem(event, mergeConflict)}
                    selected={selectedItems().has(mergeConflict)}
                  />
                )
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
          <span class="github-StagingView-title">
            Staged Changes
          </span>
          <button class="github-StagingView-headerButton icon icon-move-up"
            disabled={props.stagedChanges.length === 0}
            onClick={unstageAll}>
            Unstage All
          </button>
        </header>
        <div class="github-StagingView-list github-FilePatchListView github-StagingView-staged">
          <For each={stagedChanges()}>
            {(filePatch) => (
              <FilePatchListItemView
                key={filePatch.filePath}
                filePatch={filePatch}
                registerItemElement={registerItemElement}
                onDoubleClick={event => dblclickOnItem(event, filePatch)}
                onContextMenu={event => contextMenuOnItem(event, filePatch)}
                onMouseDown={event => mousedownOnItem(event, filePatch)}
                onMouseMove={event => mousemoveOnItem(event, filePatch)}
                selected={selectedItems().has(filePatch)}
              />
            )}
          </For>
        </div>
        <TruncatedMessage count={stagedChanges().length} />
      </div>
    </div>
  );

}
