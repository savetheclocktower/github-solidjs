import { fireEvent } from '@solidjs/testing-library';

import { MenuContext } from '../../lib/atom/menu-context';
import IssueishSearchesController from '../../lib/controllers/issueish-searches-controller';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import IssueishDetailItem from '../../lib/items/issueish-detail-item';
import ReviewsItem from '../../lib/items/reviews-item';
import Branch from '../../lib/models/branch';
import BranchSet from '../../lib/models/branch-set';
import { getEndpoint } from '../../lib/models/endpoint';
import Remote from '../../lib/models/remote';
import RemoteSet from '../../lib/models/remote-set';

import { fakeGithub } from '../github-fakes';
import { assert, waitForCondition } from '../helpers';
import { pullRequestResult } from '../issueish-fakes';
import { renderWithPulsar } from '../render';

// Port changes: the handlers are reached through the rendered lists (clicking
// an item; "See reviews" in its "…" menu), and `workspace.open` is spied on.
// The "reports an event" halves of the handler cases were dropped (telemetry).

type MenuItem = { label?: string; click?: () => unknown };

describe('IssueishSearchesController', () => {
  let origin = new Remote('origin', 'git@github.com:atom/github.git');
  let menus: MenuItem[][];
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
    menus = [];
  });

  let github: ReturnType<typeof fakeGithub>;
  function build() {
    github = fakeGithub({
      currentPullRequestContainerQuery: () => ({ data: { repository: { ref: { associatedPullRequests: { totalCount: 0, nodes: [] } } } } }),
      issueishSearchContainerQuery: () => ({ data: { search: { issueCount: 1, nodes: [pullRequestResult({ number: 123, states: null })] } } })
    });
    let upstream = Branch.createRemoteTracking('origin/master', 'origin', 'refs/heads/master');
    let { container } = renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <MenuContext.Provider value={fakeMenus}>
          <IssueishSearchesController
            token="good-token"
            endpoint={getEndpoint('github.com')}
            repository={{ id: 'repo0', defaultBranchRef: { prefix: 'refs/heads/', name: 'master' } }}
            workingDirectory="/some/dir"
            remote={origin}
            remotes={new RemoteSet([origin])}
            branches={new BranchSet([new Branch('master', upstream, upstream, true)] as never)}
            aheadCount={0}
            pushInProgress={false}
            onCreatePr={() => {}}
          />
        </MenuContext.Provider>
      </GithubClientProvider>
    ));
    let lists = () => Array.from(container.querySelectorAll<HTMLElement>('.github-Accordion'));
    let searchItem = () => lists()[1]?.querySelector<HTMLElement>('.github-Accordion-listItem') ?? null;
    return { container, lists, searchItem };
  }

  it('renders a CurrentPullRequestContainer', async () => {
    let { lists } = build();
    await waitForCondition(() => lists().length > 0, 'the lists');
    assert.strictEqual(lists()[0].querySelector('.github-Accordion--leftTitle')!.textContent, 'Checked out pull request');
    await waitForCondition(() => github.requestsFor('currentPullRequestContainerQuery').length > 0, 'its query');
    assert.strictEqual(github.requestsFor('currentPullRequestContainerQuery')[0].variables.headOwner, 'atom');
  });

  it('renders an IssueishSearchContainer for each Search', async () => {
    let { lists } = build();
    await waitForCondition(() => lists().length === 2, 'the lists');
    assert.strictEqual(lists()[1].querySelector('.github-Accordion--leftTitle')!.textContent, 'Open pull requests');
    await waitForCondition(() => github.requestsFor('issueishSearchContainerQuery').length > 0, 'its query');
    assert.include(String(github.requestsFor('issueishSearchContainerQuery')[0].variables.searchQuery), 'repo:atom/github');
  });

  it('passes a handler to open an issueish pane', async () => {
    let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve({}) as never);
    let { searchItem } = build();
    await waitForCondition(() => !!searchItem(), 'a result');
    fireEvent.click(searchItem()!);
    assert.deepEqual(open.mostRecentCall.args, [
      IssueishDetailItem.buildURI({ host: 'github.com', owner: 'atom', repo: 'github', number: 123, workdir: '/some/dir' }),
      { pending: true, searchAllPanes: true }
    ]);
  });

  it('passes a handler to open reviews', async () => {
    let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve({}) as never);
    let { searchItem } = build();
    await waitForCondition(() => !!searchItem(), 'a result');
    fireEvent.click(searchItem()!.querySelector('.github-IssueishList-item--menu')!);
    menus[menus.length - 1].find((i) => i.label === 'See reviews')!.click!();
    assert.strictEqual(
      open.mostRecentCall.args[0],
      ReviewsItem.buildURI({ host: 'github.com', owner: 'atom', repo: 'github', number: '123', workdir: '/some/dir' })
    );
  });
});
