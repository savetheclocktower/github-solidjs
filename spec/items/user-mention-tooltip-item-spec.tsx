import { getOwner, Owner } from 'solid-js';

import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import UserMentionTooltipItem from '../../lib/items/user-mention-tooltip-item';

import { fakeGithub } from '../github-fakes';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: `UserMentionTooltipContainer` and its Relay query renderer
// are now one item, which queries GitHub itself. These run it against a fake
// GitHub. Added: loading, errors, an unknown login, the leading "@", and the
// item's element lifecycle.

const USER = {
  __typename: 'User',
  login: 'someone',
  avatarUrl: 'https://avatars.example/someone',
  company: 'Infinity, Ltd.',
  repositories: { totalCount: 5 }
};

const ORGANIZATION = {
  __typename: 'Organization',
  login: 'acme',
  avatarUrl: 'https://avatars.example/acme',
  membersWithRole: { totalCount: 10 },
  repositories: { totalCount: 5 }
};

describe('UserMentionTooltipItem', () => {
  let items: UserMentionTooltipItem[] = [];

  beforeEach(() => {
    jasmine.useRealClock();
  });

  afterEach(() => {
    for (let item of items.splice(0)) item.destroy();
  });

  /** An item whose owner provides a query client and a GitHub client. */
  function buildItem(username = '@someone') {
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
    let item = new UserMentionTooltipItem(username, owner);
    items.push(item);
    return item;
  }

  const spans = (element: HTMLElement) => Array.from(element.querySelectorAll('span')).map((s) => s.textContent);

  it('strips the leading @ from the username', () => {
    assert.strictEqual(buildItem('@someone').username, 'someone');
    assert.strictEqual(buildItem('someone').username, 'someone');
  });

  it('renders nothing until its element is asked for', () => {
    let github = fakeGithub();
    buildItem();
    assert.lengthOf(github.requests, 0);
  });

  it('shows a spinner while loading', () => {
    fakeGithub();
    assert.isNotNull(buildItem().getElement().querySelector('.github-Loader'));
  });

  it('renders information about a User', async () => {
    let github = fakeGithub({
      userMentionTooltipItemQuery: () => ({ data: { repositoryOwner: USER } })
    });
    let element = buildItem('@someone').getElement();
    await waitForCondition(() => !!element.querySelector('.github-UserMentionTooltip'), 'the tooltip');

    assert.deepEqual(github.requestsFor('userMentionTooltipItemQuery')[0].variables, { username: 'someone' });
    assert.strictEqual(element.querySelector('img')!.getAttribute('src'), 'https://avatars.example/someone');
    assert.strictEqual(element.querySelector('strong')!.textContent, 'someone');
    assert.include(spans(element), 'Infinity, Ltd.');
    assert.include(spans(element), '5 repositories');
    assert.notInclude(spans(element).join(' '), 'members');
  });

  it('renders information about an Organization', async () => {
    fakeGithub({
      userMentionTooltipItemQuery: () => ({ data: { repositoryOwner: ORGANIZATION } })
    });
    let element = buildItem('@acme').getElement();
    await waitForCondition(() => !!element.querySelector('.github-UserMentionTooltip'), 'the tooltip');

    assert.strictEqual(element.querySelector('img')!.getAttribute('src'), 'https://avatars.example/acme');
    assert.include(spans(element), '10 members');
    assert.include(spans(element), '5 repositories');
  });

  it('says so when there is no such user or organization', async () => {
    fakeGithub({
      userMentionTooltipItemQuery: () => ({ data: { repositoryOwner: null } })
    });
    let element = buildItem('@nobody').getElement();
    await waitForCondition(() => element.textContent === 'No such user or organization', 'the message');
  });

  it('shows a message if the query fails', async () => {
    fakeGithub({
      userMentionTooltipItemQuery: () => ({ errors: [{ message: 'nope' }] })
    });
    let element = buildItem().getElement();
    await waitForCondition(() => element.textContent === 'Could not load information', 'the error message');
  });

  it('returns the same element each time', () => {
    fakeGithub();
    let item = buildItem();
    assert.strictEqual(item.getElement(), item.getElement());
  });

  it('disposes its view on destroy', () => {
    fakeGithub();
    let item = buildItem();
    let element = item.getElement();
    document.body.appendChild(element);

    item.destroy();
    assert.isNull(element.parentNode);
    // Asking again builds a fresh view.
    assert.notStrictEqual(item.getElement(), element);
  });
});
