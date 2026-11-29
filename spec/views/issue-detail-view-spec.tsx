import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import { GHOST_USER } from '../../lib/helpers';
import PeriodicRefresher from '../../lib/periodic-refresher';
import IssueDetailView from '../../lib/views/issue-detail-view';

import { fakeGithub } from '../github-fakes';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof IssueDetailView>;

// Port changes: `isRefreshing` is a prop (the controller owns it) and
// `refresh` returns a promise instead of taking Relay's callback. Auto-refresh
// is off until timeline pagination exists (see the view), so the 5-minute
// interval is configured but not started (the original didn't start it
// either). The timeline loads through its own paged query, faked here.
// Dropped: "records an event" when clicking the link (telemetry removed).

describe('IssueDetailView', () => {
  let github: ReturnType<typeof fakeGithub>;

  beforeEach(() => {
    jasmine.useRealClock();
    github = fakeGithub();
  });

  let repository = (overrides: object = {}) => ({
    __typename: 'Repository',
    id: 'repo0',
    name: 'repo',
    owner: { login: 'user1' },
    ...overrides
  });
  let issue = (overrides: object = {}) => ({
    __typename: 'Issue',
    id: 'issue0',
    url: 'https://github.com/user1/repo/issues/200',
    state: 'CLOSED',
    number: 200,
    title: 'Issue title',
    bodyHTML: '<code>nope</code>',
    author: { login: 'author1', avatarUrl: 'https://avatars3.githubusercontent.com/u/2', url: 'https://github.com/author1' },
    reactionGroups: [],
    viewerCanReact: false,
    ...overrides
  });

  function build(overrides: Partial<Props> = {}) {
    let [props, setProps] = createStore<Props>({
      repository: repository() as never,
      issue: issue() as never,
      isRefreshing: false,
      switchToIssueish: async () => {},
      refresh: async () => {},
      ...overrides
    } as Props);
    let result = renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <IssueDetailView {...props} />
      </GithubClientProvider>
    ));
    let find = <T extends HTMLElement = HTMLElement>(selector: string) => result.container.querySelector<T>(selector);
    let refreshButton = () => find('.github-IssueishDetailView-headerRefreshButton')!;
    return { ...result, setProps, find, refreshButton };
  }

  it('renders issue information', () => {
    let { find } = build();

    let badge = find('.github-IssueishDetailView-headerBadge')!;
    assert.match(badge.textContent!, /closed/i);

    let link = find<HTMLAnchorElement>('a.github-IssueishDetailView-headerLink')!;
    assert.strictEqual(link.textContent, 'user1/repo#200');
    assert.strictEqual(link.getAttribute('href'), 'https://github.com/user1/repo/issues/200');

    // No pull request extras.
    assert.isNull(find('.github-PrStatuses'));
    assert.isNull(find('.github-IssueishDetailView-checkoutButton'));

    let avatarLink = find<HTMLAnchorElement>('.github-IssueishDetailView-avatar')!;
    assert.strictEqual(avatarLink.getAttribute('href'), 'https://github.com/author1');
    let avatar = avatarLink.querySelector('img')!;
    assert.strictEqual(avatar.getAttribute('src'), 'https://avatars3.githubusercontent.com/u/2');
    assert.strictEqual(avatar.getAttribute('title'), 'author1');

    assert.strictEqual(find('.github-IssueishDetailView-title')!.textContent, 'Issue title');
    assert.include(find('.github-DotComMarkdownHtml')!.innerHTML, '<code>nope</code>');
  });

  it('displays ghost author if author is null', () => {
    let { find } = build({ issue: issue({ author: null }) as never });
    assert.strictEqual(find('.github-IssueishDetailView-avatar')!.getAttribute('href'), GHOST_USER.url);
    assert.strictEqual(find('.github-IssueishDetailView-avatarImage')!.getAttribute('src'), GHOST_USER.avatarUrl);
    assert.strictEqual(find('.github-IssueishDetailView-avatarImage')!.getAttribute('alt'), GHOST_USER.login);
  });

  it('renders a placeholder issue body', () => {
    let { find } = build({ issue: issue({ bodyHTML: null }) as never });
    assert.match(find('.github-DotComMarkdownHtml')!.innerHTML, /No description/);
  });

  it('refreshes on click', () => {
    let refresh = jasmine.createSpy('refresh').andReturn(Promise.resolve());
    let { refreshButton, setProps } = build({ refresh });

    fireEvent.click(refreshButton());
    assert.isTrue(refresh.wasCalled);

    setProps({ isRefreshing: true });
    assert.isTrue(refreshButton().classList.contains('refreshing'));
    setProps({ isRefreshing: false });
    assert.isFalse(refreshButton().classList.contains('refreshing'));
  });

  it('reports errors encountered during refresh', async () => {
    let addError = spyOn(atom.notifications, 'addError').andCallThrough();
    let { refreshButton } = build({ refresh: () => Promise.reject(new Error('ouch')) });

    fireEvent.click(refreshButton());

    await waitForCondition(() => addError.wasCalled, 'the error');
    assert.strictEqual(addError.mostRecentCall.args[0], 'Unable to refresh issue details');
  });

  it('disregards a double refresh', () => {
    let refresh = jasmine.createSpy('refresh').andReturn(new Promise(() => {}));
    let { refreshButton, setProps } = build({ refresh });

    fireEvent.click(refreshButton());
    assert.strictEqual(refresh.callCount, 1);
    setProps({ isRefreshing: true });

    fireEvent.click(refreshButton());
    assert.strictEqual(refresh.callCount, 1);

    setProps({ isRefreshing: false });
    fireEvent.click(refreshButton());
    assert.strictEqual(refresh.callCount, 2);
  });

  it('configures the refresher with a 5 minute polling interval', () => {
    let refresher: PeriodicRefresher | undefined;
    spyOn(PeriodicRefresher.prototype, 'refreshNow').andCallFake(function (this: PeriodicRefresher) {
      refresher = this;
    });
    let { refreshButton } = build();
    fireEvent.click(refreshButton());
    assert.strictEqual(refresher!.options.interval(), 5 * 60 * 1000);
  });

  it('destroys its refresher on unmount', () => {
    let destroy = spyOn(PeriodicRefresher.prototype, 'destroy').andCallThrough();
    let { unmount } = build();
    unmount();
    assert.isTrue(destroy.wasCalled);
  });

  describe('the timeline', () => {
    let comment = (n: number) => ({
      cursor: `cursor${n}`,
      node: {
        __typename: 'IssueComment',
        author: { login: `commenter${n}`, avatarUrl: '' },
        bodyHTML: `<p>comment ${n}</p>`,
        createdAt: '2026-01-01T00:00:00Z',
        url: `https://github.com/user1/repo/issues/200#issuecomment-${n}`
      }
    });
    let page = (edges: object[], endCursor: string | null) => ({
      data: {
        resource: {
          __typename: 'Issue',
          url: 'https://github.com/user1/repo/issues/200',
          timelineItems: { pageInfo: { endCursor, hasNextPage: endCursor !== null }, edges }
        }
      }
    });
    let bodies = (container: HTMLElement) =>
      Array.from(container.querySelectorAll('.github-PrTimeline .timeline-item')).map((el) => el.textContent ?? '');

    it("renders the issue's timeline", async () => {
      github.handlers.issueTimelineControllerQuery = () => page([comment(1), comment(2)], null);
      let { container, find } = build();

      await waitForCondition(() => bodies(container).length === 2, 'the timeline');
      assert.include(bodies(container)[0], 'comment 1');
      assert.include(bodies(container)[1], 'comment 2');
      assert.strictEqual(
        github.requestsFor('issueTimelineControllerQuery')[0].variables.url,
        'https://github.com/user1/repo/issues/200'
      );
      assert.isNull(find('.github-PrTimeline-loadMoreButton'));
    });

    it('loads more of the timeline on request', async () => {
      github.handlers.issueTimelineControllerQuery = (vars: { timelineCursor: string | null }) =>
        vars.timelineCursor === null ? page([comment(1)], 'cursor1') : page([comment(2)], null);
      let { container, find } = build();

      await waitForCondition(() => !!find('.github-PrTimeline-loadMoreButton'), 'the Load More button');
      assert.lengthOf(bodies(container), 1);

      fireEvent.click(find('.github-PrTimeline-loadMoreButton')!);

      await waitForCondition(() => bodies(container).length === 2, 'the second page');
      assert.strictEqual(github.requestsFor('issueTimelineControllerQuery')[1].variables.timelineCursor, 'cursor1');
      assert.isNull(find('.github-PrTimeline-loadMoreButton'));
    });
  });
});
