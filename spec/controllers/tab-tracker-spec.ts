import { TabTracker } from '../../lib/controllers/tab-tracker';
import GitTabItem from '../../lib/items/git-tab-item';
import GithubTabItem from '../../lib/items/github-tab-item';
import { assert } from '../helpers';

// Formerly part of RootController's spec.
describe('TabTracker', () => {
  for (let [tabName, uri] of [
    ['git', GitTabItem.buildURI()],
    ['github', GithubTabItem.buildURI()]
  ] as const) {
    describe(`for the ${tabName} tab`, () => {
      let tracker: TabTracker;
      let activate: jasmine.Spy;

      beforeEach(() => {
        tracker = new TabTracker(tabName, { uri, getWorkspace: () => atom.workspace });
        spyOn(tracker, 'focus');
        activate = spyOn(atom.workspace.getCenter().getActivePane(), 'activate').andCallThrough();
      });

      /** Puts the tracker in a state, without a real dock item. */
      let given = ({ rendered = false, visible = false, focused = false }) => {
        spyOn(tracker, 'isRendered').andReturn(rendered);
        spyOn(tracker, 'isVisible').andReturn(visible);
        spyOn(tracker, 'hasFocus').andReturn(focused);
      };

      it('reveals its item by opening its URI', () => {
        let open = spyOn(atom.workspace, 'open').andCallFake(async () => ({}) as never);
        tracker.reveal();
        assert.deepEqual(open.argsForCall, [
          [uri, { searchAllPanes: true, activateItem: true, activatePane: true }]
        ]);
      });

      it('hides its item by URI', () => {
        let hide = spyOn(atom.workspace, 'hide').andReturn(true);
        tracker.hide();
        assert.deepEqual(hide.argsForCall, [[uri]]);
      });

      describe('toggle()', () => {
        let reveal: jasmine.Spy;
        let hide: jasmine.Spy;

        beforeEach(() => {
          reveal = spyOn(tracker, 'reveal').andCallFake(async () => ({}) as never);
          hide = spyOn(tracker, 'hide');
        });

        it('reveals the tab when it is not rendered', async () => {
          given({ rendered: false, visible: false });
          await tracker.toggle();
          assert.equal(reveal.callCount, 1);
          assert.isFalse(hide.wasCalled);
        });

        it('reveals the tab when it is rendered but not visible', async () => {
          given({ rendered: true, visible: false });
          await tracker.toggle();
          assert.equal(reveal.callCount, 1);
        });

        it('hides the tab when it is visible', async () => {
          given({ rendered: true, visible: true });
          await tracker.toggle();
          assert.equal(hide.callCount, 1);
          assert.isFalse(reveal.wasCalled);
        });
      });

      describe('toggleFocus()', () => {
        let reveal: jasmine.Spy;

        beforeEach(() => {
          reveal = spyOn(tracker, 'reveal').andCallFake(async () => ({}) as never);
        });

        it('reveals and focuses the tab when it is closed', async () => {
          given({ rendered: false, visible: false, focused: false });
          await tracker.toggleFocus();
          assert.equal(reveal.callCount, 1);
          assert.isTrue((tracker.focus as jasmine.Spy).wasCalled);
          assert.isFalse(activate.wasCalled);
        });

        it('focuses the tab when it is open but not focused', async () => {
          given({ rendered: true, visible: true, focused: false });
          await tracker.toggleFocus();
          assert.isTrue((tracker.focus as jasmine.Spy).wasCalled);
          assert.isFalse(activate.wasCalled);
        });

        it('returns focus to the workspace center when the tab is focused', async () => {
          given({ rendered: true, visible: true, focused: true });
          await tracker.toggleFocus();
          assert.isFalse((tracker.focus as jasmine.Spy).wasCalled);
          assert.isTrue(activate.wasCalled);
        });
      });

      describe('ensureVisible()', () => {
        let reveal: jasmine.Spy;

        beforeEach(() => {
          reveal = spyOn(tracker, 'reveal').andCallFake(async () => ({}) as never);
        });

        it('reveals the tab when it is closed', async () => {
          given({ rendered: false, visible: false });
          assert.isTrue(await tracker.ensureVisible());
          assert.equal(reveal.callCount, 1);
        });

        it('does nothing when the tab is already visible', async () => {
          given({ rendered: true, visible: true });
          assert.isFalse(await tracker.ensureVisible());
          assert.equal(reveal.callCount, 0);
        });
      });
    });
  }
});
