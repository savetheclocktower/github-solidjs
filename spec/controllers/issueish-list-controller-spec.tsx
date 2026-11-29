import { fireEvent } from '@solidjs/testing-library';

import { MenuContext } from '../../lib/atom/menu-context';
import IssueishListController from '../../lib/controllers/issueish-list-controller';
import Issueish from '../../lib/models/issueish';

import { assert, waitForCondition } from '../helpers';
import { pullRequestResult } from '../issueish-fakes';
import { renderWithPulsar } from '../render';

// Port changes: `openOnGitHub` is reached through the item's "…" menu (a
// fake menu factory), and its failure propagates to the menu's click.
// Dropped: "fires `open-issueish-in-browser` event upon success" (telemetry).

type MenuItem = { label?: string; click?: () => unknown };

describe('IssueishListController', () => {
  let menus: Array<{ items: MenuItem[]; popup: jasmine.Spy }>;
  let fakeMenus = {
    createMenu: () => {
      let menu = { items: [] as MenuItem[], popup: jasmine.createSpy('popup') };
      menus.push(menu);
      return { append: (item: MenuItem) => menu.items.push(item), popup: menu.popup } as unknown as Electron.Menu;
    },
    createMenuItem: (options: MenuItem) => options as unknown as Electron.MenuItem
  };

  beforeEach(() => {
    menus = [];
  });

  function build(props: Partial<Parameters<typeof IssueishListController>[0]> = {}) {
    let { container } = renderWithPulsar(() => (
      <MenuContext.Provider value={fakeMenus}>
        <IssueishListController
          title="title"
          isLoading={false}
          results={[]}
          onOpenIssueish={async () => ({})}
          onOpenReviews={async () => ({})}
          {...props}
        />
      </MenuContext.Provider>
    ));
    let items = () => Array.from(container.querySelectorAll<HTMLElement>('.github-Accordion-listItem'));
    return { container, items };
  }

  it('renders an IssueishListView in a loading state', () => {
    let { container } = build({ isLoading: true });
    assert.isNotNull(container.querySelector('.github-IssueishList-loading'));
  });

  it('renders an IssueishListView in an error state', () => {
    spyOn(console, 'error');
    let { container } = build({ error: new Error('oh no') as never });
    assert.isNotNull(container.querySelector('.github-QueryErrorTile'));
  });

  it('renders an IssueishListView with issueish results', () => {
    let { items } = build({ results: [pullRequestResult({ number: 1, states: null }), pullRequestResult({ number: 2, states: null })] as never, total: 2 });
    assert.deepEqual(
      items().map((i) => i.querySelector('.github-IssueishList-item--number')!.textContent),
      ['#1', '#2']
    );
  });

  it('applies a resultFilter to limit its results', () => {
    let { items } = build({
      results: [pullRequestResult({ number: 1, states: null }), pullRequestResult({ number: 2, states: null })] as never,
      total: 2,
      resultFilter: (issueish: Issueish) => issueish.getNumber() > 1
    });
    assert.deepEqual(
      items().map((i) => i.querySelector('.github-IssueishList-item--number')!.textContent),
      ['#2']
    );
  });

  describe('openOnGitHub', () => {
    let openFromMenu = () => {
      let { items } = build({ results: [pullRequestResult({ number: 2084, states: null })] as never, total: 1 });
      fireEvent.click(items()[0].querySelector('.github-IssueishList-item--menu')!);
      let menu = menus[menus.length - 1];
      return { menu, item: menu.items.find((i) => i.label === 'Open on GitHub')! };
    };

    it('shows the actions menu', () => {
      let { menu } = openFromMenu();
      assert.deepEqual(menu.items.map((i) => i.label), ['See reviews', 'Open on GitHub']);
      assert.isTrue(menu.popup.wasCalled);
    });

    it('calls atom.openExternal with the issueish URL', async () => {
      let openExternal = spyOn(atom, 'openExternal').andReturn(Promise.resolve());
      let { item } = openFromMenu();
      await item.click!();
      await waitForCondition(() => openExternal.wasCalled, 'the open');
      assert.strictEqual(openExternal.mostRecentCall.args[0], 'https://github.com/atom/github/pull/2084');
    });

    it('propagates a failure to open', async () => {
      spyOn(atom, 'openExternal').andReturn(Promise.reject(new Error('oh noes')));
      let { item } = openFromMenu();
      await assert.isRejected(Promise.resolve(item.click!()), /oh noes/);
    });
  });
});
