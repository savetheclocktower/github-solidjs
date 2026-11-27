import { Pane } from 'atom';
import fs from 'fs-extra';
import path from 'path';
import temp from 'temp';
import { createSignal } from 'solid-js';

import ChangedFileItem from '../../lib/items/changed-file-item';
import CommitPreviewItem from '../../lib/items/commit-preview-item';
import ResolutionProgress from '../../lib/models/conflicts/resolution-progress';
import { SimpleFilePatch } from '../../lib/models/repository';
import { SimpleMergeConflictItem } from '../../lib/models/repository-states/state';
import { commandName, configKey } from '../../lib/package-config';
import StagingView from '../../lib/views/staging-view';
import { assert, calledWith, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type StagingViewProps = Parameters<typeof StagingView>[0];

const WORKDIR = '/not/real/';

function filePatch(filePath: string, status = 'modified'): SimpleFilePatch {
  return { filePath, status } as SimpleFilePatch;
}

function conflict(
  filePath: string,
  ours = 'deleted',
  theirs = 'modified'
): SimpleMergeConflictItem {
  return {
    filePath,
    status: { file: 'modified', ours, theirs }
  } as SimpleMergeConflictItem;
}

/** A pane whose pending item is a diff of `filePath` in `WORKDIR`. */
function paneWithPendingDiff(filePath: string, stagingStatus = 'unstaged') {
  let item = new ChangedFileItem(
    ChangedFileItem.buildURI(filePath, WORKDIR, stagingStatus)
  );
  return { getPendingItem: () => item } as unknown as Pane;
}

/**
 * Renders a `StagingView` with no-op callbacks, overridable by `overrides`.
 * Props in `signals` are reactive: change them with the returned `set`.
 */
function renderStagingView(overrides: Partial<StagingViewProps> = {}) {
  let [unstagedChanges, setUnstagedChanges] = createSignal(
    overrides.unstagedChanges ?? []
  );
  let [stagedChanges, setStagedChanges] = createSignal(
    overrides.stagedChanges ?? []
  );
  let noop = () => {};
  let props: StagingViewProps = {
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
  let result = renderWithPulsar(() => <StagingView {...props} />);
  let root = result.container.querySelector<HTMLElement>('.github-StagingView')!;
  // The view only reacts to selection changes while it has focus. A real
  // mousedown would focus it; the synthetic ones here don't.
  root.focus();

  let itemsIn = (listClass: string) =>
    Array.from(
      root.querySelectorAll<HTMLElement>(
        `${listClass} .github-FilePatchListView-item`
      )
    );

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
    selectedPaths: () =>
      Array.from(
        root.querySelectorAll(
          '.github-StagingView-list .is-selected .github-FilePatchListView-path, ' +
            '.github-StagingView-list .is-selected.github-FilePatchListView-item > .github-FilePatchListView-path'
        )
      ).map((el) => el.textContent!.trim()),
    dispatch: (command: string) => atom.commands.dispatch(root, command),
    mousedown: (element: HTMLElement, init: MouseEventInit = {}) =>
      element.dispatchEvent(
        new MouseEvent('mousedown', { bubbles: true, button: 0, ...init })
      ),
    mousemove: (element: HTMLElement) =>
      element.dispatchEvent(new MouseEvent('mousemove', { bubbles: true })),
    mouseup: () => window.dispatchEvent(new MouseEvent('mouseup'))
  };
}

describe('StagingView', () => {
  let open: jasmine.Spy;
  let activateItem: jasmine.Spy;

  beforeEach(() => {
    // Opening a ChangedFileItem URI needs the package's opener, which specs
    // don't register; return a real item for the URI instead.
    open = spyOn(atom.workspace, 'open').andCallFake(
      async (uri: string) =>
        ChangedFileItem.matches(uri) ? new ChangedFileItem(uri) : {}
    );
    activateItem = jasmine.createSpy('activateItem');
    spyOn(atom.workspace, 'paneForItem').andReturn({ activateItem });
  });

  describe('staging and unstaging files', () => {
    let filePatches: SimpleFilePatch[];

    beforeEach(() => {
      filePatches = [filePatch('a.txt'), filePatch('b.txt', 'deleted')];
    });

    it('renders unstaged files', () => {
      let { itemsIn } = renderStagingView({ unstagedChanges: filePatches });
      assert.deepEqual(
        itemsIn('.github-UnstagedChanges').map((el) => el.textContent),
        ['a.txt', 'b.txt']
      );
    });

    it('renders staged files', () => {
      let { itemsIn } = renderStagingView({ stagedChanges: filePatches });
      assert.deepEqual(
        itemsIn('.github-StagedChanges').map((el) => el.textContent),
        ['a.txt', 'b.txt']
      );
    });

    it('stages the selected unstaged files on core:confirm', async () => {
      let attemptFileStageOperation = jasmine
        .createSpy('attemptFileStageOperation')
        .andCallFake(async () => {});
      let view = renderStagingView({
        unstagedChanges: filePatches,
        attemptFileStageOperation
      });

      view.mousedown(view.itemsIn('.github-StagingView-unstaged')[1]);
      view.mouseup();
      view.dispatch('core:confirm');

      await waitForCondition(() =>
        calledWith(attemptFileStageOperation, ['b.txt'], 'unstaged')
      );
    });

    it('unstages the selected staged files on core:confirm', async () => {
      let attemptFileStageOperation = jasmine
        .createSpy('attemptFileStageOperation')
        .andCallFake(async () => {});
      let view = renderStagingView({
        stagedChanges: filePatches,
        attemptFileStageOperation
      });

      view.mousedown(view.itemsIn('.github-StagingView-staged')[1]);
      view.mouseup();
      view.dispatch('core:confirm');

      await waitForCondition(() =>
        calledWith(attemptFileStageOperation, ['b.txt'], 'staged')
      );
    });
  });

  describe('merge conflicts list', () => {
    let mergeConflicts: SimpleMergeConflictItem[];

    beforeEach(() => {
      mergeConflicts = [conflict('conflicted-path')];
    });

    let progressWith = (counts: Record<string, number>) => {
      let progress = new ResolutionProgress();
      for (let [relPath, count] of Object.entries(counts)) {
        progress.reportMarkerCount(path.join(WORKDIR, relPath), count);
      }
      return progress;
    };

    let conflictsStageAllButton = (root: HTMLElement) =>
      root.querySelector<HTMLButtonElement>(
        '.github-MergeConflictPaths .github-StagingView-headerButton'
      )!;

    it('is not visible when no conflicted paths are passed', () => {
      let { root } = renderStagingView();
      assert.isNull(root.querySelector('.github-MergeConflictPaths'));
    });

    it('is visible when conflicted paths are passed', () => {
      let { root } = renderStagingView({ mergeConflicts });
      assert.isNotNull(root.querySelector('.github-MergeConflictPaths'));
    });

    it('shows "calculating" while calculating the number of conflicts', () => {
      let { root } = renderStagingView({
        mergeConflicts,
        resolutionProgress: new ResolutionProgress()
      });
      let remaining = root.querySelectorAll('.github-RemainingConflicts');
      assert.lengthOf(remaining, 1);
      assert.strictEqual(remaining[0].textContent!.trim(), 'calculating');
    });

    it('shows the number of remaining conflicts', () => {
      let { root } = renderStagingView({
        mergeConflicts,
        resolutionProgress: progressWith({ 'conflicted-path': 10 })
      });
      assert.strictEqual(
        root.querySelector('.github-RemainingConflicts')!.textContent!.trim(),
        '10 conflicts remaining'
      );
    });

    it('shows a checkmark when there are no remaining conflicts', () => {
      let { root } = renderStagingView({
        mergeConflicts,
        resolutionProgress: progressWith({ 'conflicted-path': 0 })
      });
      assert.lengthOf(
        root.querySelectorAll('.github-MergeConflictPaths .icon-check'),
        1
      );
    });

    it('disables the "Stage All" button while there are unresolved conflicts', () => {
      let { root } = renderStagingView({
        mergeConflicts: [
          conflict('conflicted-path-0.txt'),
          conflict('conflicted-path-1.txt', 'modified')
        ],
        resolutionProgress: progressWith({
          'conflicted-path-0.txt': 2,
          'conflicted-path-1.txt': 0
        })
      });
      let button = conflictsStageAllButton(root);
      assert.strictEqual(button.textContent!.trim(), 'Stage All');
      assert.isTrue(button.disabled);
    });

    it('enables the "Stage All" button when all conflicts are resolved', () => {
      let { root } = renderStagingView({
        mergeConflicts,
        resolutionProgress: progressWith({ 'conflicted-path': 0 })
      });
      let button = conflictsStageAllButton(root);
      assert.strictEqual(button.textContent!.trim(), 'Stage All');
      assert.isFalse(button.disabled);
    });
  });

  describe('opening a diff', () => {
    let uri = (filePath: string, stagingStatus: string) =>
      ChangedFileItem.buildURI(filePath, WORKDIR, stagingStatus);

    it('activates and focuses the item on core:move-left', async () => {
      let focus = spyOn(ChangedFileItem.prototype, 'focus');
      let view = renderStagingView({ stagedChanges: [filePatch('file.txt')] });
      view.mousedown(view.itemsIn('.github-StagingView-staged')[0]);
      open.reset();
      focus.reset();

      view.dispatch('core:move-left');

      await waitForCondition(() => open.callCount === 1);
      assert.deepEqual(open.argsForCall[0], [
        uri('file.txt', 'staged'),
        {
          pending: true,
          activatePane: true,
          activateItem: true,
          pane: undefined
        }
      ]);
      await waitForCondition(() => focus.wasCalled, 'the diff to be focused');
    });

    it('reveals the item without activating it when a file is clicked', async () => {
      let view = renderStagingView({ stagedChanges: [filePatch('file.txt')] });
      open.reset();

      view.mousedown(view.itemsIn('.github-StagingView-staged')[0]);
      view.mouseup();

      await waitForCondition(() => activateItem.callCount === 1);
      assert.deepEqual(open.argsForCall[0], [
        uri('file.txt', 'staged'),
        {
          pending: true,
          activatePane: false,
          activateItem: false,
          pane: undefined
        }
      ]);
      assert.isTrue(activateItem.argsForCall[0][0] instanceof ChangedFileItem);
    });
  });

  describe('opening a merge conflict file', () => {
    let workdir: string;

    beforeEach(async () => {
      workdir = temp.mkdirSync('staging-view-');
      await fs.writeFile(path.join(workdir, 'conflict.txt'), 'x\n');
    });

    let renderWithConflict = () =>
      renderStagingView({
        workingDirectoryPath: workdir,
        mergeConflicts: [conflict('conflict.txt')]
      });

    it('opens it without activation on show-diff-view, and with it on core:move-left', async () => {
      let view = renderWithConflict();
      view.mousedown(view.root.querySelector('.github-StagingView-merge .github-FilePatchListView-item')!);
      open.reset();

      view.dispatch(commandName('show-diff-view'));
      await waitForCondition(() => open.callCount === 1);
      assert.deepEqual(open.argsForCall[0], [
        path.join(workdir, 'conflict.txt'),
        { pending: true, activatePane: false, activateItem: false }
      ]);

      open.reset();
      view.dispatch('core:move-left');
      await waitForCondition(() => open.callCount === 1);
      assert.deepEqual(open.argsForCall[0], [
        path.join(workdir, 'conflict.txt'),
        { pending: true, activatePane: true, activateItem: true }
      ]);
    });

    it('shows an info notification and does not open a file that no longer exists', async () => {
      await fs.remove(path.join(workdir, 'conflict.txt'));
      let addInfo = spyOn(atom.notifications, 'addInfo').andCallThrough();
      let view = renderWithConflict();
      view.mousedown(view.root.querySelector('.github-StagingView-merge .github-FilePatchListView-item')!);
      open.reset();

      view.dispatch('core:move-left');

      await waitForCondition(() => addInfo.wasCalled);
      assert.deepEqual(addInfo.argsForCall[0], ['File has been deleted.']);
      assert.equal(open.callCount, 0);
    });
  });

  describe('when the selection changes due to keyboard navigation', () => {
    let filePatches: SimpleFilePatch[];

    beforeEach(() => {
      filePatches = [filePatch('a.txt'), filePatch('b.txt', 'deleted')];
    });

    // Diffs opened for `filePath`, ignoring `workspace.open` calls for others.
    let diffsOpenedFor = (filePath: string) =>
      open.argsForCall.filter(([uri]) =>
        String(uri).includes(`file-patch/${encodeURIComponent(filePath)}?`)
      ).length;

    describe('when keyboardNavigationDelay is 0', () => {
      beforeEach(() => {
        atom.config.set(configKey('keyboardNavigationDelay'), 0);
      });

      it('updates each stale pending diff to the new selection, immediately', async () => {
        let view = renderStagingView({ unstagedChanges: filePatches });
        open.reset();

        // Nothing pending anywhere: moving opens nothing.
        view.dispatch('core:move-down');
        await new Promise((resolve) => setTimeout(resolve, 20));
        assert.equal(open.callCount, 0);

        // Two panes whose pending diffs are for files no longer listed.
        spyOn(atom.workspace, 'getPanes').andReturn([
          paneWithPendingDiff('gone-1.txt'),
          paneWithPendingDiff('gone-2.txt')
        ]);

        view.dispatch('core:move-up');
        await waitForCondition(() => diffsOpenedFor('a.txt') === 2);

        open.reset();
        view.dispatch('core:move-down');
        await waitForCondition(() => diffsOpenedFor('b.txt') === 2);
      });

      it('does not open merge conflict files', async () => {
        let view = renderStagingView({
          mergeConflicts: [conflict('conflicted-path-1'), conflict('conflicted-path-2')]
        });
        open.reset();

        view.dispatch('core:move-down');

        assert.deepEqual(view.selectedPaths(), ['conflicted-path-2']);
        await new Promise((resolve) => setTimeout(resolve, 20));
        assert.equal(open.callCount, 0);
      });
    });

    describe('when keyboardNavigationDelay is greater than 0', () => {
      beforeEach(() => {
        atom.config.set(configKey('keyboardNavigationDelay'), 50);
      });

      it('updates each stale pending diff once the delay has passed', async () => {
        let view = renderStagingView({ unstagedChanges: filePatches });
        spyOn(atom.workspace, 'getPanes').andReturn([
          paneWithPendingDiff('gone-1.txt'),
          paneWithPendingDiff('gone-2.txt'),
          paneWithPendingDiff('gone-3.txt')
        ]);
        view.dispatch('core:move-down');
        await waitForCondition(() => diffsOpenedFor('b.txt') === 3);
        open.reset();

        view.dispatch('core:move-up');
        // Debounced: nothing yet.
        assert.equal(open.callCount, 0);
        await waitForCondition(() => diffsOpenedFor('a.txt') === 3);
      });
    });

    it('autoscrolls to the selected item if it is out of view', async () => {
      let view = renderStagingView({
        unstagedChanges: ['a', 'b', 'c', 'd', 'e', 'f'].map((n) =>
          filePatch(`${n}.txt`)
        )
      });
      // The package's style sheet isn't loaded in specs; give the list just
      // enough style to scroll.
      let list = view.root.querySelector<HTMLElement>('.github-StagingView-unstaged')!;
      list.style.flex = 'inherit';
      list.style.overflow = 'scroll';
      list.style.height = '50px';
      assert.equal(list.scrollTop, 0);

      for (let i = 0; i < 4; i++) view.dispatch('core:move-down');

      await waitForCondition(() => list.scrollTop > 0, 'the list to scroll');
    });
  });

  describe('when the selection changes due to a repo update', () => {
    beforeEach(() => {
      atom.config.set(configKey('keyboardNavigationDelay'), 0);
    });

    // Such as files being staged, unstaged, discarded, or stashed.
    it('updates a stale pending diff to the new selection', async () => {
      let filePatches = [filePatch('a.txt'), filePatch('b.txt', 'deleted')];
      let view = renderStagingView({ unstagedChanges: filePatches });
      assert.deepEqual(view.selectedPaths(), ['a.txt']);
      spyOn(atom.workspace, 'getPanes').andReturn([paneWithPendingDiff('a.txt')]);
      open.reset();

      // As though a.txt was staged or discarded.
      view.setUnstagedChanges(filePatches.slice(1));

      assert.deepEqual(view.selectedPaths(), ['b.txt']);
      await waitForCondition(() =>
        open.argsForCall.some(([uri]) => String(uri).includes('file-patch/b.txt?'))
      );
    });

    it('leaves pending diffs alone while focus is elsewhere', async () => {
      let filePatches = [filePatch('a.txt'), filePatch('b.txt', 'deleted')];
      let view = renderStagingView({ unstagedChanges: filePatches });
      spyOn(atom.workspace, 'getPanes').andReturn([paneWithPendingDiff('a.txt')]);
      view.root.blur();
      open.reset();

      view.setUnstagedChanges(filePatches.slice(1));

      assert.deepEqual(view.selectedPaths(), ['b.txt']);
      await new Promise((resolve) => setTimeout(resolve, 20));
      assert.equal(open.callCount, 0);
    });

    it('does not open a diff while a new set of file patches is being fetched', async () => {
      let view = renderStagingView({ unstagedChanges: [filePatch('a.txt')] });
      spyOn(atom.workspace, 'getPanes').andReturn([paneWithPendingDiff('gone.txt')]);
      open.reset();

      // When the repo changes, the lists are cleared while the new repo's
      // data is fetched...
      view.setUnstagedChanges([]);
      // ...then the new repo's data arrives.
      view.setUnstagedChanges([filePatch('b.txt', 'deleted')]);
      await new Promise((resolve) => setTimeout(resolve, 20));
      assert.equal(open.callCount, 0);

      view.setUnstagedChanges([filePatch('c.txt', 'added')]);
      await waitForCondition(() => open.callCount > 0);
    });
  });

  it('selects the active diff when it is in the list', async () => {
    let onDidChange = spyOn(
      atom.workspace,
      'onDidChangeActivePaneItem'
    ).andCallThrough();
    let view = renderStagingView({
      unstagedChanges: [filePatch('a.txt'), filePatch('b.txt', 'deleted')]
    });
    assert.deepEqual(view.selectedPaths(), ['a.txt']);

    let item = new ChangedFileItem(
      ChangedFileItem.buildURI('b.txt', WORKDIR, 'unstaged')
    );
    spyOn(atom.workspace, 'getActivePaneItem').andReturn(item);
    for (let [callback] of onDidChange.argsForCall) callback(item);

    await waitForCondition(() => view.selectedPaths()[0] === 'b.txt');
    assert.deepEqual(view.selectedPaths(), ['b.txt']);
  });

  describe('selecting with the mouse', () => {
    let unstagedChanges: SimpleFilePatch[];

    beforeEach(() => {
      unstagedChanges = [filePatch('a.txt'), filePatch('b.txt'), filePatch('c.txt')];
    });

    // https://github.com/atom/github/issues/352
    it('selects the items a drag passes over, without opening a diff', async () => {
      let view = renderStagingView({ unstagedChanges });
      let items = view.itemsIn('.github-StagingView-unstaged');
      open.reset();

      view.mousedown(items[0]);
      view.mousemove(items[0]);
      view.mousemove(items[1]);
      view.mouseup();

      assert.deepEqual(view.selectedPaths(), ['a.txt', 'b.txt']);
      await new Promise((resolve) => setTimeout(resolve, 20));
      assert.equal(open.callCount, 0);
    });

    // https://github.com/atom/github/issues/468
    it('updates the selection on mousedown', () => {
      let view = renderStagingView({ unstagedChanges });
      let items = view.itemsIn('.github-StagingView-unstaged');

      view.mousedown(items[0]);
      view.mouseup();
      assert.deepEqual(view.selectedPaths(), ['a.txt']);

      view.mousedown(items[2]);
      assert.deepEqual(view.selectedPaths(), ['c.txt']);
    });

    // https://github.com/atom/github/issues/514
    if (process.platform !== 'win32') {
      it('ignores a ctrl-click, which opens the context menu', async () => {
        let view = renderStagingView({ unstagedChanges });
        let items = view.itemsIn('.github-StagingView-unstaged');
        open.reset();

        view.mousedown(items[2], { ctrlKey: true });
        assert.deepEqual(view.selectedPaths(), ['a.txt']);

        // No drag is in progress, so mouseup opens nothing.
        view.mouseup();
        await new Promise((resolve) => setTimeout(resolve, 20));
        assert.equal(open.callCount, 0);
      });
    }
  });

  describe('when advancing and retreating activation', () => {
    let view: ReturnType<typeof renderStagingView>;

    beforeEach(() => {
      view = renderStagingView({
        unstagedChanges: [1, 2, 3].map((n) => filePatch(`unstaged-${n}.txt`)),
        mergeConflicts: [
          conflict('conflict-1.txt'),
          conflict('conflict-2.txt', 'added')
        ],
        stagedChanges: [1, 2].map((n) => filePatch(`staged-${n}.txt`, 'added'))
      });
    });

    let next = () => view.dispatch(commandName('activate-next-list'));
    let previous = () => view.dispatch(commandName('activate-previous-list'));

    it("selects the next list, retaining that list's selection", () => {
      next();
      assert.deepEqual(view.selectedPaths(), ['conflict-1.txt']);
      next();
      assert.deepEqual(view.selectedPaths(), ['staged-1.txt']);
      next();
      assert.deepEqual(view.selectedPaths(), ['staged-1.txt']);
    });

    it("selects the previous list, retaining that list's selection", () => {
      view.mousedown(view.itemsIn('.github-StagingView-staged')[1]);
      view.mouseup();
      assert.deepEqual(view.selectedPaths(), ['staged-2.txt']);

      previous();
      assert.deepEqual(view.selectedPaths(), ['conflict-1.txt']);
      previous();
      assert.deepEqual(view.selectedPaths(), ['unstaged-1.txt']);
      previous();
      assert.deepEqual(view.selectedPaths(), ['unstaged-1.txt']);
    });
  });

  describe('when navigating with core:move-left', () => {
    let view: ReturnType<typeof renderStagingView>;
    let workdir: string;

    beforeEach(async () => {
      workdir = temp.mkdirSync('staging-view-');
      for (let n of [1, 2]) {
        await fs.writeFile(path.join(workdir, `conflict-${n}.txt`), 'x\n');
      }
      view = renderStagingView({
        workingDirectoryPath: workdir,
        unstagedChanges: [filePatch('unstaged-1.txt'), filePatch('unstaged-2.txt')],
        mergeConflicts: [
          conflict('conflict-1.txt', 'modified'),
          conflict('conflict-2.txt', 'modified')
        ]
      });
      open.reset();
    });

    let openedPaths = () => open.argsForCall.map(([uri]) => String(uri));

    it('opens a diff only when a single file is selected', async () => {
      view.dispatch('core:move-to-top');
      view.dispatch('core:move-left');
      await waitForCondition(() => open.callCount === 1);
      assert.match(openedPaths()[0], /file-patch\/unstaged-1\.txt\?/);

      open.reset();
      view.dispatch('core:select-all');
      assert.deepEqual(view.selectedPaths(), ['unstaged-1.txt', 'unstaged-2.txt']);
      view.dispatch('core:move-left');
      await new Promise((resolve) => setTimeout(resolve, 20));
      assert.equal(open.callCount, 0);
    });

    it('opens a merge conflict file only when a single conflict is selected', async () => {
      view.dispatch(commandName('activate-next-list'));
      view.dispatch('core:move-to-top');
      view.dispatch('core:move-left');
      await waitForCondition(() => open.callCount === 1);
      assert.strictEqual(openedPaths()[0], path.join(workdir, 'conflict-1.txt'));

      open.reset();
      view.dispatch('core:select-all');
      assert.deepEqual(view.selectedPaths(), ['conflict-1.txt', 'conflict-2.txt']);
      view.dispatch('core:move-left');
      await new Promise((resolve) => setTimeout(resolve, 20));
      assert.equal(open.callCount, 0);
    });
  });

  it('ignores CommitPreviewItems when looking for stale pending diffs', async () => {
    atom.config.set(configKey('keyboardNavigationDelay'), 0);
    let preview = Object.create(CommitPreviewItem.prototype);
    spyOn(atom.workspace, 'getPanes').andReturn([
      { getPendingItem: () => preview } as unknown as Pane
    ]);
    let view = renderStagingView({
      unstagedChanges: [filePatch('a.txt'), filePatch('b.txt')]
    });
    open.reset();

    view.dispatch('core:move-down');

    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(open.callCount, 0);
  });
});
