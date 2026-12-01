import GitTabItem from '../../lib/items/git-tab-item';
import { PACKAGE_NAME } from '../../lib/package-config';
import { COMMIT_EDITOR, COMMIT_PREVIEW_BUTTON } from '../../lib/views/commit-view';
import { RECENT_COMMIT } from '../../lib/views/recent-commits-view';
import { STAGING } from '../../lib/views/staging-view';

import { assert } from '../helpers';
import { itBehavesLikeABasePaneItem } from './shared-pane-item-behavior';

// Port changes: the item is a plain object now, and its view
// (`GitTabItemView`) has its own specs, so these test the item directly.
// Dropped: "forwards all props to the GitTabContainer" (the item has no
// props). "forwards imperative focus manipulation methods to its controller"
// is now: each focus method enters the matching stop of the item's focus
// group, and selecting a staging item asks the registered staging view.

describe('GitTabItem', () => {
  it('opens in the right dock with a fixed title and icon', async () => {
    jasmine.useRealClock();
    let sub = atom.workspace.addOpener((uri) => (GitTabItem.matches(uri) ? (new GitTabItem(uri) as never) : undefined));
    try {
      let item = (await atom.workspace.open(GitTabItem.buildURI())) as GitTabItem;
      assert.isTrue(item instanceof GitTabItem);
      assert.include(atom.workspace.getRightDock().getPaneItems(), item);
      assert.strictEqual(item.getURI(), 'atomx-github-solidjs://dock-item/git');
      assert.strictEqual(item.getTitle(), 'Git');
      assert.strictEqual(item.getIconName(), 'git-commit');
      assert.strictEqual(item.getPreferredWidth(), 400);
      item.destroy();
    } finally {
      sub.dispose();
    }
  });

  it('matches only its own URI', () => {
    assert.isTrue(GitTabItem.matches(GitTabItem.buildURI()));
    assert.isFalse(GitTabItem.matches('atomx-github-solidjs://dock-item/github'));
  });

  it('serializes itself', () => {
    assert.deepEqual(new GitTabItem().serialize(), {
      deserializer: `${PACKAGE_NAME}:GitDockItem`,
      uri: 'atomx-github-solidjs://dock-item/git'
    });
  });

  it('copies itself', () => {
    let item = new GitTabItem();
    let copy = item.copy();
    assert.notStrictEqual(copy, item);
    assert.strictEqual(copy.getURI(), item.getURI());
  });

  it('reports the working directory its view sets', () => {
    let item = new GitTabItem();
    assert.isNull(item.getWorkingDirectory());
    item.setWorkingDirectory('/some/dir');
    assert.strictEqual(item.getWorkingDirectory(), '/some/dir');
  });

  itBehavesLikeABasePaneItem(() => new GitTabItem());

  describe('focus', () => {
    let item: GitTabItem;
    let focus: jasmine.Spy;

    beforeEach(() => {
      item = new GitTabItem();
      focus = spyOn(item.focusGroup, 'focus').andReturn(Promise.resolve(true));
    });

    it('restores focus to the staging view, or else the commit editor, by default', () => {
      item.restoreFocus();
      assert.deepEqual(focus.mostRecentCall.args, [STAGING, COMMIT_EDITOR]);
    });

    it('restores focus to whichever stop had it last', () => {
      item.focusGroup.lastFocusedId = RECENT_COMMIT;
      item.focus();
      assert.deepEqual(focus.mostRecentCall.args, [RECENT_COMMIT, COMMIT_EDITOR]);
    });

    it('restores focus when its root element is focused', () => {
      item.element.dispatchEvent(new FocusEvent('focus'));
      assert.deepEqual(focus.mostRecentCall.args, [STAGING, COMMIT_EDITOR]);
    });

    it('focuses the commit preview button', () => {
      item.focusAndSelectCommitPreviewButton();
      assert.deepEqual(focus.mostRecentCall.args, [COMMIT_PREVIEW_BUTTON]);
    });

    it('focuses the recent commits', () => {
      item.focusAndSelectRecentCommit();
      assert.deepEqual(focus.mostRecentCall.args, [RECENT_COMMIT]);
    });

    it('selects a staging item, then focuses the staging view', () => {
      let quietlySelectItem = jasmine.createSpy('quietlySelectItem').andReturn(true);
      item.registerStagingView({ quietlySelectItem });

      item.focusAndSelectStagingItem('a.txt', 'staged');
      assert.deepEqual(quietlySelectItem.mostRecentCall.args, ['a.txt', 'staged']);
      assert.deepEqual(focus.mostRecentCall.args, [STAGING]);
    });
  });

  describe('the staging view', () => {
    it('answers quietlySelectItem while registered', () => {
      let item = new GitTabItem();
      let quietlySelectItem = jasmine.createSpy('quietlySelectItem').andReturn(true);
      let sub = item.registerStagingView({ quietlySelectItem });

      assert.isTrue(item.quietlySelectItem('a.txt', 'unstaged'));
      assert.deepEqual(quietlySelectItem.mostRecentCall.args, ['a.txt', 'unstaged']);

      sub.dispose();
      assert.isFalse(item.quietlySelectItem('a.txt', 'unstaged'));
      assert.strictEqual(quietlySelectItem.callCount, 1);
    });

    it('returns false when no staging view is registered', () => {
      assert.isFalse(new GitTabItem().quietlySelectItem('a.txt', 'staged'));
    });

    it("doesn't unregister a newer staging view when an older one is disposed", () => {
      let item = new GitTabItem();
      let older = item.registerStagingView({ quietlySelectItem: () => false });
      item.registerStagingView({ quietlySelectItem: () => true });

      older.dispose();
      assert.isTrue(item.quietlySelectItem('a.txt', 'staged'));
    });
  });
});
