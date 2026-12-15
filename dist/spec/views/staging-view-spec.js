'use strict';

var index = require('../../index.js');
var path = require('path');
var lib_helpers = require('../../helpers.js');
var solid = require('../../solid.js');
var lib_items_changedFileItem = require('../../lib/items/changed-file-item.js');
var lib_items_commitPreviewItem = require('../../lib/items/commit-preview-item.js');
var lib_models_conflicts_resolutionProgress = require('../../lib/models/conflicts/resolution-progress.js');
var lib_packageConfig = require('../../lib/package-config.js');
var lib_views_stagingView = require('../../lib/views/staging-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('os');
require('events');
require('../../lib/models/author.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../../web.js');
require('@electron/remote');
require('../../index2.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/models/composite-list-selection.js');
require('../../lib/models/list-selection.js');
require('../../lib/focusable-group.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/items/git-tab-item-context.js');
require('../../console.js');
require('../../lib/views/file-patch-list-item-view.js');
require('../../lib/views/merge-conflict-list-item-view.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../utils.js');
require('../../index5.js');
require('../../index3.js');

const WORKDIR = '/not/real/';
function filePatch(filePath, status = 'modified') {
  return {
    filePath,
    status
  };
}
function conflict(filePath, ours = 'deleted', theirs = 'modified') {
  return {
    filePath,
    status: {
      file: 'modified',
      ours,
      theirs
    }
  };
}
/** A pane whose pending item is a diff of `filePath` in `WORKDIR`. */
function paneWithPendingDiff(filePath, stagingStatus = 'unstaged') {
  let item = new lib_items_changedFileItem(lib_items_changedFileItem.buildURI(filePath, WORKDIR, stagingStatus));
  return {
    getPendingItem: () => item
  };
}
/**
 * Renders a `StagingView` with no-op callbacks, overridable by `overrides`.
 * Props in `signals` are reactive: change them with the returned `set`.
 */
function renderStagingView(overrides = {}) {
  let [unstagedChanges, setUnstagedChanges] = solid.createSignal(overrides.unstagedChanges ?? []);
  let [stagedChanges, setStagedChanges] = solid.createSignal(overrides.stagedChanges ?? []);
  let noop = () => {};
  let props = {
    workingDirectoryPath: WORKDIR,
    hasUndoHistory: false,
    openFiles: async () => [],
    attemptFileStageOperation: async () => {},
    discardWorkDirChangesForPaths: noop,
    undoLastDiscard: noop,
    attemptStageAllOperation: noop,
    resolveAsOurs: noop,
    resolveAsTheirs: noop,
    ...overrides,
    get unstagedChanges() {
      return unstagedChanges();
    },
    get stagedChanges() {
      return stagedChanges();
    }
  };
  let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_stagingView.default, props));
  let root = result.container.querySelector('.github-StagingView');
  // The view only reacts to selection changes while it has focus. A real
  // mousedown would focus it; the synthetic ones here don't.
  root.focus();
  let itemsIn = listClass => Array.from(root.querySelectorAll(`${listClass} .github-FilePatchListView-item`));
  return {
    ...result,
    root,
    setUnstagedChanges,
    setStagedChanges,
    itemsIn,
    /**
     * File paths of the selected items, in DOM order. (A merge conflict row
     * puts `is-selected` on a wrapper around its `-item` element.)
     */
    selectedPaths: () => Array.from(root.querySelectorAll('.github-StagingView-list .is-selected .github-FilePatchListView-path, ' + '.github-StagingView-list .is-selected.github-FilePatchListView-item > .github-FilePatchListView-path')).map(el => el.textContent.trim()),
    dispatch: command => atom.commands.dispatch(root, command),
    mousedown: (element, init = {}) => element.dispatchEvent(new MouseEvent('mousedown', {
      bubbles: true,
      button: 0,
      ...init
    })),
    mousemove: element => element.dispatchEvent(new MouseEvent('mousemove', {
      bubbles: true
    })),
    mouseup: () => window.dispatchEvent(new MouseEvent('mouseup'))
  };
}
describe('StagingView', () => {
  let open;
  let activateItem;
  beforeEach(() => {
    // Opening a ChangedFileItem URI needs the package's opener, which specs
    // don't register; return a real item for the URI instead.
    open = spyOn(atom.workspace, 'open').andCallFake(async uri => lib_items_changedFileItem.matches(uri) ? new lib_items_changedFileItem(uri) : {});
    activateItem = jasmine.createSpy('activateItem');
    spyOn(atom.workspace, 'paneForItem').andReturn({
      activateItem
    });
  });
  describe('staging and unstaging files', () => {
    let filePatches;
    beforeEach(() => {
      filePatches = [filePatch('a.txt'), filePatch('b.txt', 'deleted')];
    });
    it('renders unstaged files', () => {
      let {
        itemsIn
      } = renderStagingView({
        unstagedChanges: filePatches
      });
      spec_helpers.assert.deepEqual(itemsIn('.github-UnstagedChanges').map(el => el.textContent), ['a.txt', 'b.txt']);
    });
    it('renders staged files', () => {
      let {
        itemsIn
      } = renderStagingView({
        stagedChanges: filePatches
      });
      spec_helpers.assert.deepEqual(itemsIn('.github-StagedChanges').map(el => el.textContent), ['a.txt', 'b.txt']);
    });
    it('stages the selected unstaged files on core:confirm', async () => {
      let attemptFileStageOperation = jasmine.createSpy('attemptFileStageOperation').andCallFake(async () => {});
      let view = renderStagingView({
        unstagedChanges: filePatches,
        attemptFileStageOperation
      });
      view.mousedown(view.itemsIn('.github-StagingView-unstaged')[1]);
      view.mouseup();
      view.dispatch('core:confirm');
      await spec_helpers.waitForCondition(() => spec_helpers.calledWith(attemptFileStageOperation, ['b.txt'], 'unstaged'));
    });
    it('unstages the selected staged files on core:confirm', async () => {
      let attemptFileStageOperation = jasmine.createSpy('attemptFileStageOperation').andCallFake(async () => {});
      let view = renderStagingView({
        stagedChanges: filePatches,
        attemptFileStageOperation
      });
      view.mousedown(view.itemsIn('.github-StagingView-staged')[1]);
      view.mouseup();
      view.dispatch('core:confirm');
      await spec_helpers.waitForCondition(() => spec_helpers.calledWith(attemptFileStageOperation, ['b.txt'], 'staged'));
    });
  });
  describe('merge conflicts list', () => {
    let mergeConflicts;
    beforeEach(() => {
      mergeConflicts = [conflict('conflicted-path')];
    });
    let progressWith = counts => {
      let progress = new lib_models_conflicts_resolutionProgress();
      for (let [relPath, count] of Object.entries(counts)) {
        progress.reportMarkerCount(path.join(WORKDIR, relPath), count);
      }
      return progress;
    };
    let conflictsStageAllButton = root => root.querySelector('.github-MergeConflictPaths .github-StagingView-headerButton');
    it('is not visible when no conflicted paths are passed', () => {
      let {
        root
      } = renderStagingView();
      spec_helpers.assert.isNull(root.querySelector('.github-MergeConflictPaths'));
    });
    it('is visible when conflicted paths are passed', () => {
      let {
        root
      } = renderStagingView({
        mergeConflicts
      });
      spec_helpers.assert.isNotNull(root.querySelector('.github-MergeConflictPaths'));
    });
    it('shows "calculating" while calculating the number of conflicts', () => {
      let {
        root
      } = renderStagingView({
        mergeConflicts,
        resolutionProgress: new lib_models_conflicts_resolutionProgress()
      });
      let remaining = root.querySelectorAll('.github-RemainingConflicts');
      spec_helpers.assert.lengthOf(remaining, 1);
      spec_helpers.assert.strictEqual(remaining[0].textContent.trim(), 'calculating');
    });
    it('shows the number of remaining conflicts', () => {
      let {
        root
      } = renderStagingView({
        mergeConflicts,
        resolutionProgress: progressWith({
          'conflicted-path': 10
        })
      });
      spec_helpers.assert.strictEqual(root.querySelector('.github-RemainingConflicts').textContent.trim(), '10 conflicts remaining');
    });
    it('shows a checkmark when there are no remaining conflicts', () => {
      let {
        root
      } = renderStagingView({
        mergeConflicts,
        resolutionProgress: progressWith({
          'conflicted-path': 0
        })
      });
      spec_helpers.assert.lengthOf(root.querySelectorAll('.github-MergeConflictPaths .icon-check'), 1);
    });
    it('disables the "Stage All" button while there are unresolved conflicts', () => {
      let {
        root
      } = renderStagingView({
        mergeConflicts: [conflict('conflicted-path-0.txt'), conflict('conflicted-path-1.txt', 'modified')],
        resolutionProgress: progressWith({
          'conflicted-path-0.txt': 2,
          'conflicted-path-1.txt': 0
        })
      });
      let button = conflictsStageAllButton(root);
      spec_helpers.assert.strictEqual(button.textContent.trim(), 'Stage All');
      spec_helpers.assert.isTrue(button.disabled);
    });
    it('enables the "Stage All" button when all conflicts are resolved', () => {
      let {
        root
      } = renderStagingView({
        mergeConflicts,
        resolutionProgress: progressWith({
          'conflicted-path': 0
        })
      });
      let button = conflictsStageAllButton(root);
      spec_helpers.assert.strictEqual(button.textContent.trim(), 'Stage All');
      spec_helpers.assert.isFalse(button.disabled);
    });
  });
  describe('opening a diff', () => {
    let uri = (filePath, stagingStatus) => lib_items_changedFileItem.buildURI(filePath, WORKDIR, stagingStatus);
    it('activates and focuses the item on core:move-left', async () => {
      let focus = spyOn(lib_items_changedFileItem.prototype, 'focus');
      let view = renderStagingView({
        stagedChanges: [filePatch('file.txt')]
      });
      view.mousedown(view.itemsIn('.github-StagingView-staged')[0]);
      open.reset();
      focus.reset();
      view.dispatch('core:move-left');
      await spec_helpers.waitForCondition(() => open.callCount === 1);
      spec_helpers.assert.deepEqual(open.argsForCall[0], [uri('file.txt', 'staged'), {
        pending: true,
        activatePane: true,
        activateItem: true,
        pane: undefined
      }]);
      await spec_helpers.waitForCondition(() => focus.wasCalled, 'the diff to be focused');
    });
    it('reveals the item without activating it when a file is clicked', async () => {
      let view = renderStagingView({
        stagedChanges: [filePatch('file.txt')]
      });
      open.reset();
      view.mousedown(view.itemsIn('.github-StagingView-staged')[0]);
      view.mouseup();
      await spec_helpers.waitForCondition(() => activateItem.callCount === 1);
      spec_helpers.assert.deepEqual(open.argsForCall[0], [uri('file.txt', 'staged'), {
        pending: true,
        activatePane: false,
        activateItem: false,
        pane: undefined
      }]);
      spec_helpers.assert.isTrue(activateItem.argsForCall[0][0] instanceof lib_items_changedFileItem);
    });
  });
  describe('opening a merge conflict file', () => {
    let workdir;
    beforeEach(async () => {
      workdir = lib_helpers.temp.mkdirSync('staging-view-');
      await index.fs.writeFile(path.join(workdir, 'conflict.txt'), 'x\n');
    });
    let renderWithConflict = () => renderStagingView({
      workingDirectoryPath: workdir,
      mergeConflicts: [conflict('conflict.txt')]
    });
    it('opens it without activation on show-diff-view, and with it on core:move-left', async () => {
      let view = renderWithConflict();
      view.mousedown(view.root.querySelector('.github-StagingView-merge .github-FilePatchListView-item'));
      open.reset();
      view.dispatch(lib_packageConfig.commandName('show-diff-view'));
      await spec_helpers.waitForCondition(() => open.callCount === 1);
      spec_helpers.assert.deepEqual(open.argsForCall[0], [path.join(workdir, 'conflict.txt'), {
        pending: true,
        activatePane: false,
        activateItem: false
      }]);
      open.reset();
      view.dispatch('core:move-left');
      await spec_helpers.waitForCondition(() => open.callCount === 1);
      spec_helpers.assert.deepEqual(open.argsForCall[0], [path.join(workdir, 'conflict.txt'), {
        pending: true,
        activatePane: true,
        activateItem: true
      }]);
    });
    it('shows an info notification and does not open a file that no longer exists', async () => {
      await index.fs.remove(path.join(workdir, 'conflict.txt'));
      let addInfo = spyOn(atom.notifications, 'addInfo').andCallThrough();
      let view = renderWithConflict();
      view.mousedown(view.root.querySelector('.github-StagingView-merge .github-FilePatchListView-item'));
      open.reset();
      view.dispatch('core:move-left');
      await spec_helpers.waitForCondition(() => addInfo.wasCalled);
      spec_helpers.assert.deepEqual(addInfo.argsForCall[0], ['File has been deleted.']);
      spec_helpers.assert.equal(open.callCount, 0);
    });
  });
  describe('when the selection changes due to keyboard navigation', () => {
    let filePatches;
    beforeEach(() => {
      filePatches = [filePatch('a.txt'), filePatch('b.txt', 'deleted')];
    });
    // Diffs opened for `filePath`, ignoring `workspace.open` calls for others.
    let diffsOpenedFor = filePath => open.argsForCall.filter(([uri]) => String(uri).includes(`file-patch/${encodeURIComponent(filePath)}?`)).length;
    describe('when keyboardNavigationDelay is 0', () => {
      beforeEach(() => {
        atom.config.set(lib_packageConfig.configKey('keyboardNavigationDelay'), 0);
      });
      it('updates each stale pending diff to the new selection, immediately', async () => {
        let view = renderStagingView({
          unstagedChanges: filePatches
        });
        open.reset();
        // Nothing pending anywhere: moving opens nothing.
        view.dispatch('core:move-down');
        await new Promise(resolve => setTimeout(resolve, 20));
        spec_helpers.assert.equal(open.callCount, 0);
        // Two panes whose pending diffs are for files no longer listed.
        spyOn(atom.workspace, 'getPanes').andReturn([paneWithPendingDiff('gone-1.txt'), paneWithPendingDiff('gone-2.txt')]);
        view.dispatch('core:move-up');
        await spec_helpers.waitForCondition(() => diffsOpenedFor('a.txt') === 2);
        open.reset();
        view.dispatch('core:move-down');
        await spec_helpers.waitForCondition(() => diffsOpenedFor('b.txt') === 2);
      });
      it('does not open merge conflict files', async () => {
        let view = renderStagingView({
          mergeConflicts: [conflict('conflicted-path-1'), conflict('conflicted-path-2')]
        });
        open.reset();
        view.dispatch('core:move-down');
        spec_helpers.assert.deepEqual(view.selectedPaths(), ['conflicted-path-2']);
        await new Promise(resolve => setTimeout(resolve, 20));
        spec_helpers.assert.equal(open.callCount, 0);
      });
    });
    describe('when keyboardNavigationDelay is greater than 0', () => {
      beforeEach(() => {
        atom.config.set(lib_packageConfig.configKey('keyboardNavigationDelay'), 50);
      });
      it('updates each stale pending diff once the delay has passed', async () => {
        let view = renderStagingView({
          unstagedChanges: filePatches
        });
        spyOn(atom.workspace, 'getPanes').andReturn([paneWithPendingDiff('gone-1.txt'), paneWithPendingDiff('gone-2.txt'), paneWithPendingDiff('gone-3.txt')]);
        view.dispatch('core:move-down');
        await spec_helpers.waitForCondition(() => diffsOpenedFor('b.txt') === 3);
        open.reset();
        view.dispatch('core:move-up');
        // Debounced: nothing yet.
        spec_helpers.assert.equal(open.callCount, 0);
        await spec_helpers.waitForCondition(() => diffsOpenedFor('a.txt') === 3);
      });
    });
    it('autoscrolls to the selected item if it is out of view', async () => {
      let view = renderStagingView({
        unstagedChanges: ['a', 'b', 'c', 'd', 'e', 'f'].map(n => filePatch(`${n}.txt`))
      });
      // The package's style sheet isn't loaded in specs; give the list just
      // enough style to scroll.
      let list = view.root.querySelector('.github-StagingView-unstaged');
      list.style.flex = 'inherit';
      list.style.overflow = 'scroll';
      list.style.height = '50px';
      spec_helpers.assert.equal(list.scrollTop, 0);
      for (let i = 0; i < 4; i++) view.dispatch('core:move-down');
      await spec_helpers.waitForCondition(() => list.scrollTop > 0, 'the list to scroll');
    });
  });
  describe('when the selection changes due to a repo update', () => {
    beforeEach(() => {
      atom.config.set(lib_packageConfig.configKey('keyboardNavigationDelay'), 0);
    });
    // Such as files being staged, unstaged, discarded, or stashed.
    it('updates a stale pending diff to the new selection', async () => {
      let filePatches = [filePatch('a.txt'), filePatch('b.txt', 'deleted')];
      let view = renderStagingView({
        unstagedChanges: filePatches
      });
      spec_helpers.assert.deepEqual(view.selectedPaths(), ['a.txt']);
      spyOn(atom.workspace, 'getPanes').andReturn([paneWithPendingDiff('a.txt')]);
      open.reset();
      // As though a.txt was staged or discarded.
      view.setUnstagedChanges(filePatches.slice(1));
      spec_helpers.assert.deepEqual(view.selectedPaths(), ['b.txt']);
      await spec_helpers.waitForCondition(() => open.argsForCall.some(([uri]) => String(uri).includes('file-patch/b.txt?')));
    });
    it('leaves pending diffs alone while focus is elsewhere', async () => {
      let filePatches = [filePatch('a.txt'), filePatch('b.txt', 'deleted')];
      let view = renderStagingView({
        unstagedChanges: filePatches
      });
      spyOn(atom.workspace, 'getPanes').andReturn([paneWithPendingDiff('a.txt')]);
      view.root.blur();
      open.reset();
      view.setUnstagedChanges(filePatches.slice(1));
      spec_helpers.assert.deepEqual(view.selectedPaths(), ['b.txt']);
      await new Promise(resolve => setTimeout(resolve, 20));
      spec_helpers.assert.equal(open.callCount, 0);
    });
    it('does not open a diff while a new set of file patches is being fetched', async () => {
      let view = renderStagingView({
        unstagedChanges: [filePatch('a.txt')]
      });
      spyOn(atom.workspace, 'getPanes').andReturn([paneWithPendingDiff('gone.txt')]);
      open.reset();
      // When the repo changes, the lists are cleared while the new repo's
      // data is fetched...
      view.setUnstagedChanges([]);
      // ...then the new repo's data arrives.
      view.setUnstagedChanges([filePatch('b.txt', 'deleted')]);
      await new Promise(resolve => setTimeout(resolve, 20));
      spec_helpers.assert.equal(open.callCount, 0);
      view.setUnstagedChanges([filePatch('c.txt', 'added')]);
      await spec_helpers.waitForCondition(() => open.callCount > 0);
    });
  });
  it('selects the active diff when it is in the list', async () => {
    let onDidChange = spyOn(atom.workspace, 'onDidChangeActivePaneItem').andCallThrough();
    let view = renderStagingView({
      unstagedChanges: [filePatch('a.txt'), filePatch('b.txt', 'deleted')]
    });
    spec_helpers.assert.deepEqual(view.selectedPaths(), ['a.txt']);
    let item = new lib_items_changedFileItem(lib_items_changedFileItem.buildURI('b.txt', WORKDIR, 'unstaged'));
    spyOn(atom.workspace, 'getActivePaneItem').andReturn(item);
    for (let [callback] of onDidChange.argsForCall) callback(item);
    await spec_helpers.waitForCondition(() => view.selectedPaths()[0] === 'b.txt');
    spec_helpers.assert.deepEqual(view.selectedPaths(), ['b.txt']);
  });
  describe('selecting with the mouse', () => {
    let unstagedChanges;
    beforeEach(() => {
      unstagedChanges = [filePatch('a.txt'), filePatch('b.txt'), filePatch('c.txt')];
    });
    // https://github.com/atom/github/issues/352
    it('selects the items a drag passes over, without opening a diff', async () => {
      let view = renderStagingView({
        unstagedChanges
      });
      let items = view.itemsIn('.github-StagingView-unstaged');
      open.reset();
      view.mousedown(items[0]);
      view.mousemove(items[0]);
      view.mousemove(items[1]);
      view.mouseup();
      spec_helpers.assert.deepEqual(view.selectedPaths(), ['a.txt', 'b.txt']);
      await new Promise(resolve => setTimeout(resolve, 20));
      spec_helpers.assert.equal(open.callCount, 0);
    });
    // https://github.com/atom/github/issues/468
    it('updates the selection on mousedown', () => {
      let view = renderStagingView({
        unstagedChanges
      });
      let items = view.itemsIn('.github-StagingView-unstaged');
      view.mousedown(items[0]);
      view.mouseup();
      spec_helpers.assert.deepEqual(view.selectedPaths(), ['a.txt']);
      view.mousedown(items[2]);
      spec_helpers.assert.deepEqual(view.selectedPaths(), ['c.txt']);
    });
    // https://github.com/atom/github/issues/514
    if (process.platform !== 'win32') {
      it('ignores a ctrl-click, which opens the context menu', async () => {
        let view = renderStagingView({
          unstagedChanges
        });
        let items = view.itemsIn('.github-StagingView-unstaged');
        open.reset();
        view.mousedown(items[2], {
          ctrlKey: true
        });
        spec_helpers.assert.deepEqual(view.selectedPaths(), ['a.txt']);
        // No drag is in progress, so mouseup opens nothing.
        view.mouseup();
        await new Promise(resolve => setTimeout(resolve, 20));
        spec_helpers.assert.equal(open.callCount, 0);
      });
    }
  });
  describe('when advancing and retreating activation', () => {
    let view;
    beforeEach(() => {
      view = renderStagingView({
        unstagedChanges: [1, 2, 3].map(n => filePatch(`unstaged-${n}.txt`)),
        mergeConflicts: [conflict('conflict-1.txt'), conflict('conflict-2.txt', 'added')],
        stagedChanges: [1, 2].map(n => filePatch(`staged-${n}.txt`, 'added'))
      });
    });
    let next = () => view.dispatch(lib_packageConfig.commandName('activate-next-list'));
    let previous = () => view.dispatch(lib_packageConfig.commandName('activate-previous-list'));
    it("selects the next list, retaining that list's selection", () => {
      next();
      spec_helpers.assert.deepEqual(view.selectedPaths(), ['conflict-1.txt']);
      next();
      spec_helpers.assert.deepEqual(view.selectedPaths(), ['staged-1.txt']);
      next();
      spec_helpers.assert.deepEqual(view.selectedPaths(), ['staged-1.txt']);
    });
    it("selects the previous list, retaining that list's selection", () => {
      view.mousedown(view.itemsIn('.github-StagingView-staged')[1]);
      view.mouseup();
      spec_helpers.assert.deepEqual(view.selectedPaths(), ['staged-2.txt']);
      previous();
      spec_helpers.assert.deepEqual(view.selectedPaths(), ['conflict-1.txt']);
      previous();
      spec_helpers.assert.deepEqual(view.selectedPaths(), ['unstaged-1.txt']);
      previous();
      spec_helpers.assert.deepEqual(view.selectedPaths(), ['unstaged-1.txt']);
    });
  });
  describe('when navigating with core:move-left', () => {
    let view;
    let workdir;
    beforeEach(async () => {
      workdir = lib_helpers.temp.mkdirSync('staging-view-');
      for (let n of [1, 2]) {
        await index.fs.writeFile(path.join(workdir, `conflict-${n}.txt`), 'x\n');
      }
      view = renderStagingView({
        workingDirectoryPath: workdir,
        unstagedChanges: [filePatch('unstaged-1.txt'), filePatch('unstaged-2.txt')],
        mergeConflicts: [conflict('conflict-1.txt', 'modified'), conflict('conflict-2.txt', 'modified')]
      });
      open.reset();
    });
    let openedPaths = () => open.argsForCall.map(([uri]) => String(uri));
    it('opens a diff only when a single file is selected', async () => {
      view.dispatch('core:move-to-top');
      view.dispatch('core:move-left');
      await spec_helpers.waitForCondition(() => open.callCount === 1);
      spec_helpers.assert.match(openedPaths()[0], /file-patch\/unstaged-1\.txt\?/);
      open.reset();
      view.dispatch('core:select-all');
      spec_helpers.assert.deepEqual(view.selectedPaths(), ['unstaged-1.txt', 'unstaged-2.txt']);
      view.dispatch('core:move-left');
      await new Promise(resolve => setTimeout(resolve, 20));
      spec_helpers.assert.equal(open.callCount, 0);
    });
    it('opens a merge conflict file only when a single conflict is selected', async () => {
      view.dispatch(lib_packageConfig.commandName('activate-next-list'));
      view.dispatch('core:move-to-top');
      view.dispatch('core:move-left');
      await spec_helpers.waitForCondition(() => open.callCount === 1);
      spec_helpers.assert.strictEqual(openedPaths()[0], path.join(workdir, 'conflict-1.txt'));
      open.reset();
      view.dispatch('core:select-all');
      spec_helpers.assert.deepEqual(view.selectedPaths(), ['conflict-1.txt', 'conflict-2.txt']);
      view.dispatch('core:move-left');
      await new Promise(resolve => setTimeout(resolve, 20));
      spec_helpers.assert.equal(open.callCount, 0);
    });
  });
  it('ignores CommitPreviewItems when looking for stale pending diffs', async () => {
    atom.config.set(lib_packageConfig.configKey('keyboardNavigationDelay'), 0);
    let preview = Object.create(lib_items_commitPreviewItem.prototype);
    spyOn(atom.workspace, 'getPanes').andReturn([{
      getPendingItem: () => preview
    }]);
    let view = renderStagingView({
      unstagedChanges: [filePatch('a.txt'), filePatch('b.txt')]
    });
    open.reset();
    view.dispatch('core:move-down');
    await new Promise(resolve => setTimeout(resolve, 20));
    spec_helpers.assert.equal(open.callCount, 0);
  });
});
