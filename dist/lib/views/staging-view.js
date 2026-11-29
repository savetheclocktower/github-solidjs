'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var remote = require('@electron/remote');
var index$1 = require('../../index2.js');
var eventKit = require('../../event-kit.js');
var index = require('../../index.js');
var path = require('path');
var solid = require('../../solid.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_models_compositeListSelection = require('../models/composite-list-selection.js');
var lib_models_conflicts_resolutionProgress = require('../models/conflicts/resolution-progress.js');
var lib_focusableGroup = require('../focusable-group.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useConfig = require('../hooks/use-config.js');
var lib_items_changedFileItem = require('../items/changed-file-item.js');
var lib_items_gitTabItemContext = require('../items/git-tab-item-context.js');
var lib_packageConfig = require('../package-config.js');
var lib_utils_console = require('../../console.js');
var lib_views_filePatchListItemView = require('./file-patch-list-item-view.js');
var lib_views_mergeConflictListItemView = require('./merge-conflict-list-item-view.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../models/list-selection.js');
require('atom');
require('os');
require('events');
require('../models/author.js');
require('../hooks/use-model-value.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../package-json.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-StagingView-group-truncatedMsg>List truncated to the first 1000 items`),
  _tmpl$2 = /*#__PURE__*/web.template(`<button class="github-StagingView-headerButton github-StagingView-headerButton--iconOnly icon icon-ellipses">`),
  _tmpl$3 = /*#__PURE__*/web.template(`<span class="inline-block icon icon-ellipses">`),
  _tmpl$4 = /*#__PURE__*/web.template(`<div><header class=github-StagingView-header><span class="github-FilePatchListView-icon icon icon-alert status-modified"></span><span class=github-StagingView-title>Merge Conflicts</span><button class="github-StagingView-headerButton icon icon-move-down">Stage All</button></header><div class="github-StagingView-list github-FilePatchListView github-StagingView-merge">`),
  _tmpl$5 = /*#__PURE__*/web.template(`<div tabindex=-1><div><header class=github-StagingView-header><span class="icon icon-list-unordered"></span><span class=github-StagingView-title>Unstaged Changes</span><button class="github-StagingView-headerButton icon icon-move-down">Stage All</button></header><div class="github-StagingView-list github-FilePatchListView github-StagingView-unstaged"></div></div><div><header class=github-StagingView-header><span class="icon icon-tasklist"></span><span class=github-StagingView-title>Staged Changes</span><button class="github-StagingView-headerButton icon icon-move-up">Unstage All</button></header><div class="github-StagingView-list github-FilePatchListView github-StagingView-staged">`);
const {
  Menu,
  MenuItem
} = remote;
const DEBUG = false;
const CONSOLE = new lib_utils_console.Console('[StagingView]', {
  enabled: DEBUG
});
const IS_WINDOWS = process.platform === 'win32';
/** The focus stop for the staging area as a whole. */
const STAGING = 'staging';
function calculateTruncatedLists(lists) {
  return Object.keys(lists).reduce((acc, key) => {
    const list = lists[key];
    acc.source[key] = list;
    if (list.length <= MAXIMUM_LISTED_ENTRIES) {
      acc[key] = list;
    } else {
      acc[key] = list.slice(0, MAXIMUM_LISTED_ENTRIES);
    }
    return acc;
  }, {
    source: {}
  });
}
const MAXIMUM_LISTED_ENTRIES = 1000;
function TruncatedMessage(props) {
  return solid.createComponent(solid.Show, {
    get when() {
      return props.count > MAXIMUM_LISTED_ENTRIES;
    },
    get children() {
      return _tmpl$();
    }
  });
}
function StagingView(rawProps) {
  let props = solid.mergeProps({
    mergeConflicts: [],
    resolutionProgress: new lib_models_conflicts_resolutionProgress()
  }, rawProps);
  const {
    notifications,
    workspace
  } = lib_atomEnvironment.useAtom();
  const rawMergeConflicts = solid.createMemo(() => {
    return props.mergeConflicts ?? [];
  });
  let initialSelection = new lib_models_compositeListSelection({
    listsByKey: [['unstaged', props.unstagedChanges], ['conflicts', rawMergeConflicts()], ['staged', props.stagedChanges]],
    idForItem: item => item.filePath
  });
  let [selection, setSelection] = solid.createSignal(initialSelection);
  let [mouseSelectionInProgress, setMouseSelectionInProgress] = solid.createSignal(false);
  let refRoot;
  const didChangeSelectedItems = (openNew = false) => {
    let sel = selection();
    if (!sel) return;
    let selectedItems = Array.from(sel.getSelectedItems());
    if (selectedItems.length === 1) {
      didSelectSingleItem(selectedItems[0], openNew);
    }
  };
  const keyboardNavigationDelay = lib_hooks_useConfig.useConfig(lib_packageConfig.configKey('keyboardNavigationDelay'));
  const debouncedDidChangeSelectedItems = solid.createMemo(() => {
    let value = keyboardNavigationDelay();
    if (value === 0) return didChangeSelectedItems;
    return lib_helpers.debounce(didChangeSelectedItems, value);
  });
  const getFocusClass = listKey => {
    return selection()?.getActiveListKey() === listKey ? 'is-focused' : '';
  };
  solid.createEffect(solid.on([() => props.workingDirectoryPath, selection], ([cWorkDirPath, cSelection], prevValues) => {
    if (!prevValues) return;
    let [pWorkDirPath, pSelection] = prevValues;
    CONSOLE.log('CHANGED workingDirectoryPath? Comparing old', pWorkDirPath, 'to new', cWorkDirPath);
    CONSOLE.log('CHANGED selection? comparing old', pSelection, 'to new', cSelection);
    let isRepoSame = pWorkDirPath === cWorkDirPath;
    let hasSelectionsPresent = (pSelection?.getSelectedItems().size ?? 0) > 0 && (cSelection?.getSelectedItems().size ?? 0) > 0;
    let selectionChanged = pSelection !== cSelection;
    // Detect when the selection changes because of action by the user,
    // rather than implicitly when the repo itself changes.
    if (isRepoSame && hasSelectionsPresent && selectionChanged) {
      debouncedDidChangeSelectedItems()();
    }
    let headItem = cSelection?.getHeadItem();
    if (headItem) {
      let element = listElementsByItem.get(headItem);
      CONSOLE.log('listElementsByItem retrieved element', element, 'for item', headItem);
      if (element?.scrollIntoViewIfNeeded) {
        element.scrollIntoViewIfNeeded();
      } else {
        CONSOLE.warn('No scrollIntoViewIfNeeded defined on', element);
      }
    }
  }));
  let truncatedLists = solid.createMemo(() => {
    return calculateTruncatedLists({
      unstagedChanges: props.unstagedChanges,
      stagedChanges: props.stagedChanges,
      mergeConflicts: rawMergeConflicts()
    });
  });
  solid.createEffect(solid.on([() => props.unstagedChanges, () => props.stagedChanges, () => props.mergeConflicts, truncatedLists], ([cUnstaged, cStaged, cConflicts, _cList], prevValues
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
    let keys = ['unstagedChanges', 'stagedChanges', 'mergeConflicts'];
    if (!keys.some(key => pList.source[key] !== nextProps[key])) {
      return;
    }
    let nextLists = calculateTruncatedLists({
      unstagedChanges: cUnstaged,
      stagedChanges: cStaged,
      mergeConflicts: cConflicts
    });
    setSelection(prev => {
      return prev?.updateLists([['unstaged', nextLists.unstagedChanges], ['conflicts', nextLists.mergeConflicts], ['staged', nextLists.stagedChanges]]);
    });
  }));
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
  solid.onMount(() => {
    window.addEventListener('mouseup', handleMouseUp);
    solid.onCleanup(() => window.removeEventListener('mouseup', handleMouseUp));
  });
  const activeItemSub = workspace.onDidChangeActivePaneItem(() => syncWithWorkspace());
  solid.onCleanup(() => activeItemSub.dispose());
  const isPopulated = solid.createMemo(() => props.workingDirectoryPath != null && (props.unstagedChanges.length > 0 || props.stagedChanges.length > 0 || props.mergeConflicts.length > 0));
  solid.createEffect(solid.on(isPopulated, (now, before) => {
    if (now && !before) syncWithWorkspace();
  }));
  let classNames = () => index$1.cx('github-StagingView', {
    [`${selection()?.getActiveListKey() ?? ''}-changes-focused`]: !!selection(),
    'github-StagingView--busy': props.stagingOperationInProgress
  });
  let unstagedChangesClassNames = () => index$1.cx('github-StagingView-group', 'github-UnstagedChanges', getFocusClass('unstaged'));
  let mergeConflictsClassNames = () => index$1.cx('github-StagingView-group', 'github-MergeConflictPaths', getFocusClass('conflicts'));
  let stagedChangesClassNames = () => index$1.cx('github-StagingView-group', 'github-StagedChanges', getFocusClass('staged'));
  let unstagedChanges = () => truncatedLists().unstagedChanges;
  let stagedChanges = () => truncatedLists().stagedChanges;
  let mergeConflicts = () => truncatedLists().mergeConflicts;
  let hasMergeConflicts = () => (mergeConflicts()?.length ?? 0) > 0;
  let anyMergeConflictsUnresolved = solid.createMemo(() => {
    if (!hasMergeConflicts()) return false;
    let workdirPath = props.workingDirectoryPath;
    if (!workdirPath) return false;
    return mergeConflicts().map(c => path.join(workdirPath, c.filePath)).some(cPath => props.resolutionProgress.getRemaining(cPath) !== 0);
  });
  let selectedItems = () => {
    return selection()?.getSelectedItems() ?? new Set();
  };
  const changedFileExists = (filePath, stagingStatus) => {
    let sel = selection();
    if (!sel) return false;
    return sel.findItem((item, key) => {
      return key === stagingStatus && item.filePath === filePath;
    });
  };
  const getPanesWithStalePendingFilePatchItem = () => {
    // "Stale" means there is no longer a changed file associated with item due
    // to changes being fully staged/unstaged/stashed/deleted.
    return workspace.getPanes().filter(pane => {
      const pendingItem = pane.getPendingItem();
      if (!(pendingItem instanceof lib_items_changedFileItem)) return false;
      // We only want to update pending diff views for the currently active
      // repo.
      const isInActiveRepo = pendingItem.getWorkingDirectory() === props.workingDirectoryPath;
      const isStale = !changedFileExists(pendingItem.getFilePath(), pendingItem.getStagingStatus());
      return isInActiveRepo && isStale;
    });
  };
  const showBulkResolveMenu = event => {
    event.preventDefault();
    let conflictPaths = rawMergeConflicts().map(c => c.filePath);
    let menu = new Menu();
    menu.append(new MenuItem({
      label: 'Resolve All as Ours',
      click: () => props.resolveAsOurs(conflictPaths)
    }));
    menu.append(new MenuItem({
      label: 'Resolve All as Theirs',
      click: () => props.resolveAsTheirs(conflictPaths)
    }));
    menu.popup({
      window: remote.getCurrentWindow()
    });
  };
  const showActionsMenu = event => {
    event.preventDefault();
    const menu = new Menu();
    const selectedItemCount = selection()?.getSelectedItems().size ?? 0;
    const pluralization = selectedItemCount > 1 ? 's' : '';
    menu.append(new MenuItem({
      label: 'Discard All Changes',
      click: () => discardAll(),
      enabled: props.unstagedChanges.length > 0
    }));
    menu.append(new MenuItem({
      label: 'Discard Changes in Selected File' + pluralization,
      click: () => discardChanges(),
      enabled: !!(props.unstagedChanges.length && selectedItemCount)
    }));
    menu.append(new MenuItem({
      label: 'Undo Last Discard',
      click: () => undoLastDiscard(),
      enabled: props.hasUndoHistory
    }));
    menu.popup({
      window: remote.getCurrentWindow()
    });
  };
  let hasFocus = () => !!refRoot?.contains(document.activeElement);
  const didSelectSingleItem = async (selectedItem, openNew = false) => {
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
        await showFilePatchItem(selectedItem.filePath, sel.getActiveListKey(), {
          activate: false
        });
      } else {
        const panesWithStaleItemsToUpdate = getPanesWithStalePendingFilePatchItem();
        if (panesWithStaleItemsToUpdate.length > 0) {
          // Update stale items to reflect new selection.
          let promises = panesWithStaleItemsToUpdate.map(pane => {
            return showFilePatchItem(selectedItem.filePath, sel.getActiveListKey(), {
              activate: false,
              pane
            });
          });
          await Promise.all(promises);
        } else {
          // Selection was changed via keyboard navigation, update pending item in active pane
          const activePane = workspace.getCenter().getActivePane();
          const activePendingItem = activePane.getPendingItem();
          const activePaneHasPendingFilePatchItem = activePendingItem instanceof lib_items_changedFileItem;
          if (activePaneHasPendingFilePatchItem) {
            await showFilePatchItem(selectedItem.filePath, sel.getActiveListKey(), {
              activate: false,
              pane: activePane
            });
          }
        }
      }
    }
  };
  const showFilePatchItem = async (filePath, stagingStatus, {
    activate = false,
    pane
  } = {}) => {
    let uri = lib_items_changedFileItem.buildURI(filePath, props.workingDirectoryPath ?? '', stagingStatus);
    const changedFileItem = await workspace.open(uri, {
      pending: true,
      activatePane: activate,
      activateItem: activate,
      pane
    });
    if (!(changedFileItem instanceof lib_items_changedFileItem)) {
      throw new Error(`Expected a ChangedFileItem for URI: ${uri}`);
    }
    if (activate) {
      // Waits for the diff to render, if it hasn't yet.
      changedFileItem.focus();
    } else {
      workspace.paneForItem(changedFileItem)?.activateItem(changedFileItem);
    }
  };
  const showMergeConflictFileForPath = async (relativeFilePath, {
    activate = false
  } = {}) => {
    if (!props.workingDirectoryPath) return;
    let absolutePath = path.join(props.workingDirectoryPath, relativeFilePath);
    if (await index.libExports.exists(absolutePath)) {
      return workspace.open(absolutePath, {
        activatePane: activate,
        activateItem: activate,
        pending: true
      });
    } else {
      notifications.addInfo('File has been deleted.');
      return null;
    }
  };
  // HANDLERS
  const dblclickOnItem = (_event, item) => {
    let listKey = selection()?.listKeyForItem(item);
    if (!listKey) return;
    return props.attemptFileStageOperation([item.filePath], listKey);
  };
  const mousedownOnItem = (event, item) => {
    if (event.ctrlKey && !IS_WINDOWS) return; // Open context menu instead.
    if (event.button !== 0) return;
    setMouseSelectionInProgress(true);
    let isAdditionOrSubtraction = event.metaKey || IS_WINDOWS && event.ctrlKey;
    setSelection(prev => {
      if (isAdditionOrSubtraction) {
        return prev?.addOrSubtractSelection(item);
      } else {
        return prev?.selectItem(item, event.shiftKey);
      }
    });
  };
  const mousemoveOnItem = (_event, item) => {
    if (!mouseSelectionInProgress()) return;
    setSelection(prev => prev?.selectItem(item, true));
  };
  const handleMouseUp = () => {
    let hadSelectionInProgress = mouseSelectionInProgress();
    setMouseSelectionInProgress(false);
    setSelection(prev => prev?.coalesce());
    if (hadSelectionInProgress) {
      didChangeSelectedItems(true);
    }
  };
  const resolveCurrentAsOurs = () => props.resolveAsOurs(getSelectedConflictPaths());
  const resolveCurrentAsTheirs = () => props.resolveAsTheirs(getSelectedConflictPaths());
  const getSelectedItemFilePaths = () => {
    return Array.from(selection()?.getSelectedItems() ?? [], item => item.filePath);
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
    setSelection(prev => {
      let next = prev?.activateNextSelection();
      if (prev === next) return prev;
      advanced = true;
      return next?.coalesce();
    });
    return advanced;
  };
  const activatePreviousList = () => {
    let retreated = false;
    setSelection(prev => {
      let next = prev?.activatePreviousSelection();
      if (prev === next) return prev;
      retreated = true;
      return next?.coalesce();
    });
    return retreated;
  };
  const activateLastList = () => {
    let emptySelection = false;
    setSelection(prev => {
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
  const stagingFocusStop = lib_focusableGroup.focusStop(STAGING, {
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
    let sel = selection();
    if (!sel) return;
    await props.attemptFileStageOperation(itemPaths, sel.getActiveListKey());
    setSelection(prev => prev?.coalesce());
  };
  const selectPrevious = (preserveTail = false) => {
    setSelection(prev => prev?.selectPreviousItem(preserveTail).coalesce());
  };
  const selectNext = (preserveTail = false) => {
    setSelection(prev => prev?.selectNextItem(preserveTail).coalesce());
  };
  const selectAll = () => {
    setSelection(prev => prev?.selectAllItems().coalesce());
  };
  const selectFirst = (preserveTail = false) => {
    setSelection(prev => prev?.selectFirstItem(preserveTail).coalesce());
  };
  const selectLast = (preserveTail = false) => {
    setSelection(prev => prev?.selectLastItem(preserveTail).coalesce());
  };
  // The number of items to move for page-up/page-down: however many fit in
  // the visible part of the active list, minus one so that the user keeps a
  // row of context.
  const pageSize = () => {
    let head = selection()?.getActiveSelection().getHeadItem();
    let element = head ? listElementsByItem.get(head) : undefined;
    let viewport = element?.closest('.github-StagingView-list');
    if (!element || !viewport || element.offsetHeight === 0) return 1;
    return Math.max(1, Math.floor(viewport.clientHeight / element.offsetHeight) - 1);
  };
  // Moves the selection a page up or down. Unlike moving by a single item,
  // this stops at the edges of the active list rather than continuing into
  // the adjacent one.
  const selectPage = (direction, preserveTail = false) => {
    let distance = pageSize();
    setSelection(prev => {
      if (!prev) return prev;
      let active = prev.getActiveSelection();
      let items = active.getItems();
      if (items.length === 0) return prev;
      let head = active.getHeadItem();
      let index = head ? items.indexOf(head) : -1;
      let targetIndex = Math.min(items.length - 1, Math.max(0, index + direction * distance));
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
      showMergeConflictFileForPath(selectedItem.filePath, {
        activate: true
      });
    } else {
      await showFilePatchItem(selectedItem.filePath, sel.getActiveListKey(), {
        activate: true
      });
    }
  };
  /** Selects a file without opening its diff. Returns whether it was found. */
  const quietlySelectItem = (filePath, stagingStatus) => {
    let found = false;
    setSelection(prev => {
      let item = prev?.findItem((each, key) => each.filePath === filePath && key === stagingStatus);
      if (!item) {
        // FIXME: make staging view display no selected item
        console.log(`Unable to find item at path ${filePath} with staging status ${stagingStatus}`);
        // Leave the selection as it was.
        return prev;
      }
      found = true;
      return prev?.selectItem(item);
    });
    return found;
  };
  // Let the Git tab item route requests (e.g., from `RootController`) here.
  const gitTabItem = solid.useContext(lib_items_gitTabItemContext);
  if (gitTabItem) {
    const registration = gitTabItem.registerStagingView({
      quietlySelectItem
    });
    solid.onCleanup(() => registration.dispose());
  }
  const syncWithWorkspace = async () => {
    let item = workspace.getActivePaneItem();
    if (!(item instanceof lib_items_changedFileItem)) return;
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
      await showFilePatchItem(selectedItem.filePath, stagingStatus);
    }
  };
  const contextMenuOnItem = (event, item) => {
    let sel = selection();
    if (!sel) return;
    if (sel.getSelectedItems().has(item)) return;
    let target = event.target;
    if (!target || !(target instanceof HTMLElement)) return;
    event.stopPropagation();
    // event.persist(); // WAT?
    setSelection(prev => {
      return prev?.selectItem(item, event.shiftKey);
    });
    let newEvent = new MouseEvent(event.type, event);
    requestAnimationFrame(() => {
      if (!target?.parentNode) return;
      target.parentNode.dispatchEvent(newEvent);
    });
  };
  const registerItemElement = (item, element) => {
    CONSOLE.log('registerItemElement:', item, element);
    listElementsByItem.set(item, element);
    return new eventKit.eventKitExports.Disposable(() => listElementsByItem.delete(item));
  };
  const workdir = () => props.workingDirectoryPath;
  return solid.createComponent(solid.Show, {
    get when() {
      return props.resolutionProgress;
    },
    fallback: null,
    get children() {
      var _el$2 = _tmpl$5(),
        _el$3 = _el$2.firstChild,
        _el$4 = _el$3.firstChild,
        _el$5 = _el$4.firstChild,
        _el$6 = _el$5.nextSibling,
        _el$8 = _el$6.nextSibling,
        _el$9 = _el$4.nextSibling,
        _el$15 = _el$3.nextSibling,
        _el$16 = _el$15.firstChild,
        _el$17 = _el$16.firstChild,
        _el$18 = _el$17.nextSibling,
        _el$19 = _el$18.nextSibling,
        _el$20 = _el$16.nextSibling;
      var _ref$ = lib_helpers.mergeRefs(el => refRoot = el, stagingFocusStop);
      typeof _ref$ === "function" && web.use(_ref$, _el$2);
      web.insert(_el$2, solid.createComponent(lib_atom_commands.default, {
        target: ".github-StagingView",
        get children() {
          return [solid.createComponent(lib_atom_commands.Command, {
            command: "core:move-up",
            callback: () => selectPrevious()
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:move-down",
            callback: () => selectNext()
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:move-left",
            callback: diveIntoSelection
          }), solid.createComponent(lib_atom_commands.Command, {
            get command() {
              return lib_packageConfig.commandName('show-diff-view');
            },
            callback: showDiffView
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:select-up",
            callback: () => selectPrevious(true)
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:select-down",
            callback: () => selectNext(true)
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:select-all",
            callback: selectAll
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:page-up",
            callback: () => selectPage(-1)
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:page-down",
            callback: () => selectPage(1)
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:select-page-up",
            callback: () => selectPage(-1, true)
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:select-page-down",
            callback: () => selectPage(1, true)
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:move-to-top",
            callback: () => selectFirst()
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:move-to-bottom",
            callback: () => selectLast()
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:select-to-top",
            callback: () => selectFirst(true)
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:select-to-bottom",
            callback: () => selectLast(true)
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:confirm",
            callback: confirmSelectedItems
          }), solid.createComponent(lib_atom_commands.Command, {
            get command() {
              return lib_packageConfig.commandName('activate-next-list');
            },
            callback: () => void activateNextList()
          }), solid.createComponent(lib_atom_commands.Command, {
            get command() {
              return lib_packageConfig.commandName('activate-previous-list');
            },
            callback: () => void activatePreviousList()
          }), solid.createComponent(lib_atom_commands.Command, {
            get command() {
              return lib_packageConfig.commandName('jump-to-file');
            },
            callback: () => void openFile()
          }), solid.createComponent(lib_atom_commands.Command, {
            get command() {
              return lib_packageConfig.commandName('resolve-file-as-ours');
            },
            callback: () => void resolveCurrentAsOurs()
          }), solid.createComponent(lib_atom_commands.Command, {
            get command() {
              return lib_packageConfig.commandName('resolve-file-as-theirs');
            },
            callback: () => void resolveCurrentAsTheirs()
          }), solid.createComponent(lib_atom_commands.Command, {
            get command() {
              return lib_packageConfig.commandName('discard-changes-in-selected-files');
            },
            callback: () => void discardChangesFromCommand()
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:undo",
            callback: undoLastDiscard
          })];
        }
      }), _el$3);
      web.insert(_el$2, solid.createComponent(lib_atom_commands.default, {
        target: "atom-workspace",
        get children() {
          return [solid.createComponent(lib_atom_commands.Command, {
            get command() {
              return lib_packageConfig.commandName('stage-all-changes');
            },
            callback: () => void stageAll()
          }), solid.createComponent(lib_atom_commands.Command, {
            get command() {
              return lib_packageConfig.commandName('unstage-all-changes');
            },
            callback: () => void unstageAll()
          }), solid.createComponent(lib_atom_commands.Command, {
            get command() {
              return lib_packageConfig.commandName('discard-all-changes');
            },
            callback: () => void discardAllFromCommand()
          }), solid.createComponent(lib_atom_commands.Command, {
            get command() {
              return lib_packageConfig.commandName('undo-last-discard-in-git-tab');
            },
            callback: undoLastDiscard
          })];
        }
      }), _el$3);
      web.insert(_el$4, solid.createComponent(solid.Show, {
        get when() {
          return props.unstagedChanges.length || props.hasUndoHistory;
        },
        get children() {
          var _el$7 = _tmpl$2();
          _el$7.addEventListener("click", showActionsMenu);
          return _el$7;
        }
      }), _el$8);
      _el$8.addEventListener("click", stageAll);
      web.insert(_el$9, solid.createComponent(solid.For, {
        get each() {
          return unstagedChanges();
        },
        children: filePatch => solid.createComponent(lib_views_filePatchListItemView, {
          registerItemElement: registerItemElement,
          filePatch: filePatch,
          onDblClick: event => dblclickOnItem(event, filePatch),
          onContextMenu: event => contextMenuOnItem(event, filePatch),
          onMouseDown: event => mousedownOnItem(event, filePatch),
          onMouseMove: event => mousemoveOnItem(event, filePatch),
          get selected() {
            return selectedItems().has(filePatch);
          }
        })
      }), null);
      web.insert(_el$9, solid.createComponent(TruncatedMessage, {
        get count() {
          return unstagedChanges().length;
        }
      }), null);
      web.insert(_el$2, solid.createComponent(solid.Show, {
        get when() {
          return (mergeConflicts()?.length ?? 0) > 0;
        },
        get children() {
          var _el$0 = _tmpl$4(),
            _el$1 = _el$0.firstChild,
            _el$10 = _el$1.firstChild,
            _el$11 = _el$10.nextSibling,
            _el$13 = _el$11.nextSibling,
            _el$14 = _el$1.nextSibling;
          web.insert(_el$1, solid.createComponent(solid.Show, {
            get when() {
              return anyMergeConflictsUnresolved();
            },
            get children() {
              var _el$12 = _tmpl$3();
              _el$12.addEventListener("click", showBulkResolveMenu);
              return _el$12;
            }
          }), _el$13);
          _el$13.addEventListener("click", stageAllMergeConflicts);
          web.insert(_el$14, solid.createComponent(solid.For, {
            get each() {
              return mergeConflicts();
            },
            children: mergeConflict => {
              let fullPath = path.join(workdir(), mergeConflict.filePath);
              return solid.createComponent(lib_views_mergeConflictListItemView, {
                mergeConflict: mergeConflict,
                get remainingConflicts() {
                  return props.resolutionProgress.getRemaining(fullPath);
                },
                registerItemElement: registerItemElement,
                onDblClick: event => dblclickOnItem(event, mergeConflict),
                onContextMenu: event => contextMenuOnItem(event, mergeConflict),
                onMouseDown: event => mousedownOnItem(event, mergeConflict),
                onMouseMove: event => mousemoveOnItem(event, mergeConflict),
                get selected() {
                  return selectedItems().has(mergeConflict);
                }
              });
            }
          }), null);
          web.insert(_el$14, solid.createComponent(TruncatedMessage, {
            get count() {
              return mergeConflicts().length;
            }
          }), null);
          solid.createRenderEffect(_p$ => {
            var _v$ = mergeConflictsClassNames(),
              _v$2 = anyMergeConflictsUnresolved();
            _v$ !== _p$.e && web.className(_el$0, _p$.e = _v$);
            _v$2 !== _p$.t && (_el$13.disabled = _p$.t = _v$2);
            return _p$;
          }, {
            e: undefined,
            t: undefined
          });
          return _el$0;
        }
      }), _el$15);
      _el$19.addEventListener("click", unstageAll);
      web.insert(_el$20, solid.createComponent(solid.For, {
        get each() {
          return stagedChanges();
        },
        children: filePatch => solid.createComponent(lib_views_filePatchListItemView, {
          filePatch: filePatch,
          registerItemElement: registerItemElement,
          onDblClick: event => dblclickOnItem(event, filePatch),
          onContextMenu: event => contextMenuOnItem(event, filePatch),
          onMouseDown: event => mousedownOnItem(event, filePatch),
          onMouseMove: event => mousemoveOnItem(event, filePatch),
          get selected() {
            return selectedItems().has(filePatch);
          }
        })
      }));
      web.insert(_el$15, solid.createComponent(TruncatedMessage, {
        get count() {
          return stagedChanges().length;
        }
      }), null);
      solid.createRenderEffect(_p$ => {
        var _v$3 = classNames(),
          _v$4 = unstagedChangesClassNames(),
          _v$5 = props.unstagedChanges.length === 0,
          _v$6 = stagedChangesClassNames(),
          _v$7 = props.stagedChanges.length === 0;
        _v$3 !== _p$.e && web.className(_el$2, _p$.e = _v$3);
        _v$4 !== _p$.t && web.className(_el$3, _p$.t = _v$4);
        _v$5 !== _p$.a && (_el$8.disabled = _p$.a = _v$5);
        _v$6 !== _p$.o && web.className(_el$15, _p$.o = _v$6);
        _v$7 !== _p$.i && (_el$19.disabled = _p$.i = _v$7);
        return _p$;
      }, {
        e: undefined,
        t: undefined,
        a: undefined,
        o: undefined,
        i: undefined
      });
      return _el$2;
    }
  });
}

exports.STAGING = STAGING;
exports.default = StagingView;
