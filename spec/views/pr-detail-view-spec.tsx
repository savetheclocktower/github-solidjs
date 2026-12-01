import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import { CHECKOUT_STATES } from '../../lib/controllers/pr-checkout-controller';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import { GHOST_USER } from '../../lib/helpers';
import { SubTab } from '../../lib/items/issueish-detail-item';
import EnableableOperation from '../../lib/models/enableable-operation';
import { getEndpoint } from '../../lib/models/endpoint';
import PeriodicRefresher from '../../lib/periodic-refresher';
import PullRequestDetailView from '../../lib/views/pr-detail-view';

import { fakeGithub } from '../github-fakes';
import { assert, buildRepository, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';
import { page } from '../review-fakes';

type Props = ComponentProps<typeof PullRequestDetailView>;

// Port changes: what the original read from child components' props is read
// from the DOM, or (for the commits tab's `onBranch`) from the checkout state
// the view derives. `isRefreshing` is a prop and `refresh` returns a promise.
// Auto-refresh is off until pagination exists, so the 5-minute interval is
// configured but not started. Dropped: the `metrics` block (telemetry).

describe('PullRequestDetailView', () => {
  beforeEach(() => {
    jasmine.useRealClock();
    fakeGithub();
  });

  let repository = (overrides: object = {}) => ({
    __typename: 'Repository',
    id: 'repo0',
    name: 'repo',
    owner: { login: 'user0' },
    ...overrides
  });
  let pullRequest = (overrides: object = {}) => ({
    __typename: 'PullRequest',
    id: 'pr0',
    url: 'https://github.com/user0/repo/pull/100',
    isCrossRepository: false,
    changedFiles: 22,
    state: 'MERGED',
    number: 100,
    title: 'PR title',
    bodyHTML: '<code>stuff</code>',
    baseRefName: 'master',
    headRefName: 'tt/heck-yes',
    countedCommits: { totalCount: 11 },
    author: { login: 'author0', avatarUrl: 'https://avatars3.githubusercontent.com/u/1', url: 'https://github.com/author0' },
    commits: page([]),
    recentCommits: { edges: [] },
    reactionGroups: [],
    viewerCanReact: false,
    ...overrides
  });

  let notCheckedOut = () => new EnableableOperation(async () => {});
  let checkedOut = () => notCheckedOut().disable(CHECKOUT_STATES.CURRENT, 'Current');

  async function build(overrides: Partial<Props> = {}) {
    let localRepository = await buildRepository(await cloneRepository());
    let noop = async () => ({});
    let [props, setProps] = createStore<Props>({
      repository: repository() as never,
      pullRequest: pullRequest() as never,
      localRepository,
      checkoutOperation: checkedOut(),
      workdirPath: localRepository.getWorkingDirectoryPath()!,
      reviewCommentsLoading: false,
      reviewCommentsTotalCount: 0,
      reviewCommentsResolvedCount: 0,
      reviewCommentThreads: [],
      endpoint: getEndpoint('github.com'),
      openCommit: noop,
      openReviews: noop,
      switchToIssueish: async () => {},
      destroy: () => {},
      refresh: async () => {},
      isRefreshing: false,
      itemType: 'IssueishDetailItem',
      refEditor: () => {},
      selectedTab: SubTab.OVERVIEW,
      onTabSelected: () => {},
      onOpenFilesTab: () => {},
      ...overrides
    } as Props);
    let result = renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <PullRequestDetailView {...props} />
      </GithubClientProvider>
    ));
    let find = <T extends HTMLElement = HTMLElement>(selector: string) => result.container.querySelector<T>(selector);
    let findAll = <T extends HTMLElement = HTMLElement>(selector: string) =>
      Array.from(result.container.querySelectorAll<T>(selector));
    let refreshButton = () => find('.github-IssueishDetailView-headerRefreshButton')!;
    return { ...result, setProps, find, findAll, refreshButton };
  }

  it('renders pull request information', async () => {
    let { find } = await build();

    assert.match(find('.github-IssueishDetailView-headerBadge')!.textContent!, /merged/i);
    let link = find('a.github-IssueishDetailView-headerLink')!;
    assert.strictEqual(link.textContent, 'user0/repo#100');
    assert.strictEqual(link.getAttribute('href'), 'https://github.com/user0/repo/pull/100');
    assert.isNotNull(find('.github-IssueishDetailView-checkoutButton'));
    assert.isNotNull(find('.github-IssueishDetailView-headerStatus'));

    let avatarLink = find('.github-IssueishDetailView-avatar')!;
    assert.strictEqual(avatarLink.getAttribute('href'), 'https://github.com/author0');
    assert.strictEqual(avatarLink.querySelector('img')!.getAttribute('src'), 'https://avatars3.githubusercontent.com/u/1');
    assert.strictEqual(avatarLink.querySelector('img')!.getAttribute('title'), 'author0');

    assert.strictEqual(find('.github-IssueishDetailView-title')!.textContent, 'PR title');
    assert.include(find('.github-IssueishDetailView-overview .github-DotComMarkdownHtml')!.innerHTML, '<code>stuff</code>');
    assert.strictEqual(find('.github-IssueishDetailView-baseRefName')!.textContent, 'master');
    assert.strictEqual(find('.github-IssueishDetailView-headRefName')!.textContent, 'tt/heck-yes');
  });

  it('renders ghost user if author is null', async () => {
    let { find } = await build({ pullRequest: pullRequest({ author: null }) as never });
    assert.strictEqual(find('.github-IssueishDetailView-avatar')!.getAttribute('href'), GHOST_USER.url);
    assert.strictEqual(find('.github-IssueishDetailView-avatarImage')!.getAttribute('src'), GHOST_USER.avatarUrl);
    assert.strictEqual(find('.github-IssueishDetailView-avatarImage')!.getAttribute('alt'), GHOST_USER.login);
  });

  it('renders footer and passes review thread props through', async () => {
    let openReviews = jasmine.createSpy('openReviews').andReturn(Promise.resolve({}));
    let { find } = await build({
      reviewCommentsLoading: false,
      reviewCommentsTotalCount: 10,
      reviewCommentsResolvedCount: 5,
      openReviews
    });
    assert.strictEqual(find('.github-ReviewsFooterView-commentsResolved')!.textContent, '5');
    assert.strictEqual(find('.github-ReviewsFooterView-totalComments')!.textContent, '10');
    fireEvent.click(find('.github-ReviewsFooterView-openReviewsButton')!);
    assert.isTrue(openReviews.wasCalled);
  });

  it('renders tabs', async () => {
    let { findAll } = await build();
    let tabs = findAll('.github-tab');
    assert.deepEqual(
      tabs.map((t) => t.textContent!.replace(/\d+$/, '').trim()),
      ['Overview', 'Build Status', 'Commits', 'Files']
    );
    assert.deepEqual(
      tabs.map((t) => t.querySelector('.github-tab-icon')!.className.match(/icon-(\S+)/)![1]),
      ['info', 'checklist', 'git-commit', 'diff']
    );
    assert.deepEqual(findAll('.github-tab-count').map((c) => c.textContent), ['11', '22']);
  });

  it('passes selected tab index to tabs', async () => {
    let onTabSelected = jasmine.createSpy('onTabSelected');
    let { findAll } = await build({ selectedTab: SubTab.OVERVIEW, onTabSelected });
    let tabs = findAll('.github-tab');
    assert.strictEqual(tabs[0].getAttribute('aria-selected'), 'true');

    fireEvent.click(tabs[2]);
    // Ark reports the new value asynchronously.
    await waitForCondition(() => onTabSelected.wasCalled, 'onTabSelected');
    assert.strictEqual(onTabSelected.mostRecentCall.args[0], SubTab.COMMITS);
  });

  describe('whether the pull request is checked out', () => {
    it('renders when it is', async () => {
      let { find } = await build({ checkoutOperation: checkedOut() });
      assert.isNotNull(find('.github-IssueishDetailView-overview'));
    });

    it('renders when it is not, in any state', async () => {
      let { find, setProps } = await build({ checkoutOperation: notCheckedOut() });
      assert.isNotNull(find('.github-IssueishDetailView-overview'));
      for (let state of [CHECKOUT_STATES.HIDDEN, CHECKOUT_STATES.DISABLED, CHECKOUT_STATES.BUSY]) {
        setProps({ checkoutOperation: notCheckedOut().disable(state, 'message') });
        assert.isNotNull(find('.github-IssueishDetailView-overview'));
      }
    });
  });

  it('renders pull request information for a cross repository PR', async () => {
    let { find } = await build({
      pullRequest: pullRequest({ isCrossRepository: true, headRefName: 'tt-heck-yes' }) as never
    });
    assert.strictEqual(find('.github-IssueishDetailView-baseRefName')!.textContent, 'user0/master');
    assert.strictEqual(find('.github-IssueishDetailView-headRefName')!.textContent, 'author0/tt-heck-yes');
  });

  it('renders a placeholder issueish body', async () => {
    let { find } = await build({ pullRequest: pullRequest({ bodyHTML: null }) as never });
    assert.match(find('.github-IssueishDetailView-overview .github-DotComMarkdownHtml')!.innerHTML, /No description/);
  });

  it('refreshes on click', async () => {
    let refresh = jasmine.createSpy('refresh').andReturn(Promise.resolve());
    let { refreshButton, setProps } = await build({ refresh });
    fireEvent.click(refreshButton());
    assert.isTrue(refresh.wasCalled);
    setProps({ isRefreshing: true });
    assert.isTrue(refreshButton().classList.contains('refreshing'));
    setProps({ isRefreshing: false });
    assert.isFalse(refreshButton().classList.contains('refreshing'));
  });

  it('reports errors encountered during refetch', async () => {
    let addError = spyOn(atom.notifications, 'addError').andCallThrough();
    let { refreshButton } = await build({ refresh: () => Promise.reject(new Error('ouch')) });
    fireEvent.click(refreshButton());
    await waitForCondition(() => addError.wasCalled, 'the error');
    assert.strictEqual(addError.mostRecentCall.args[0], 'Unable to refresh pull request details');
  });

  it('disregards a double refresh', async () => {
    let refresh = jasmine.createSpy('refresh').andReturn(new Promise(() => {}));
    let { refreshButton, setProps } = await build({ refresh });
    fireEvent.click(refreshButton());
    setProps({ isRefreshing: true });
    fireEvent.click(refreshButton());
    assert.strictEqual(refresh.callCount, 1);
    setProps({ isRefreshing: false });
    fireEvent.click(refreshButton());
    assert.strictEqual(refresh.callCount, 2);
  });

  it('configures the refresher with a 5 minute polling interval', async () => {
    let refresher: PeriodicRefresher | undefined;
    spyOn(PeriodicRefresher.prototype, 'refreshNow').andCallFake(function (this: PeriodicRefresher) {
      refresher = this;
    });
    let { refreshButton } = await build();
    fireEvent.click(refreshButton());
    assert.strictEqual(refresher!.options.interval(), 5 * 60 * 1000);
  });

  it('destroys its refresher on unmount', async () => {
    let destroy = spyOn(PeriodicRefresher.prototype, 'destroy').andCallThrough();
    let { unmount } = await build();
    unmount();
    assert.isTrue(destroy.wasCalled);
  });
});
