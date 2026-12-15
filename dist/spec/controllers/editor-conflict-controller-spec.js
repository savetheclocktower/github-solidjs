'use strict';

var index = require('../../index.js');
var path = require('path');
var lib_helpers = require('../../helpers.js');
var lib_atom_menuContext = require('../../lib/atom/menu-context.js');
var lib_controllers_editorConflictController = require('../../lib/controllers/editor-conflict-controller.js');
var lib_models_conflicts_conflict = require('../../lib/models/conflicts/conflict.js');
var lib_models_conflicts_resolutionProgress = require('../../lib/models/conflicts/resolution-progress.js');
var lib_models_conflicts_source = require('../../lib/models/conflicts/source.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../../lib/models/author.js');
require('@electron/remote');
require('../../web.js');
require('../../compare-sets.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/controllers/conflict-controller.js');
require('../../lib/atom/decoration.js');
require('../../index2.js');
require('../../lib/atom/atom-text-editor.js');
require('../../marker.js');
require('../../lib/atom/octicon.js');
require('../../lib/models/conflicts/banner.js');
require('../../lib/models/conflicts/marker-tools.js');
require('../../lib/models/conflicts/parser/index.js');
require('../../lib/models/conflicts/position.js');
require('../../lib/models/conflicts/parser/noop-visitor.js');
require('../../lib/models/conflicts/parser/adapter.js');
require('../../lib/models/conflicts/separator.js');
require('../../lib/models/conflicts/side.js');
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
require('../../console.js');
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
describe('EditorConflictController', () => {
  let editor;
  let editorView;
  let resolutionProgress;
  let refreshResolutionProgress;
  let fixtureFile;
  /** Every set of conflicts the controller parsed, newest last. */
  let parsed;
  let menus;
  let unmount;
  let fakeMenus = {
    createMenu: () => {
      let items = [];
      menus.push(items);
      return {
        append: item => items.push(item),
        popup: () => {}
      };
    },
    createMenuItem: options => options
  };
  beforeEach(() => {
    jasmine.useRealClock();
    refreshResolutionProgress = jasmine.createSpy('refreshResolutionProgress');
    resolutionProgress = new lib_models_conflicts_resolutionProgress();
    parsed = [];
    menus = [];
    let allFromEditor = lib_models_conflicts_conflict.default.allFromEditor.bind(lib_models_conflicts_conflict.default);
    spyOn(lib_models_conflicts_conflict.default, 'allFromEditor').andCallFake((...args) => {
      let result = allFromEditor(...args);
      parsed.push(Array.from(result));
      return result;
    });
  });
  async function useFixture(fixtureName, {
    isRebase = false,
    withEditor
  } = {}) {
    let tempDir = lib_helpers.temp.mkdirSync('conflict-fixture-');
    fixtureFile = path.join(tempDir, fixtureName);
    await index.fs.copy(spec_helpers.getFixturePath('conflict-marker-examples', fixtureName), fixtureFile);
    editor = await atom.workspace.open(fixtureFile);
    withEditor?.(editor);
    editorView = atom.views.getView(editor);
    ({
      unmount
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_menuContext.MenuContext.Provider, {
      value: fakeMenus,
      get children() {
        return solid.createComponent(lib_controllers_editorConflictController, {
          editor: editor,
          resolutionProgress: resolutionProgress,
          refreshResolutionProgress: refreshResolutionProgress,
          isRebase: isRebase
        });
      }
    })));
  }
  let textFromSide = side => editor.getTextInBufferRange(side.getMarker().getBufferRange());
  let dispatch = name => atom.commands.dispatch(editorView, lib_packageConfig.commandName(name));
  /** How many ConflictControllers are showing an unresolved conflict. */
  let controllerCount = () => editor.getLineDecorations({
    class: lib_models_conflicts_source.OURS.getBannerCSSClass()
  }).length;
  let conflicts = () => parsed[parsed.length - 1];
  /**
   * Opens the "…" menu on the `index`th unresolved conflict (from its first
   * side's block) and returns the menu's items.
   */
  function openMenu(index) {
    // Each side of each conflict has a block decoration with its controls.
    let blocks = editor.getDecorations({
      type: 'block'
    }).map(d => ({
      row: d.getMarker().getStartBufferPosition().row,
      item: d.getProperties().item
    })).filter(({
      item
    }) => item?.querySelector('.icon-ellipses')).sort((x, y) => x.row - y.row);
    let sidesPerConflict = blocks.length / conflicts().filter(c => !c.isResolved()).length;
    let before = menus.length;
    // Octicon's click handler is delegated to the document, so the block must
    // be in it. (In the app it is, inside the editor; specs don't draw one.)
    let {
      item
    } = blocks[index * sidesPerConflict];
    document.body.appendChild(item);
    try {
      item.querySelector('.icon-ellipses').dispatchEvent(new MouseEvent('click', {
        bubbles: true
      }));
    } finally {
      item.remove();
    }
    spec_helpers.assert.strictEqual(menus.length, before + 1, 'a menu opened');
    return menus[menus.length - 1];
  }
  it('scrolls the first conflict into view', async () => {
    let scroll;
    await useFixture('triple-2way-diff.txt', {
      withEditor(e) {
        scroll = spyOn(e, 'scrollToBufferPosition');
      }
    });
    spec_helpers.assert.isTrue(scroll.wasCalled);
    spec_helpers.assert.isTrue(scroll.mostRecentCall.args[0].isEqual([4, 0]));
    spec_helpers.assert.deepEqual(scroll.mostRecentCall.args[1], {
      center: true
    });
  });
  describe('on a file with 2-way diff markers', () => {
    beforeEach(async () => {
      await useFixture('triple-2way-diff.txt');
    });
    it('creates a Conflict from each conflict marker', () => {
      let [c0, c1, c2] = conflicts();
      spec_helpers.assert.lengthOf(conflicts(), 3);
      spec_helpers.assert.strictEqual(textFromSide(c0.getSide(lib_models_conflicts_source.OURS)), 'My changes\nMulti-line even\n');
      spec_helpers.assert.strictEqual(textFromSide(c0.getSeparator()), '=======\n');
      spec_helpers.assert.strictEqual(textFromSide(c0.getSide(lib_models_conflicts_source.THEIRS)), 'Your changes\n');
      spec_helpers.assert.strictEqual(textFromSide(c1.getSide(lib_models_conflicts_source.OURS)), 'My middle changes\n');
      spec_helpers.assert.strictEqual(textFromSide(c1.getSeparator()), '=======\n');
      spec_helpers.assert.strictEqual(textFromSide(c1.getSide(lib_models_conflicts_source.THEIRS)), 'Your middle changes\n');
      spec_helpers.assert.strictEqual(textFromSide(c2.getSide(lib_models_conflicts_source.OURS)), 'More of my changes\n');
      spec_helpers.assert.strictEqual(textFromSide(c2.getSeparator()), '=======\n');
      spec_helpers.assert.strictEqual(textFromSide(c2.getSide(lib_models_conflicts_source.THEIRS)), '');
    });
    it('renders a ConflictController for each Conflict', () => {
      spec_helpers.assert.strictEqual(controllerCount(), 3);
    });
    it('reports the unresolved conflict count on render', () => {
      spec_helpers.assert.strictEqual(resolutionProgress.getRemaining(editor.getPath()), 3);
    });
    it('resolves a conflict as "ours"', () => {
      let conflict = conflicts()[1];
      spec_helpers.assert.isFalse(conflict.isResolved());
      editor.setCursorBufferPosition([16, 6]); // On "Your middle changes"
      dispatch('resolve-as-ours');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.strictEqual(conflict.getChosenSide(), conflict.getSide(lib_models_conflicts_source.OURS));
      spec_helpers.assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(lib_models_conflicts_source.THEIRS)]);
      spec_helpers.assert.include(editor.getText(), 'Text in between 0 and 1.\n\nMy middle changes\n\nText in between 1 and 2.');
    });
    it('resolves a conflict as "theirs"', () => {
      let conflict = conflicts()[1];
      editor.setCursorBufferPosition([14, 1]); // On "My middle changes"
      dispatch('resolve-as-theirs');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.strictEqual(conflict.getChosenSide(), conflict.getSide(lib_models_conflicts_source.THEIRS));
      spec_helpers.assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(lib_models_conflicts_source.OURS)]);
      spec_helpers.assert.include(editor.getText(), 'Text in between 0 and 1.\n\nYour middle changes\n\nText in between 1 and 2.');
    });
    it('resolves a conflict as current', () => {
      let conflict = conflicts()[1];
      editor.setCursorBufferPosition([14, 1]); // On "My middle changes"
      dispatch('resolve-as-current');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.strictEqual(conflict.getChosenSide(), conflict.getSide(lib_models_conflicts_source.OURS));
      spec_helpers.assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(lib_models_conflicts_source.THEIRS)]);
      spec_helpers.assert.include(editor.getText(), 'Text in between 0 and 1.\n\nMy middle changes\n\nText in between 1 and 2.');
    });
    it('resolves multiple conflicts as current', () => {
      let [c0, c1, c2] = conflicts();
      editor.setCursorBufferPosition([14, 1]); // On "My middle changes"
      editor.addCursorAtBufferPosition([24, 3]); // On "More of your changes"
      dispatch('resolve-as-current');
      spec_helpers.assert.isFalse(c0.isResolved());
      spec_helpers.assert.isTrue(c1.isResolved());
      spec_helpers.assert.strictEqual(c1.getChosenSide(), c1.getSide(lib_models_conflicts_source.OURS));
      spec_helpers.assert.isTrue(c2.isResolved());
      spec_helpers.assert.strictEqual(c2.getChosenSide(), c2.getSide(lib_models_conflicts_source.THEIRS));
    });
    it('resolves multiple conflicts as "ours"', () => {
      let [c0, c1, c2] = conflicts();
      editor.setCursorBufferPosition([8, 3]); // On "Your changes"
      editor.addCursorAtBufferPosition([11, 2]); // On "Text in between 0 and 1."
      editor.addCursorAtBufferPosition([14, 5]); // On "My middle changes"
      editor.addCursorAtBufferPosition([15, 0]); // On "======="
      dispatch('resolve-as-ours');
      spec_helpers.assert.isTrue(c0.isResolved());
      spec_helpers.assert.strictEqual(c0.getChosenSide(), c0.getSide(lib_models_conflicts_source.OURS));
      spec_helpers.assert.deepEqual(c0.getUnchosenSides(), [c0.getSide(lib_models_conflicts_source.THEIRS)]);
      spec_helpers.assert.isTrue(c1.isResolved());
      spec_helpers.assert.strictEqual(c1.getChosenSide(), c1.getSide(lib_models_conflicts_source.OURS));
      spec_helpers.assert.deepEqual(c1.getUnchosenSides(), [c1.getSide(lib_models_conflicts_source.THEIRS)]);
      spec_helpers.assert.isFalse(c2.isResolved());
    });
    it('resolves multiple conflicts as "theirs"', () => {
      let [c0, c1, c2] = conflicts();
      editor.setCursorBufferPosition([8, 3]); // On "Your changes"
      editor.addCursorAtBufferPosition([11, 2]); // On "Text in between 0 and 1."
      editor.addCursorAtBufferPosition([22, 5]); // On "More of my changes"
      dispatch('resolve-as-theirs');
      spec_helpers.assert.isTrue(c0.isResolved());
      spec_helpers.assert.strictEqual(c0.getChosenSide(), c0.getSide(lib_models_conflicts_source.THEIRS));
      spec_helpers.assert.deepEqual(c0.getUnchosenSides(), [c0.getSide(lib_models_conflicts_source.OURS)]);
      spec_helpers.assert.isFalse(c1.isResolved());
      spec_helpers.assert.isTrue(c2.isResolved());
      spec_helpers.assert.strictEqual(c2.getChosenSide(), c2.getSide(lib_models_conflicts_source.THEIRS));
      spec_helpers.assert.deepEqual(c2.getUnchosenSides(), [c2.getSide(lib_models_conflicts_source.OURS)]);
    });
    it('disregards conflicts with cursors on both sides', () => {
      let [c0, c1, c2] = conflicts();
      editor.setCursorBufferPosition([6, 3]); // On "Multi-line even"
      editor.addCursorAtBufferPosition([14, 1]); // On "My middle changes"
      editor.addCursorAtBufferPosition([16, 0]); // On "Your middle changes"
      dispatch('resolve-as-current');
      spec_helpers.assert.isTrue(c0.isResolved());
      spec_helpers.assert.strictEqual(c0.getChosenSide(), c0.getSide(lib_models_conflicts_source.OURS));
      spec_helpers.assert.isFalse(c1.isResolved());
      spec_helpers.assert.isFalse(c2.isResolved());
    });
    it('resolves a conflict as "ours then theirs"', () => {
      let conflict = conflicts()[1];
      editor.setCursorBufferPosition([14, 1]); // On "My middle changes"
      dispatch('resolve-as-ours-then-theirs');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.include(editor.getText(), 'Text in between 0 and 1.\n\nMy middle changes\nYour middle changes\n\nText in between 1 and 2.');
    });
    it('resolves a conflict as "theirs then ours"', () => {
      let conflict = conflicts()[1];
      editor.setCursorBufferPosition([14, 1]); // On "My middle changes"
      dispatch('resolve-as-theirs-then-ours');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.include(editor.getText(), 'Text in between 0 and 1.\n\nYour middle changes\nMy middle changes\n\nText in between 1 and 2.');
    });
    it('resolves a conflict as custom text', () => {
      let conflict = conflicts()[1];
      editor.setTextInBufferRange(conflict.getSide(lib_models_conflicts_source.OURS).getMarker().getBufferRange(), 'Actually it should be this\n');
      editor.setCursorBufferPosition([16, 6]); // On "Your middle changes"
      dispatch('resolve-as-ours');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.strictEqual(conflict.getChosenSide(), conflict.getSide(lib_models_conflicts_source.OURS));
      spec_helpers.assert.include(editor.getText(), 'Text in between 0 and 1.\n\nActually it should be this\n\nText in between 1 and 2.');
    });
    it('reverts modified text within a conflict', () => {
      let conflict = conflicts()[1];
      editor.setTextInBufferRange(conflict.getSide(lib_models_conflicts_source.OURS).getMarker().getBufferRange(), 'Actually it should be this\n');
      editor.setCursorBufferPosition([14, 3]); // On "Actually it should be this"
      dispatch('revert-conflict-modifications');
      spec_helpers.assert.isFalse(conflict.getSide(lib_models_conflicts_source.OURS).isModified());
      spec_helpers.assert.include(editor.getText(), 'Text in between 0 and 1.\n\n<<<<<<< HEAD\nMy middle changes\n=======\nYour middle changes\n>>>>>>> other-branch\n\nText in between 1 and 2.');
    });
    it('preserves a modified side banner', () => {
      let conflict = conflicts()[1];
      editor.setTextInBufferRange(conflict.getSide(lib_models_conflicts_source.OURS).getBannerMarker().getBufferRange(), '>>>>>>> Changed this myself\n');
      spec_helpers.assert.isTrue(conflict.getSide(lib_models_conflicts_source.OURS).isBannerModified());
      editor.setCursorBufferPosition([16, 6]); // On "Your middle changes"
      dispatch('resolve-as-ours');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.strictEqual(conflict.getChosenSide(), conflict.getSide(lib_models_conflicts_source.OURS));
      spec_helpers.assert.include(editor.getText(), 'Text in between 0 and 1.\n\n>>>>>>> Changed this myself\nMy middle changes\n\nText in between 1 and 2.');
    });
    it('preserves a modified separator', () => {
      let conflict = conflicts()[1];
      editor.setTextInBufferRange(conflict.getSeparator().getMarker().getBufferRange(), '==== hooray ====\n');
      spec_helpers.assert.isTrue(conflict.getSeparator().isModified());
      editor.setCursorBufferPosition([16, 6]); // On "Your middle changes"
      dispatch('resolve-as-ours');
      spec_helpers.assert.include(editor.getText(), 'Text in between 0 and 1.\n\nMy middle changes\n==== hooray ====\n\nText in between 1 and 2.');
    });
    it('reports resolution progress', () => {
      spec_helpers.assert.strictEqual(resolutionProgress.getRemaining(editor.getPath()), 3);
      editor.setCursorBufferPosition([16, 6]); // On "Your middle changes"
      dispatch('resolve-as-ours');
      spec_helpers.assert.strictEqual(resolutionProgress.getRemaining(editor.getPath()), 2);
    });
    it('dismisses a conflict for manual resolution', () => {
      spec_helpers.assert.strictEqual(resolutionProgress.getRemaining(editor.getPath()), 3);
      editor.setCursorBufferPosition([16, 6]); // On "Your middle changes"
      dispatch('dismiss-conflict');
      spec_helpers.assert.strictEqual(resolutionProgress.getRemaining(editor.getPath()), 2);
      spec_helpers.assert.include(editor.getText(), 'Text in between 0 and 1.\n\n<<<<<<< HEAD\nMy middle changes\n=======\nYour middle changes\n>>>>>>> other-branch\n\nText in between 1 and 2.');
      spec_helpers.assert.strictEqual(controllerCount(), 2);
    });
    it('refreshes conflict markers on buffer reload', async () => {
      await index.fs.writeFile(fixtureFile, onlyTwoMarkers);
      await spec_helpers.waitForCondition(() => conflicts().length === 2, 'the reparse');
      await spec_helpers.waitForCondition(() => controllerCount() === 2, 'two controllers');
      spec_helpers.assert.strictEqual(resolutionProgress.getRemaining(fixtureFile), 2);
    });
    it('triggers an offline resolution progress refresh when the editor is closed', async () => {
      editor.setCursorBufferPosition([16, 6]); // On "Your middle changes"
      dispatch('resolve-as-ours');
      editor.destroy();
      await spec_helpers.waitForCondition(() => refreshResolutionProgress.wasCalled, 'the refresh');
      spec_helpers.assert.strictEqual(refreshResolutionProgress.mostRecentCall.args[0], fixtureFile);
    });
    it('performs a resolution from the context menu', () => {
      let conflict = conflicts()[1];
      spec_helpers.assert.isFalse(conflict.isResolved());
      let items = openMenu(1);
      items.find(item => item.label === 'Resolve as Ours').click();
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.strictEqual(conflict.getChosenSide(), conflict.getSide(lib_models_conflicts_source.OURS));
    });
    it('dismisses a conflict from the context menu', () => {
      let items = openMenu(2);
      items.find(item => item.label === 'Dismiss').click();
      spec_helpers.assert.strictEqual(controllerCount(), 2);
      // The dismissed conflict is the last one; the first two still show.
      spec_helpers.assert.isFalse(conflicts()[2].isResolved());
    });
  });
  describe('on a file with 3-way diff markers', () => {
    let conflict;
    beforeEach(async () => {
      await useFixture('single-3way-diff.txt');
      conflict = conflicts()[0];
    });
    it('creates a conflict controller for each conflict', () => {
      spec_helpers.assert.lengthOf(conflicts(), 1);
      spec_helpers.assert.strictEqual(textFromSide(conflict.getSide(lib_models_conflicts_source.BASE)), 'These are original texts\n');
    });
    it('resolves a conflict as "ours"', () => {
      editor.setCursorBufferPosition([3, 4]); // On "These are original texts"
      dispatch('resolve-as-ours');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.strictEqual(conflict.getChosenSide(), conflict.getSide(lib_models_conflicts_source.OURS));
      spec_helpers.assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(lib_models_conflicts_source.BASE), conflict.getSide(lib_models_conflicts_source.THEIRS)]);
      spec_helpers.assert.include(editor.getText(), 'These are my changes\n\nPast the end\n');
    });
    it('resolves a conflict as "theirs"', () => {
      editor.setCursorBufferPosition([3, 4]); // On "These are original texts"
      dispatch('resolve-as-theirs');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.strictEqual(conflict.getChosenSide(), conflict.getSide(lib_models_conflicts_source.THEIRS));
      spec_helpers.assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(lib_models_conflicts_source.OURS), conflict.getSide(lib_models_conflicts_source.BASE)]);
      spec_helpers.assert.include(editor.getText(), 'These are your changes\n\nPast the end\n');
    });
    it('resolves a conflict as "base"', () => {
      editor.setCursorBufferPosition([1, 0]); // On "These are my changes"
      dispatch('resolve-as-base');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.strictEqual(conflict.getChosenSide(), conflict.getSide(lib_models_conflicts_source.BASE));
      spec_helpers.assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(lib_models_conflicts_source.OURS), conflict.getSide(lib_models_conflicts_source.THEIRS)]);
      spec_helpers.assert.include(editor.getText(), 'These are original texts\n\nPast the end\n');
    });
    it('resolves a conflict as "ours then theirs"', () => {
      editor.setCursorBufferPosition([3, 4]); // On "These are original texts"
      dispatch('resolve-as-ours-then-theirs');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.include(editor.getText(), 'These are my changes\nThese are your changes\n\nPast the end\n');
    });
    it('resolves a conflict as "theirs then ours"', () => {
      editor.setCursorBufferPosition([3, 4]); // On "These are original texts"
      dispatch('resolve-as-theirs-then-ours');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.include(editor.getText(), 'These are your changes\nThese are my changes\n\nPast the end\n');
    });
  });
  describe('while rebasing', () => {
    let conflict;
    beforeEach(async () => {
      await useFixture('single-3way-diff.txt', {
        isRebase: true
      });
      conflict = conflicts()[0];
    });
    it('resolves a conflict as "ours"', () => {
      editor.setCursorBufferPosition([3, 3]); // On "these are original texts"
      dispatch('resolve-as-ours');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.strictEqual(conflict.getChosenSide(), conflict.getSide(lib_models_conflicts_source.OURS));
      spec_helpers.assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(lib_models_conflicts_source.BASE), conflict.getSide(lib_models_conflicts_source.THEIRS)]);
      spec_helpers.assert.strictEqual(editor.getText(), 'These are your changes\n\nPast the end\n');
    });
    it('resolves a conflict as "theirs"', () => {
      editor.setCursorBufferPosition([3, 3]);
      dispatch('resolve-as-theirs');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.strictEqual(conflict.getChosenSide(), conflict.getSide(lib_models_conflicts_source.THEIRS));
      spec_helpers.assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(lib_models_conflicts_source.OURS), conflict.getSide(lib_models_conflicts_source.BASE)]);
      spec_helpers.assert.strictEqual(editor.getText(), 'These are my changes\n\nPast the end\n');
    });
    it('resolves a conflict as "base"', () => {
      editor.setCursorBufferPosition([3, 3]);
      dispatch('resolve-as-base');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.strictEqual(conflict.getChosenSide(), conflict.getSide(lib_models_conflicts_source.BASE));
      spec_helpers.assert.deepEqual(conflict.getUnchosenSides(), [conflict.getSide(lib_models_conflicts_source.OURS), conflict.getSide(lib_models_conflicts_source.THEIRS)]);
      spec_helpers.assert.strictEqual(editor.getText(), 'These are original texts\n\nPast the end\n');
    });
    it('resolves a conflict as "ours then theirs"', () => {
      editor.setCursorBufferPosition([3, 3]);
      dispatch('resolve-as-ours-then-theirs');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.strictEqual(editor.getText(), 'These are your changes\nThese are my changes\n\nPast the end\n');
    });
    it('resolves a conflict as "theirs then ours"', () => {
      editor.setCursorBufferPosition([3, 3]);
      dispatch('resolve-as-theirs-then-ours');
      spec_helpers.assert.isTrue(conflict.isResolved());
      spec_helpers.assert.strictEqual(editor.getText(), 'These are my changes\nThese are your changes\n\nPast the end\n');
    });
  });
  it('cleans up its subscriptions when unmounting', async () => {
    await useFixture('triple-2way-diff.txt');
    unmount();
    editor.destroy();
    spec_helpers.assert.isFalse(refreshResolutionProgress.wasCalled);
  });
});
