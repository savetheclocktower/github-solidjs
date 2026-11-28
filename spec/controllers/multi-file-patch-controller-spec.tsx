import { Decoration, TextEditor } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import fs from 'fs-extra';
import path from 'path';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import MultiFilePatchController from '../../lib/controllers/multi-file-patch-controller';
import ChangedFileItem from '../../lib/items/changed-file-item';
import MultiFilePatch from '../../lib/models/patch/multi-file-patch';
import Repository from '../../lib/models/repository';
import { commandName } from '../../lib/package-config';

import { multiFilePatchBuilder } from '../builder/patch';
import { assert, buildRepository, cloneRepository, sizeDiffViews, useSpecTimeout, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof MultiFilePatchController>;

// Port changes: the original called the MultiFilePatchView's props directly
// (`wrapper.find('MultiFilePatchView').prop('toggleRows')()`). These drive
// the controller through the real view instead: selections in its editor,
// its commands, and its header buttons. The controller's state shows in the
// view (button labels, what gets staged). Dropped: two "records an event"
// cases (telemetry removed) and "does not re-render if the row set is
// unchanged" (React render counting).

describe('MultiFilePatchController', () => {
  let repository: Repository;
  let workdirPath: string;
  let multiFilePatch: MultiFilePatch;

  sizeDiffViews();

  beforeEach(async () => {
    jasmine.useRealClock();
    workdirPath = await cloneRepository();
    repository = await buildRepository(workdirPath);

    // a.txt: unstaged changes
    await fs.writeFile(path.join(workdirPath, 'a.txt'), '00\n01\n02\n03\n04\n05\n06');
    multiFilePatch = await repository.getFilePatchForPath('a.txt');
  });

  /** A one-file patch with context around its changes, for selecting rows. */
  function builtPatch(filePath = 'a.txt') {
    return multiFilePatchBuilder()
      .addFilePatch((fp) => {
        fp.setOldFile((f) => f.path(filePath));
        fp.addHunk((h) => h.unchanged('0000').added('0001', '0002').deleted('0003').unchanged('0004'));
      })
      .build().multiFilePatch;
  }

  /** A one-file patch with two hunks. */
  function twoHunkPatch() {
    return multiFilePatchBuilder()
      .addFilePatch((fp) => {
        fp.setOldFile((f) => f.path('a.txt'));
        fp.addHunk((h) => h.oldRow(1).unchanged('0000').added('0001').unchanged('0002'));
        fp.addHunk((h) => h.oldRow(10).unchanged('0003').added('0004', '0005').deleted('0006').unchanged('0007'));
      })
      .build().multiFilePatch;
  }

  /** The `selector` element in the header of `mfp`'s hunk at `index`. */
  function hunkButton(h: ReturnType<typeof build>, index: number, selector: string) {
    let hunkRow = h.props.multiFilePatch.getFilePatches()[0].getHunks()[index].getRange().start.row;
    let decoration = h
      .editor()
      .getDecorations({ type: 'block' })
      .find((d: Decoration) => {
        let item = d.getProperties().item as HTMLElement;
        return !!item.querySelector('.github-HunkHeaderView') && d.getMarker().getBufferRange().start.row === hunkRow;
      })!;
    return (decoration.getProperties().item as HTMLElement).querySelector<HTMLElement>(selector)!;
  }

  function twoFilePatch() {
    return multiFilePatchBuilder()
      .addFilePatch((fp) => {
        fp.setOldFile((f) => f.path('first.txt'));
        fp.addHunk((h) => h.unchanged('0000').added('0001').unchanged('0002'));
      })
      .addFilePatch((fp) => {
        fp.setOldFile((f) => f.path('second.txt'));
        fp.addHunk((h) => h.unchanged('0003').added('0004').unchanged('0005'));
      })
      .build().multiFilePatch;
  }

  function build(overrides: Partial<Props> = {}) {
    let editor: TextEditor | undefined;
    let [props, setProps] = createStore<Props>({
      repository,
      stagingStatus: 'unstaged',
      multiFilePatch,
      hasUndoHistory: false,
      itemType: 'CommitPreviewItem',
      destroy: () => {},
      discardLines: () => {},
      undoLastDiscard: () => {},
      surface: () => {},
      ...overrides,
      refEditor: (e: TextEditor) => (editor = e)
    } as Props);
    let result = renderWithPulsar(() => <MultiFilePatchController {...props} />);
    Object.assign(result.container.style, { height: '800px', width: '800px', display: 'flex' });

    let getEditor = () => {
      if (!editor) throw new Error('The editor has not been created');
      return editor;
    };
    let blocks = () =>
      getEditor()
        .getDecorations({ type: 'block' })
        .map((d: Decoration) => d.getProperties().item as HTMLElement);
    let buttons = () => blocks().flatMap((b) => Array.from(b.querySelectorAll<HTMLButtonElement>('button')));
    /** The first button whose label (minus any keystroke) is `text`. */
    let button = (text: string) =>
      buttons().find((b) => {
        let keystroke = b.querySelector('.keystroke')?.textContent ?? '';
        return b.textContent!.replace(keystroke, '').trim() === text;
      });
    let labels = () =>
      buttons().map((b) => b.textContent!.replace(b.querySelector('.keystroke')?.textContent ?? '', '').trim());

    return {
      ...result,
      props,
      setProps,
      editor: getEditor,
      button,
      labels,
      ready: () => waitForCondition(() => !!editor && blocks().length > 0, 'the diff renders'),
      dispatch: (command: string) => atom.commands.dispatch(getEditor().getElement(), command),
      /** Selects `rows` (buffer rows of the diff) in line mode. */
      selectLines: async (rows: number[]) => {
        let e = getEditor();
        e.setSelectedBufferRanges(rows.map((row) => [[row, 0], [row, 1]]));
        if (!labels().some((l) => /Selected Line/.test(l))) {
          atom.commands.dispatch(e.getElement(), commandName('toggle-patch-selection-mode'));
          e.setSelectedBufferRanges(rows.map((row) => [[row, 0], [row, 1]]));
        }
        await waitForCondition(() => labels().some((l) => /Selected Line/.test(l)), 'line mode');
      }
    };
  }

  /** Buffer rows of `mfp`'s changed lines. */
  function changedRows(mfp: MultiFilePatch) {
    return mfp
      .getFilePatches()
      .flatMap((fp) => fp.getHunks())
      .flatMap((hunk) => hunk.getChanges())
      .flatMap((change) => change.getBufferRows());
  }

  it('passes extra props to the MultiFilePatchView', async () => {
    let h = build({ itemType: 'ChangedFileItem', hasUndoHistory: true });
    await h.ready();
    // Only a ChangedFileItem with undo history offers to undo a discard.
    assert.isDefined(h.button('Undo Discard'));
  });

  it('calls undoLastDiscard through with set arguments', async () => {
    let undoLastDiscard = jasmine.createSpy('undoLastDiscard');
    let h = build({ itemType: 'ChangedFileItem', hasUndoHistory: true, undoLastDiscard });
    await h.ready();

    fireEvent.click(h.button('Undo Discard')!);

    let [filePatch] = multiFilePatch.getFilePatches();
    assert.deepEqual(undoLastDiscard.mostRecentCall.args, [filePatch.getPath(), repository]);
  });

  describe('diveIntoMirrorPatch()', () => {
    for (let [from, to, label] of [
      ['unstaged', 'staged', 'View Staged'],
      ['staged', 'unstaged', 'View Unstaged']
    ] as const) {
      it(`destroys the current pane and opens the ${to} changes`, async () => {
        let destroy = jasmine.createSpy('destroy');
        let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve() as never);
        let h = build({ stagingStatus: from, isPartiallyStaged: true, destroy } as Partial<Props>);
        await h.ready();

        fireEvent.click(h.button(label)!);

        assert.isTrue(destroy.wasCalled);
        assert.strictEqual(open.mostRecentCall.args[0], ChangedFileItem.buildURI('a.txt', workdirPath, to));
      });
    }
  });

  describe('openFile()', () => {
    /** The opened editor, after jumping from the diff's cursors. */
    async function jumpFrom(h: ReturnType<typeof build>, positions: Array<[number, number]>) {
      if (positions.length > 0) {
        h.editor().setCursorBufferPosition(positions[0]);
        for (let p of positions.slice(1)) h.editor().addCursorAtBufferPosition(p);
      }
      h.dispatch(commandName('jump-to-file'));
      let filePath = path.join(workdirPath, 'a.txt');
      await waitForCondition(() => atom.workspace.getTextEditors().some((e) => e.getPath() === filePath), 'file opens');
      return atom.workspace.getTextEditors().find((e) => e.getPath() === filePath)!;
    }

    /** Where a cursor at `[row, column]` in the diff lands in the file. */
    function fileRow(row: number) {
      let [filePatch] = multiFilePatch.getFilePatches();
      let hunk = filePatch.getHunks().find((h) => h.includesBufferRow(row))!;
      return hunk.getNewRowAt(row)! - 1;
    }

    it('opens an editor on the current file', async () => {
      let h = build({ stagingStatus: 'unstaged' });
      await h.ready();
      let editor = await jumpFrom(h, []);
      assert.strictEqual(editor.getPath(), path.join(workdirPath, 'a.txt'));
    });

    it('sets the cursor to a single position', async () => {
      let h = build({ stagingStatus: 'unstaged' });
      await h.ready();
      let row = changedRows(multiFilePatch).find((r) => multiFilePatch.getFilePatches()[0].getHunks()[0].getNewRowAt(r) !== null)!;
      let editor = await jumpFrom(h, [[row, 1]]);
      assert.deepEqual(
        editor.getCursorBufferPositions().map((p) => p.serialize()),
        [[fileRow(row), 1]]
      );
    });

    it('adds cursors at a set of positions', async () => {
      let h = build({ stagingStatus: 'unstaged' });
      await h.ready();
      let [hunk] = multiFilePatch.getFilePatches()[0].getHunks();
      let rows = changedRows(multiFilePatch).filter((r) => hunk.getNewRowAt(r) !== null).slice(0, 3);
      let editor = await jumpFrom(h, [[rows[0], 1], [rows[1], 1], [rows[2], 0]]);
      assert.deepEqual(
        editor.getCursorBufferPositions().map((p) => p.serialize()),
        [[fileRow(rows[0]), 1], [fileRow(rows[1]), 1], [fileRow(rows[2]), 0]]
      );
    });
  });

  describe('toggleFile()', () => {
    // The last case reloads a patch from git after several UI round trips.
    useSpecTimeout(20000);

    it('stages the current file if unstaged', async () => {
      let stageFiles = spyOn(repository, 'stageFiles').andCallThrough();
      let h = build({ stagingStatus: 'unstaged' });
      await h.ready();

      fireEvent.click(h.button('Stage File')!);

      assert.deepEqual(stageFiles.mostRecentCall.args, [['a.txt']]);
    });

    it('unstages the current file if staged', async () => {
      let unstageFiles = spyOn(repository, 'unstageFiles').andCallThrough();
      let h = build({ stagingStatus: 'staged' });
      await h.ready();

      fireEvent.click(h.button('Unstage File')!);

      assert.deepEqual(unstageFiles.mostRecentCall.args, [['a.txt']]);
    });

    it('is a no-op if a staging operation is already in progress', async () => {
      let stageFiles = spyOn(repository, 'stageFiles').andReturn(Promise.resolve() as never);
      let h = build({ stagingStatus: 'unstaged' });
      await h.ready();

      fireEvent.click(h.button('Stage File')!);
      assert.strictEqual(stageFiles.callCount, 1);

      // No-op until the patch changes.
      fireEvent.click(h.button('Stage File')!);
      assert.strictEqual(stageFiles.callCount, 1);

      // An identical patch arriving too soon changes nothing.
      h.setProps({ multiFilePatch: multiFilePatch.clone() });
      await new Promise((resolve) => setTimeout(resolve, 20));
      fireEvent.click(h.button('Stage File')!);
      assert.strictEqual(stageFiles.callCount, 1);

      // Once an updated patch arrives, it performs operations again.
      await fs.writeFile(path.join(workdirPath, 'a.txt'), '00\n01\n02\n03\n04\n05\n06\n07');
      repository.refresh();
      // (Containers reload into the same PatchBuffer, so the editor keeps its
      // buffer; do the same.)
      h.setProps({
        multiFilePatch: await repository.getFilePatchForPath('a.txt', {
          patchBuffer: multiFilePatch.getPatchBuffer()
        })
      });
      await waitForCondition(() => {
        fireEvent.click(h.button('Stage File')!);
        return stageFiles.callCount === 2;
      }, 'a second staging operation');
    });
  });

  describe('selected row and selection mode tracking', () => {
    it('captures the selected row set', async () => {
      let mfp = builtPatch();
      let applyPatchToIndex = spyOn(repository, 'applyPatchToIndex').andReturn(Promise.resolve() as never);
      let getStagePatchForLines = spyOn(mfp, 'getStagePatchForLines').andCallThrough();
      let h = build({ multiFilePatch: mfp });
      await h.ready();
      // Starts in hunk mode, in one file.
      assert.include(h.labels(), 'Stage Hunk');
      assert.include(h.labels(), 'Jump To File');

      let [first, second] = changedRows(mfp);
      await h.selectLines([first, second]);
      assert.include(h.labels(), 'Stage Selected Lines');

      h.dispatch('core:confirm');
      await waitForCondition(() => applyPatchToIndex.wasCalled, 'staged');
      assert.deepEqual([...getStagePatchForLines.mostRecentCall.args[0]].sort(), [first, second]);
    });

    it('notices selections spanning more than one file', async () => {
      let h = build({ multiFilePatch: twoFilePatch() });
      await h.ready();
      assert.include(h.labels(), 'Jump To File');

      // (Whether a selection spans files depends on where its cursors are.)
      let [first, second] = twoFilePatch().getFilePatches().map((fp) => fp.getHunks()[0].getRange().start.row);
      h.editor().setCursorBufferPosition([first, 0]);
      h.editor().addCursorAtBufferPosition([second, 0]);

      await waitForCondition(() => h.labels().includes('Jump To Files'), 'plural label');
    });

    describe('discardRows()', () => {
      it('is a no-op when multiple patches are present', async () => {
        let discardLines = jasmine.createSpy('discardLines');
        let h = build({ discardLines, multiFilePatch: twoFilePatch() });
        await h.ready();
        h.editor().selectAll();

        h.dispatch(commandName('discard-selected-lines'));
        await new Promise((resolve) => setTimeout(resolve, 20));

        assert.isFalse(discardLines.wasCalled);
      });
    });
  });

  describe('toggleRows()', () => {
    it('is a no-op with no selected rows', async () => {
      let mfp = builtPatch();
      let applyPatchToIndex = spyOn(repository, 'applyPatchToIndex').andReturn(Promise.resolve() as never);
      let h = build({ multiFilePatch: mfp });
      await h.ready();
      // Only an unchanged row: nothing to stage.
      await h.selectLines([changedRows(mfp)[0]]);
      h.editor().setSelectedBufferRange([[0, 0], [0, 1]]);
      await new Promise((resolve) => setTimeout(resolve, 20));

      h.dispatch('core:confirm');
      await new Promise((resolve) => setTimeout(resolve, 20));

      assert.isFalse(applyPatchToIndex.wasCalled);
    });

    it('applies a stage patch to the index', async () => {
      let mfp = builtPatch();
      let applyPatchToIndex = spyOn(repository, 'applyPatchToIndex').andReturn(Promise.resolve() as never);
      let original = mfp.getStagePatchForLines.bind(mfp);
      let stagePatch: unknown;
      let getStagePatchForLines = spyOn(mfp, 'getStagePatchForLines').andCallFake((rows: Set<number>) => {
        stagePatch = original(rows);
        return stagePatch;
      });
      let h = build({ multiFilePatch: mfp });
      await h.ready();
      let [row] = changedRows(mfp);
      await h.selectLines([row]);

      h.dispatch('core:confirm');

      await waitForCondition(() => applyPatchToIndex.wasCalled, 'staged');
      assert.deepEqual([...getStagePatchForLines.mostRecentCall.args[0]], [row]);
      assert.strictEqual(applyPatchToIndex.mostRecentCall.args[0], stagePatch);
    });

    it('toggles a different row set if provided', async () => {
      let mfp = twoHunkPatch();
      let applyPatchToIndex = spyOn(repository, 'applyPatchToIndex').andReturn(Promise.resolve() as never);
      let getStagePatchForLines = spyOn(mfp, 'getStagePatchForLines').andCallThrough();
      let h = build({ multiFilePatch: mfp });
      await h.ready();
      let [firstHunk, secondHunk] = mfp.getFilePatches()[0].getHunks();
      await h.selectLines([firstHunk.getChanges()[0].getStartBufferRow()]);

      // The other hunk's button stages that whole hunk...
      fireEvent.click(hunkButton(h, 1, '.github-HunkHeaderView-stageButton'));

      await waitForCondition(() => applyPatchToIndex.wasCalled, 'staged');
      let secondRows = secondHunk.getChanges().flatMap((c) => c.getBufferRows());
      assert.deepEqual([...getStagePatchForLines.mostRecentCall.args[0]].sort(), [...secondRows].sort());
      // ...and selects it, in hunk mode.
      await waitForCondition(() => !h.labels().some((l) => /Selected Line/.test(l)), 'hunk mode');
    });

    it('applies an unstage patch to the index', async () => {
      let mfp = builtPatch();
      let applyPatchToIndex = spyOn(repository, 'applyPatchToIndex').andReturn(Promise.resolve() as never);
      let getUnstagePatchForLines = spyOn(mfp, 'getUnstagePatchForLines').andCallThrough();
      let h = build({ multiFilePatch: mfp, stagingStatus: 'staged' });
      await h.ready();
      let [, row] = changedRows(mfp);
      await h.selectLines([row]);

      h.dispatch('core:confirm');

      await waitForCondition(() => applyPatchToIndex.wasCalled, 'unstaged');
      assert.deepEqual([...getUnstagePatchForLines.mostRecentCall.args[0]], [row]);
    });
  });

  if (process.platform !== 'win32') {
    describe('toggleModeChange()', () => {
      it("stages an unstaged file's new mode", async () => {
        await fs.chmod(path.join(workdirPath, 'a.txt'), 0o755);
        repository.refresh();
        let mfp = await repository.getFilePatchForPath('a.txt', { staged: false });
        let stageFileModeChange = spyOn(repository, 'stageFileModeChange').andCallThrough();
        let h = build({ multiFilePatch: mfp, stagingStatus: 'unstaged' });
        await h.ready();

        h.dispatch(commandName('stage-file-mode-change'));

        await waitForCondition(() => stageFileModeChange.wasCalled, 'mode staged');
        assert.deepEqual(stageFileModeChange.mostRecentCall.args, ['a.txt', '100755']);
      });

      it("stages a staged file's old mode", async () => {
        await fs.chmod(path.join(workdirPath, 'a.txt'), 0o755);
        await repository.stageFiles(['a.txt']);
        repository.refresh();
        let mfp = await repository.getFilePatchForPath('a.txt', { staged: true });
        let stageFileModeChange = spyOn(repository, 'stageFileModeChange').andCallThrough();
        let h = build({ multiFilePatch: mfp, stagingStatus: 'staged' });
        await h.ready();

        h.dispatch(commandName('unstage-file-mode-change'));

        await waitForCondition(() => stageFileModeChange.wasCalled, 'mode unstaged');
        assert.deepEqual(stageFileModeChange.mostRecentCall.args, ['a.txt', '100644']);
      });
    });

    describe('toggleSymlinkChange', () => {
      let p: string;
      let dest: string;

      beforeEach(() => {
        p = path.join(workdirPath, 'waslink.txt');
        dest = path.join(workdirPath, 'destination');
      });

      async function render(staged: boolean) {
        repository.refresh();
        let mfp = await repository.getFilePatchForPath('waslink.txt', { staged });
        let h = build({ multiFilePatch: mfp, stagingStatus: staged ? 'staged' : 'unstaged' });
        await h.ready();
        return h;
      }

      /** Clicks the symlink change block's button. */
      function clickSymlinkAction(h: ReturnType<typeof build>) {
        let button = h
          .editor()
          .getDecorations({ type: 'block' })
          .map((d: Decoration) =>
            (d.getProperties().item as HTMLElement).querySelector<HTMLElement>('.github-FilePatchView-metaControls button')
          )
          .find(Boolean)!;
        fireEvent.click(button);
      }

      it('handles an addition and typechange with a special repository method', async () => {
        await fs.writeFile(dest, 'asdf\n', 'utf8');
        await fs.symlink(dest, p);
        await repository.stageFiles(['waslink.txt', 'destination']);
        await repository.commit('zero');
        await fs.unlink(p);
        await fs.writeFile(p, 'fdsa\n', 'utf8');

        let h = await render(false);
        let stageFileSymlinkChange = spyOn(repository, 'stageFileSymlinkChange').andCallThrough();
        clickSymlinkAction(h);

        await waitForCondition(() => stageFileSymlinkChange.wasCalled, 'symlink change staged');
        assert.deepEqual(stageFileSymlinkChange.mostRecentCall.args, ['waslink.txt']);
      });

      it('stages non-addition typechanges normally', async () => {
        await fs.writeFile(dest, 'asdf\n', 'utf8');
        await fs.symlink(dest, p);
        await repository.stageFiles(['waslink.txt', 'destination']);
        await repository.commit('zero');
        await fs.unlink(p);

        let h = await render(false);
        let stageFiles = spyOn(repository, 'stageFiles').andCallThrough();
        clickSymlinkAction(h);

        await waitForCondition(() => stageFiles.wasCalled, 'staged');
        assert.deepEqual(stageFiles.mostRecentCall.args, [['waslink.txt']]);
      });

      it('handles a deletion and typechange with a special repository method', async () => {
        await fs.writeFile(dest, 'asdf\n', 'utf8');
        await fs.writeFile(p, 'fdsa\n', 'utf8');
        await repository.stageFiles(['waslink.txt', 'destination']);
        await repository.commit('zero');
        await fs.unlink(p);
        await fs.symlink(dest, p);
        await repository.stageFiles(['waslink.txt']);

        let h = await render(true);
        let stageFileSymlinkChange = spyOn(repository, 'stageFileSymlinkChange').andCallThrough();
        clickSymlinkAction(h);

        await waitForCondition(() => stageFileSymlinkChange.wasCalled, 'symlink change unstaged');
        assert.deepEqual(stageFileSymlinkChange.mostRecentCall.args, ['waslink.txt']);
      });

      it('unstages non-deletion typechanges normally', async () => {
        await fs.writeFile(dest, 'asdf\n', 'utf8');
        await fs.symlink(dest, p);
        await repository.stageFiles(['waslink.txt', 'destination']);
        await repository.commit('zero');
        await fs.unlink(p);
        await repository.stageFiles(['waslink.txt']);

        let h = await render(true);
        let unstageFiles = spyOn(repository, 'unstageFiles').andCallThrough();
        clickSymlinkAction(h);

        await waitForCondition(() => unstageFiles.wasCalled, 'unstaged');
        assert.deepEqual(unstageFiles.mostRecentCall.args, [['waslink.txt']]);
      });
    });
  }

  it('calls discardLines with selected rows', async () => {
    let mfp = builtPatch();
    let discardLines = jasmine.createSpy('discardLines');
    let h = build({ discardLines, multiFilePatch: mfp });
    await h.ready();
    let [first, second] = changedRows(mfp);
    await h.selectLines([first, second]);

    h.dispatch(commandName('discard-selected-lines'));

    await waitForCondition(() => discardLines.wasCalled, 'discarded');
    let [patch, rows, repo] = discardLines.mostRecentCall.args;
    assert.strictEqual(patch, mfp);
    assert.deepEqual([...rows].sort(), [first, second]);
    assert.strictEqual(repo, repository);
  });

  it('calls discardLines with explicitly provided rows', async () => {
    let mfp = twoHunkPatch();
    let discardLines = jasmine.createSpy('discardLines');
    let h = build({ discardLines, multiFilePatch: mfp });
    await h.ready();
    let [firstHunk, secondHunk] = mfp.getFilePatches()[0].getHunks();
    await h.selectLines([firstHunk.getChanges()[0].getStartBufferRow()]);
    let rows = secondHunk.getChanges().flatMap((c) => c.getBufferRows());

    // The other hunk's discard button discards that whole hunk...
    fireEvent.click(hunkButton(h, 1, '.github-HunkHeaderView-discardButton'));

    await waitForCondition(() => discardLines.wasCalled, 'discarded');
    let [patch, discarded, repo] = discardLines.mostRecentCall.args;
    assert.strictEqual(patch, mfp);
    assert.deepEqual([...discarded].sort(), [...rows].sort());
    assert.strictEqual(repo, repository);
    // ...and selects it, in hunk mode.
    await waitForCondition(() => !h.labels().some((l) => /Selected Line/.test(l)), 'hunk mode');
  });
});
