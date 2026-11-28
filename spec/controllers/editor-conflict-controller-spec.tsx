import { Point, Range, TextEditor } from 'atom';
import fs from 'fs-extra';
import path from 'path';
import temp from 'temp';

import { MenuContext } from '../../lib/atom/menu-context';
import EditorConflictController from '../../lib/controllers/editor-conflict-controller';
import Conflict from '../../lib/models/conflicts/conflict';
import ResolutionProgress from '../../lib/models/conflicts/resolution-progress';
import Side from '../../lib/models/conflicts/side';
import { BASE, OURS, THEIRS } from '../../lib/models/conflicts/source';
import { commandName } from '../../lib/package-config';

import { assert, getFixturePath, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the controller's conflicts aren't exposed as state, so the
// spec captures the set it parses (from `Conflict.allFromEditor`). Its
// ConflictControllers are counted by their "ours" banner decorations. The
// context-menu cases open the banner's "…" menu through a fake menu factory
// and click its items, instead of calling the child's props.

const onlyTwoMarkers = `This is some text before the marking.

More text.

<<<<<<< HEAD
My changes
Multi-line even
=======
Your changes
>>>>>>> other-branch

In between.

<<<<<<< HEAD
More of my changes
=======
More of your changes
>>>>>>> other-branch

Stuff at the very end.`;

type MenuItem = { label?: string; click?: () => unknown };

describe('EditorConflictController', () => {
  let editor: TextEditor;
  let editorView: HTMLElement;
  let resolutionProgress: ResolutionProgress;
  let refreshResolutionProgress: jasmine.Spy;
  let fixtureFile: string;
  /** Every set of conflicts the controller parsed, newest last. */
  let parsed: Conflict[][];
  let menus: MenuItem[][];
  let unmount: () => void;

  let fakeMenus = {
    createMenu: () => {
      let items: MenuItem[] = [];
      menus.push(items);
      return { append: (item: MenuItem) => items.push(item), popup: () => {} } as unknown as Electron.Menu;
    },
    createMenuItem: (options: MenuItem) => options as unknown as Electron.MenuItem
  };

  beforeEach(() => {
    jasmine.useRealClock();
    refreshResolutionProgress = jasmine.createSpy('refreshResolutionProgress');
    resolutionProgress = new ResolutionProgress();
    parsed = [];
    menus = [];
    let allFromEditor = Conflict.allFromEditor.bind(Conflict);
    spyOn(Conflict, 'allFromEditor').andCallFake((...args: Parameters<typeof Conflict.allFromEditor>) => {
      let result = allFromEditor(...args);
      parsed.push(Array.from(result));
      return result;
    });
  });

  async function useFixture(
    fixtureName: string,
    { isRebase = false, withEditor }: { isRebase?: boolean; withEditor?: (e: TextEditor) => void } = {}
  ) {
    let tempDir = temp.mkdirSync('conflict-fixture-');
    fixtureFile = path.join(tempDir, fixtureName);
    await fs.copy(getFixturePath('conflict-marker-examples', fixtureName), fixtureFile);

    editor = (await atom.workspace.open(fixtureFile)) as TextEditor;
    withEditor?.(editor);
    editorView = atom.views.getView(editor);

    ({ unmount } = renderWithPulsar(() => (
      <MenuContext.Provider value={fakeMenus}>
        <EditorConflictController
          editor={editor}
          resolutionProgress={resolutionProgress}
          refreshResolutionProgress={refreshResolutionProgress}
          isRebase={isRebase}
        />
      </MenuContext.Provider>
    )));
  }

  let textFromSide = (side: { getMarker(): { getBufferRange(): Range } } | null | undefined) =>
    editor.getTextInBufferRange(side!.getMarker().getBufferRange());
  let dispatch = (name: string) => atom.commands.dispatch(editorView, commandName(name));
  /** How many ConflictControllers are showing an unresolved conflict. */
  let controllerCount = () => editor.getLineDecorations({ class: OURS.getBannerCSSClass() }).length;
  let conflicts = () => parsed[parsed.length - 1];

  /**
   * Opens the "…" menu on the `index`th unresolved conflict (from its first
   * side's block) and returns the menu's items.
   */
  function openMenu(index: number) {
    // Each side of each conflict has a block decoration with its controls.
    let blocks = editor
      .getDecorations({ type: 'block' })
      .map((d) => ({ row: d.getMarker().getStartBufferPosition().row, item: d.getProperties().item as HTMLElement }))
      .filter(({ item }) => item?.querySelector('.icon-ellipses'))
      .sort((x, y) => x.row - y.row);
    let sidesPerConflict = blocks.length / conflicts().filter((c) => !c.isResolved()).length;
    let before = menus.length;
    // Octicon's click handler is delegated to the document, so the block must
    // be in it. (In the app it is, inside the editor; specs don't draw one.)
    let { item } = blocks[index * sidesPerConflict];
    document.body.appendChild(item);
    try {
      item.querySelector<HTMLElement>('.icon-ellipses')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    } finally {
      item.remove();
    }
    assert.strictEqual(menus.length, before + 1, 'a menu opened');
    return menus[menus.length - 1];
  }

  it('scrolls the first conflict into view', async () => {
    let scroll: jasmine.Spy | undefined;
    await useFixture('triple-2way-diff.txt', {
      withEditor(e) {
        scroll = spyOn(e, 'scrollToBufferPosition');
      }
    });
    assert.isTrue(scroll!.wasCalled);
    assert.isTrue((scroll!.mostRecentCall.args[0] as Point).isEqual([4, 0]));
    assert.deepEqual(scroll!.mostRecentCall.args[1], { center: true });
  });

  describe('on a file with 2-way diff markers', () => {
    beforeEach(async () => {
      await useFixture('triple-2way-diff.txt');
    });

    it('creates a Conflict from each conflict marker', () => {
      let [c0, c1, c2] = conflicts();
      assert.lengthOf(conflicts(), 3);

      assert.strictEqual(textFromSide(c0.getSide(OURS)), 'My changes\nMulti-line even\n');
      assert.strictEqual(textFromSide(c0.getSeparator()), '=======\n');
      assert.strictEqual(textFromSide(c0.getSide(THEIRS)), 'Your changes\n');

      assert.strictEqual(textFromSide(c1.getSide(OURS)), 'My middle changes\n');
      assert.strictEqual(textFromSide(c1.getSeparator()), '=======\n');
      assert.strictEqual(textFromSide(c1.getSide(THEIRS)), 'Your middle changes\n');

      assert.strictEqual(textFromSide(c2.getSide(OURS)), 'More of my changes\n');
      assert.strictEqual(textFromSide(c2.getSeparator()), '=======\n');
      assert.strictEqual(textFromSide(c2.getSide(THEIRS)), '');
    });

    it('renders a ConflictController for each Conflict', () => {
      assert.strictEqual(controllerCount(), 3);
    });

    it('reports the unresolved conflict count on render', () => {
      assert.strictEqual(resolutionProgress.getRemaining(editor.getPath()!), 3);
    });

    it('resolves a conflict as "ours"', () => {
      let conflict = conflicts()[1];
      assert.isFalse(conflict.isResolved());
      editor.setCursorBufferPosition([16, 6]); // On "Your middle changes"
      dispatch('resolve-as-ours');

      assert.isTrue(conflict.isResolved());
      assert.strictEqual(conflict.getChosenSide(), conflict.getSide(OURS));
      assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(THEIRS)] as Side[]);
      assert.include(editor.getText(), 'Text in between 0 and 1.\n\nMy middle changes\n\nText in between 1 and 2.');
    });

    it('resolves a conflict as "theirs"', () => {
      let conflict = conflicts()[1];
      editor.setCursorBufferPosition([14, 1]); // On "My middle changes"
      dispatch('resolve-as-theirs');

      assert.isTrue(conflict.isResolved());
      assert.strictEqual(conflict.getChosenSide(), conflict.getSide(THEIRS));
      assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(OURS)] as Side[]);
      assert.include(editor.getText(), 'Text in between 0 and 1.\n\nYour middle changes\n\nText in between 1 and 2.');
    });

    it('resolves a conflict as current', () => {
      let conflict = conflicts()[1];
      editor.setCursorBufferPosition([14, 1]); // On "My middle changes"
      dispatch('resolve-as-current');

      assert.isTrue(conflict.isResolved());
      assert.strictEqual(conflict.getChosenSide(), conflict.getSide(OURS));
      assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(THEIRS)] as Side[]);
      assert.include(editor.getText(), 'Text in between 0 and 1.\n\nMy middle changes\n\nText in between 1 and 2.');
    });

    it('resolves multiple conflicts as current', () => {
      let [c0, c1, c2] = conflicts();
      editor.setCursorBufferPosition([14, 1]); // On "My middle changes"
      editor.addCursorAtBufferPosition([24, 3]); // On "More of your changes"
      dispatch('resolve-as-current');

      assert.isFalse(c0.isResolved());
      assert.isTrue(c1.isResolved());
      assert.strictEqual(c1.getChosenSide(), c1.getSide(OURS));
      assert.isTrue(c2.isResolved());
      assert.strictEqual(c2.getChosenSide(), c2.getSide(THEIRS));
    });

    it('resolves multiple conflicts as "ours"', () => {
      let [c0, c1, c2] = conflicts();
      editor.setCursorBufferPosition([8, 3]); // On "Your changes"
      editor.addCursorAtBufferPosition([11, 2]); // On "Text in between 0 and 1."
      editor.addCursorAtBufferPosition([14, 5]); // On "My middle changes"
      editor.addCursorAtBufferPosition([15, 0]); // On "======="
      dispatch('resolve-as-ours');

      assert.isTrue(c0.isResolved());
      assert.strictEqual(c0.getChosenSide(), c0.getSide(OURS));
      assert.deepEqual(c0.getUnchosenSides(), [c0.getSide(THEIRS)] as Side[]);
      assert.isTrue(c1.isResolved());
      assert.strictEqual(c1.getChosenSide(), c1.getSide(OURS));
      assert.deepEqual(c1.getUnchosenSides(), [c1.getSide(THEIRS)] as Side[]);
      assert.isFalse(c2.isResolved());
    });

    it('resolves multiple conflicts as "theirs"', () => {
      let [c0, c1, c2] = conflicts();
      editor.setCursorBufferPosition([8, 3]); // On "Your changes"
      editor.addCursorAtBufferPosition([11, 2]); // On "Text in between 0 and 1."
      editor.addCursorAtBufferPosition([22, 5]); // On "More of my changes"
      dispatch('resolve-as-theirs');

      assert.isTrue(c0.isResolved());
      assert.strictEqual(c0.getChosenSide(), c0.getSide(THEIRS));
      assert.deepEqual(c0.getUnchosenSides(), [c0.getSide(OURS)] as Side[]);
      assert.isFalse(c1.isResolved());
      assert.isTrue(c2.isResolved());
      assert.strictEqual(c2.getChosenSide(), c2.getSide(THEIRS));
      assert.deepEqual(c2.getUnchosenSides(), [c2.getSide(OURS)] as Side[]);
    });

    it('disregards conflicts with cursors on both sides', () => {
      let [c0, c1, c2] = conflicts();
      editor.setCursorBufferPosition([6, 3]); // On "Multi-line even"
      editor.addCursorAtBufferPosition([14, 1]); // On "My middle changes"
      editor.addCursorAtBufferPosition([16, 0]); // On "Your middle changes"
      dispatch('resolve-as-current');

      assert.isTrue(c0.isResolved());
      assert.strictEqual(c0.getChosenSide(), c0.getSide(OURS));
      assert.isFalse(c1.isResolved());
      assert.isFalse(c2.isResolved());
    });

    it('resolves a conflict as "ours then theirs"', () => {
      let conflict = conflicts()[1];
      editor.setCursorBufferPosition([14, 1]); // On "My middle changes"
      dispatch('resolve-as-ours-then-theirs');
      assert.isTrue(conflict.isResolved());
      assert.include(
        editor.getText(),
        'Text in between 0 and 1.\n\nMy middle changes\nYour middle changes\n\nText in between 1 and 2.'
      );
    });

    it('resolves a conflict as "theirs then ours"', () => {
      let conflict = conflicts()[1];
      editor.setCursorBufferPosition([14, 1]); // On "My middle changes"
      dispatch('resolve-as-theirs-then-ours');
      assert.isTrue(conflict.isResolved());
      assert.include(
        editor.getText(),
        'Text in between 0 and 1.\n\nYour middle changes\nMy middle changes\n\nText in between 1 and 2.'
      );
    });

    it('resolves a conflict as custom text', () => {
      let conflict = conflicts()[1];
      editor.setTextInBufferRange(conflict.getSide(OURS)!.getMarker().getBufferRange(), 'Actually it should be this\n');
      editor.setCursorBufferPosition([16, 6]); // On "Your middle changes"
      dispatch('resolve-as-ours');

      assert.isTrue(conflict.isResolved());
      assert.strictEqual(conflict.getChosenSide(), conflict.getSide(OURS));
      assert.include(editor.getText(), 'Text in between 0 and 1.\n\nActually it should be this\n\nText in between 1 and 2.');
    });

    it('reverts modified text within a conflict', () => {
      let conflict = conflicts()[1];
      editor.setTextInBufferRange(conflict.getSide(OURS)!.getMarker().getBufferRange(), 'Actually it should be this\n');
      editor.setCursorBufferPosition([14, 3]); // On "Actually it should be this"
      dispatch('revert-conflict-modifications');

      assert.isFalse(conflict.getSide(OURS)!.isModified());
      assert.include(
        editor.getText(),
        'Text in between 0 and 1.\n\n<<<<<<< HEAD\nMy middle changes\n=======\nYour middle changes\n>>>>>>> other-branch\n\nText in between 1 and 2.'
      );
    });

    it('preserves a modified side banner', () => {
      let conflict = conflicts()[1];
      editor.setTextInBufferRange(conflict.getSide(OURS)!.getBannerMarker().getBufferRange(), '>>>>>>> Changed this myself\n');
      assert.isTrue(conflict.getSide(OURS)!.isBannerModified());
      editor.setCursorBufferPosition([16, 6]); // On "Your middle changes"
      dispatch('resolve-as-ours');

      assert.isTrue(conflict.isResolved());
      assert.strictEqual(conflict.getChosenSide(), conflict.getSide(OURS));
      assert.include(
        editor.getText(),
        'Text in between 0 and 1.\n\n>>>>>>> Changed this myself\nMy middle changes\n\nText in between 1 and 2.'
      );
    });

    it('preserves a modified separator', () => {
      let conflict = conflicts()[1];
      editor.setTextInBufferRange(conflict.getSeparator().getMarker().getBufferRange(), '==== hooray ====\n');
      assert.isTrue(conflict.getSeparator().isModified());
      editor.setCursorBufferPosition([16, 6]); // On "Your middle changes"
      dispatch('resolve-as-ours');

      assert.include(editor.getText(), 'Text in between 0 and 1.\n\nMy middle changes\n==== hooray ====\n\nText in between 1 and 2.');
    });

    it('reports resolution progress', () => {
      assert.strictEqual(resolutionProgress.getRemaining(editor.getPath()!), 3);
      editor.setCursorBufferPosition([16, 6]); // On "Your middle changes"
      dispatch('resolve-as-ours');
      assert.strictEqual(resolutionProgress.getRemaining(editor.getPath()!), 2);
    });

    it('dismisses a conflict for manual resolution', () => {
      assert.strictEqual(resolutionProgress.getRemaining(editor.getPath()!), 3);
      editor.setCursorBufferPosition([16, 6]); // On "Your middle changes"
      dispatch('dismiss-conflict');

      assert.strictEqual(resolutionProgress.getRemaining(editor.getPath()!), 2);
      assert.include(
        editor.getText(),
        'Text in between 0 and 1.\n\n<<<<<<< HEAD\nMy middle changes\n=======\nYour middle changes\n>>>>>>> other-branch\n\nText in between 1 and 2.'
      );
      assert.strictEqual(controllerCount(), 2);
    });

    it('refreshes conflict markers on buffer reload', async () => {
      await fs.writeFile(fixtureFile, onlyTwoMarkers);
      await waitForCondition(() => conflicts().length === 2, 'the reparse');
      await waitForCondition(() => controllerCount() === 2, 'two controllers');
      assert.strictEqual(resolutionProgress.getRemaining(fixtureFile), 2);
    });

    it('triggers an offline resolution progress refresh when the editor is closed', async () => {
      editor.setCursorBufferPosition([16, 6]); // On "Your middle changes"
      dispatch('resolve-as-ours');
      editor.destroy();
      await waitForCondition(() => refreshResolutionProgress.wasCalled, 'the refresh');
      assert.strictEqual(refreshResolutionProgress.mostRecentCall.args[0], fixtureFile);
    });

    it('performs a resolution from the context menu', () => {
      let conflict = conflicts()[1];
      assert.isFalse(conflict.isResolved());
      let items = openMenu(1);
      items.find((item) => item.label === 'Resolve as Ours')!.click!();

      assert.isTrue(conflict.isResolved());
      assert.strictEqual(conflict.getChosenSide(), conflict.getSide(OURS));
    });

    it('dismisses a conflict from the context menu', () => {
      let items = openMenu(2);
      items.find((item) => item.label === 'Dismiss')!.click!();
      assert.strictEqual(controllerCount(), 2);
      // The dismissed conflict is the last one; the first two still show.
      assert.isFalse(conflicts()[2].isResolved());
    });
  });

  describe('on a file with 3-way diff markers', () => {
    let conflict: Conflict;

    beforeEach(async () => {
      await useFixture('single-3way-diff.txt');
      conflict = conflicts()[0];
    });

    it('creates a conflict controller for each conflict', () => {
      assert.lengthOf(conflicts(), 1);
      assert.strictEqual(textFromSide(conflict.getSide(BASE)), 'These are original texts\n');
    });

    it('resolves a conflict as "ours"', () => {
      editor.setCursorBufferPosition([3, 4]); // On "These are original texts"
      dispatch('resolve-as-ours');
      assert.isTrue(conflict.isResolved());
      assert.strictEqual(conflict.getChosenSide(), conflict.getSide(OURS));
      assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(BASE), conflict.getSide(THEIRS)] as Side[]);
      assert.include(editor.getText(), 'These are my changes\n\nPast the end\n');
    });

    it('resolves a conflict as "theirs"', () => {
      editor.setCursorBufferPosition([3, 4]); // On "These are original texts"
      dispatch('resolve-as-theirs');
      assert.isTrue(conflict.isResolved());
      assert.strictEqual(conflict.getChosenSide(), conflict.getSide(THEIRS));
      assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(OURS), conflict.getSide(BASE)] as Side[]);
      assert.include(editor.getText(), 'These are your changes\n\nPast the end\n');
    });

    it('resolves a conflict as "base"', () => {
      editor.setCursorBufferPosition([1, 0]); // On "These are my changes"
      dispatch('resolve-as-base');
      assert.isTrue(conflict.isResolved());
      assert.strictEqual(conflict.getChosenSide(), conflict.getSide(BASE));
      assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(OURS), conflict.getSide(THEIRS)] as Side[]);
      assert.include(editor.getText(), 'These are original texts\n\nPast the end\n');
    });

    it('resolves a conflict as "ours then theirs"', () => {
      editor.setCursorBufferPosition([3, 4]); // On "These are original texts"
      dispatch('resolve-as-ours-then-theirs');
      assert.isTrue(conflict.isResolved());
      assert.include(editor.getText(), 'These are my changes\nThese are your changes\n\nPast the end\n');
    });

    it('resolves a conflict as "theirs then ours"', () => {
      editor.setCursorBufferPosition([3, 4]); // On "These are original texts"
      dispatch('resolve-as-theirs-then-ours');
      assert.isTrue(conflict.isResolved());
      assert.include(editor.getText(), 'These are your changes\nThese are my changes\n\nPast the end\n');
    });
  });

  describe('while rebasing', () => {
    let conflict: Conflict;

    beforeEach(async () => {
      await useFixture('single-3way-diff.txt', { isRebase: true });
      conflict = conflicts()[0];
    });

    it('resolves a conflict as "ours"', () => {
      editor.setCursorBufferPosition([3, 3]); // On "these are original texts"
      dispatch('resolve-as-ours');
      assert.isTrue(conflict.isResolved());
      assert.strictEqual(conflict.getChosenSide(), conflict.getSide(OURS));
      assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(BASE), conflict.getSide(THEIRS)] as Side[]);
      assert.strictEqual(editor.getText(), 'These are your changes\n\nPast the end\n');
    });

    it('resolves a conflict as "theirs"', () => {
      editor.setCursorBufferPosition([3, 3]);
      dispatch('resolve-as-theirs');
      assert.isTrue(conflict.isResolved());
      assert.strictEqual(conflict.getChosenSide(), conflict.getSide(THEIRS));
      assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(OURS), conflict.getSide(BASE)] as Side[]);
      assert.strictEqual(editor.getText(), 'These are my changes\n\nPast the end\n');
    });

    it('resolves a conflict as "base"', () => {
      editor.setCursorBufferPosition([3, 3]);
      dispatch('resolve-as-base');
      assert.isTrue(conflict.isResolved());
      assert.strictEqual(conflict.getChosenSide(), conflict.getSide(BASE));
      assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(OURS), conflict.getSide(THEIRS)] as Side[]);
      assert.strictEqual(editor.getText(), 'These are original texts\n\nPast the end\n');
    });

    it('resolves a conflict as "ours then theirs"', () => {
      editor.setCursorBufferPosition([3, 3]);
      dispatch('resolve-as-ours-then-theirs');
      assert.isTrue(conflict.isResolved());
      assert.strictEqual(editor.getText(), 'These are your changes\nThese are my changes\n\nPast the end\n');
    });

    it('resolves a conflict as "theirs then ours"', () => {
      editor.setCursorBufferPosition([3, 3]);
      dispatch('resolve-as-theirs-then-ours');
      assert.isTrue(conflict.isResolved());
      assert.strictEqual(editor.getText(), 'These are my changes\nThese are your changes\n\nPast the end\n');
    });
  });

  it('cleans up its subscriptions when unmounting', async () => {
    await useFixture('triple-2way-diff.txt');
    unmount();
    editor.destroy();
    assert.isFalse(refreshResolutionProgress.wasCalled);
  });
});
