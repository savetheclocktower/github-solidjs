import { getOwner, Owner } from 'solid-js';

import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import IssueishTooltipItem from '../../lib/items/issueish-tooltip-item';

import { fakeGithub } from '../github-fakes';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

const URL = 'https://github.com/owner/repo/pull/5';

const RESOURCE = {
  __typename: 'PullRequest',
  prState: 'OPEN',
  number: 5,
  title: 'Fix all the things!',
  repository: { name: 'repo', owner: { login: 'owner' } },
  author: { login: 'user', avatarUrl: 'https://avatars.r.us/1' }
};

describe('IssueishTooltipItem', () => {
  let items: IssueishTooltipItem[] = [];

  afterEach(() => {
    for (let item of items.splice(0)) item.destroy();
  });

  /**
   * An item whose owner provides what the tooltip's view needs (a query
   * client and a GitHub client), the way `GithubDotcomMarkdown` passes its
   * own.
   */
  function buildItem(url = URL) {
    let owner: Owner | null = null;
    function Probe() {
      owner = getOwner();
      return null;
    }
    renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <Probe />
      </GithubClientProvider>
    ));
    let item = new IssueishTooltipItem(url, owner);
    items.push(item);
    return item;
  }

  it('renders nothing until its element is asked for', () => {
    let github = fakeGithub();
    buildItem();
    assert.strictEqual(github.requests.length, 0);
  });

  it('shows a spinner while loading', () => {
    fakeGithub();
    let element = buildItem().getElement();
    assert.isNotNull(element.querySelector('.github-Loader'));
  });

  it('queries for the URL and shows the issueish', async () => {
    let github = fakeGithub({
      issueishTooltipItemQuery: () => ({ data: { resource: RESOURCE } })
    });
    let element = buildItem().getElement();
    await waitForCondition(() => !!element.querySelector('.github-IssueishTooltip'), 'the tooltip');
    assert.deepEqual(github.requestsFor('issueishTooltipItemQuery')[0].variables, { issueishUrl: URL });
    assert.strictEqual(element.querySelector('.issueish-title')!.textContent, 'Fix all the things!');
  });

  it('shows a message if the query fails', async () => {
    fakeGithub({
      issueishTooltipItemQuery: () => ({ errors: [{ message: 'nope' }] })
    });
    let element = buildItem().getElement();
    await waitForCondition(
      () => element.textContent === 'Could not load information',
      'the error message'
    );
  });

  it('returns the same element each time', () => {
    fakeGithub();
    let item = buildItem();
    let element = item.getElement();
    assert.strictEqual(item.getElement(), element);
  });

  it('disposes its view on destroy', async () => {
    fakeGithub({
      issueishTooltipItemQuery: () => ({ data: { resource: RESOURCE } })
    });
    let item = buildItem();
    let element = item.getElement();
    document.body.appendChild(element);
    await waitForCondition(() => !!element.querySelector('.github-IssueishTooltip'), 'the tooltip');

    item.destroy();
    assert.isNull(element.parentNode);
    // Asking again builds a fresh view.
    assert.notStrictEqual(item.getElement(), element);
  });
});
