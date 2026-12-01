import GithubTabItem from '../../lib/items/github-tab-item';
import { PACKAGE_NAME } from '../../lib/package-config';

import { assert } from '../helpers';
import { itBehavesLikeABasePaneItem } from './shared-pane-item-behavior';

// Port changes: the item is a plain object now, and its view
// (`GithubTabItemView`) reports the working directory to it, so these test
// the item directly. Dropped: "detects when it has focus" (the item no longer
// has `hasFocus`; nothing asked it).

describe('GithubTabItem', () => {
  it('opens in the right dock with a fixed title and icon', async () => {
    jasmine.useRealClock();
    let sub = atom.workspace.addOpener((uri) =>
      GithubTabItem.matches(uri) ? (new GithubTabItem(uri) as never) : undefined
    );
    try {
      let item = (await atom.workspace.open(GithubTabItem.buildURI())) as GithubTabItem;
      assert.isTrue(item instanceof GithubTabItem);
      assert.include(atom.workspace.getRightDock().getPaneItems(), item);
      assert.strictEqual(item.getURI(), 'atomx-github-solidjs://dock-item/github');
      assert.strictEqual(item.getTitle(), 'GitHub');
      assert.strictEqual(item.getIconName(), 'octoface');
      assert.strictEqual(item.getPreferredWidth(), 400);
      item.destroy();
    } finally {
      sub.dispose();
    }
  });

  it('matches only its own URI', () => {
    assert.isTrue(GithubTabItem.matches(GithubTabItem.buildURI()));
    assert.isFalse(GithubTabItem.matches('atomx-github-solidjs://dock-item/git'));
  });

  it('accesses the working directory path its view sets', () => {
    let item = new GithubTabItem();
    assert.isNull(item.getWorkingDirectory());
    item.setWorkingDirectory('/some/dir');
    assert.strictEqual(item.getWorkingDirectory(), '/some/dir');
  });

  it('serializes itself', () => {
    assert.deepEqual(new GithubTabItem().serialize(), {
      deserializer: `${PACKAGE_NAME}:GithubDockItem`,
      uri: 'atomx-github-solidjs://dock-item/github'
    });
  });

  it('copies itself', () => {
    let item = new GithubTabItem();
    let copy = item.copy();
    assert.notStrictEqual(copy, item);
    assert.strictEqual(copy.getURI(), item.getURI());
  });

  itBehavesLikeABasePaneItem(() => new GithubTabItem());
});
