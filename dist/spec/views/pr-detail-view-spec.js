'use strict';

var index = require('../../index5.js');
var index$1 = require('../../index3.js');
var lib_controllers_prCheckoutController = require('../../lib/controllers/pr-checkout-controller.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_helpers = require('../../helpers.js');
var lib_items_issueishDetailItem = require('../../lib/items/issueish-detail-item.js');
var lib_models_enableableOperation = require('../../lib/models/enableable-operation.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_periodicRefresher = require('../../lib/periodic-refresher.js');
var lib_views_prDetailView = require('../../lib/views/pr-detail-view.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var spec_reviewFakes = require('../review-fakes.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/models/pull-request-checkout.js');
require('../../composite-git-strategy.js');
require('os');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('atom');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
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
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/views/query-error-view.js');
require('../../lib/atom-environment.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/shared/keytar-strategy.js');
require('../../lib/views/offline-view.js');
require('../../tabs.js');
require('../../lib/controllers/emoji-reactions-controller.js');
require('../../lib/mutations/add-reaction.js');
require('../../lib/mutations/remove-reaction.js');
require('../../lib/views/emoji-reactions-view.js');
require('../../lib/atom/tooltip.js');
require('../../lib/controllers/reaction-picker-controller.js');
require('../../lib/views/reaction-picker-view.js');
require('../../lib/controllers/pr-timeline-controller.js');
require('../../lib/queries/keys.js');
require('../../lib/views/timeline-items/commit-comment-thread-view.js');
require('../../lib/views/timeline-items/commit-comment-view.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/atom/commands.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/views/issueish-link.js');
require('../../lib/views/time-ago.js');
require('../../moment.js');
require('../../lib/views/timeline-items/commits-view.js');
require('../../lib/views/timeline-items/commit-view.js');
require('../../lib/views/timeline-items/cross-referenced-events-view.js');
require('../../lib/views/timeline-items/cross-referenced-event-view.js');
require('../../lib/views/issueish-badge.js');
require('../../lib/views/timeline-items/head-ref-force-pushed-event-view.js');
require('../../lib/views/timeline-items/issue-comment-view.js');
require('../../lib/views/timeline-items/merged-event-view.js');
require('../../lib/views/timeline-items/pull-request-review-view.js');
require('../../lib/models/review-state.js');
require('../../lib/containers/pr-changed-files-container.js');
require('../../lib/controllers/multi-file-patch-controller.js');
require('../../lib/views/multi-file-patch-view.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/decoration.js');
require('../../marker.js');
require('../../lib/atom/gutter.js');
require('../../lib/controllers/comment-gutter-decoration-controller.js');
require('../../lib/items/reviews-item.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/file-patch-header-view.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/views/hunk-header-view.js');
require('../../keystroke.js');
require('../../lib/views/loading-view.js');
require('../../lib/containers/pr-patch-container.js');
require('../../lib/models/patch/filter.js');
require('../../lib/views/checkout-button.js');
require('../../lib/views/issueish-timeline-view.js');
require('../../lib/views/pr-commits-view.js');
require('../../lib/views/pr-commit-view.js');
require('../../lib/emoji.js');
require('../../lib/views/pr-statuses-view.js');
require('../../lib/models/build-status.js');
require('../../lib/hooks/use-pr-checks.js');
require('../../lib/accumulators/accumulator.js');
require('../../lib/views/check-run-view.js');
require('../../lib/views/check-suite-view.js');
require('../../lib/views/pr-status-context-view.js');
require('../../lib/views/status-donut-chart.js');
require('../../lib/views/donut-chart.js');
require('../../lib/views/reviews-footer-view.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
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

// Port changes: what the original read from child components' props is read
// from the DOM, or (for the commits tab's `onBranch`) from the checkout state
// the view derives. `isRefreshing` is a prop and `refresh` returns a promise.
// Auto-refresh is off until pagination exists, so the 5-minute interval is
// configured but not started. Dropped: the `metrics` block (telemetry).
describe('PullRequestDetailView', () => {
  beforeEach(() => {
    jasmine.useRealClock();
    spec_githubFakes.fakeGithub();
  });
  let repository = (overrides = {}) => ({
    __typename: 'Repository',
    id: 'repo0',
    name: 'repo',
    owner: {
      login: 'user0'
    },
    ...overrides
  });
  let pullRequest = (overrides = {}) => ({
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
    countedCommits: {
      totalCount: 11
    },
    author: {
      login: 'author0',
      avatarUrl: 'https://avatars3.githubusercontent.com/u/1',
      url: 'https://github.com/author0'
    },
    commits: spec_reviewFakes.page([]),
    recentCommits: {
      edges: []
    },
    reactionGroups: [],
    viewerCanReact: false,
    ...overrides
  });
  let notCheckedOut = () => new lib_models_enableableOperation(async () => {});
  let checkedOut = () => notCheckedOut().disable(lib_controllers_prCheckoutController.CHECKOUT_STATES.CURRENT, 'Current');
  async function build(overrides = {}) {
    let localRepository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository());
    let noop = async () => ({});
    let [props, setProps] = index$1.createStore({
      repository: repository(),
      pullRequest: pullRequest(),
      localRepository,
      checkoutOperation: checkedOut(),
      workdirPath: localRepository.getWorkingDirectoryPath(),
      reviewCommentsLoading: false,
      reviewCommentsTotalCount: 0,
      reviewCommentsResolvedCount: 0,
      reviewCommentThreads: [],
      endpoint: lib_models_endpoint.getEndpoint('github.com'),
      openCommit: noop,
      openReviews: noop,
      switchToIssueish: async () => {},
      destroy: () => {},
      refresh: async () => {},
      isRefreshing: false,
      itemType: 'IssueishDetailItem',
      refEditor: () => {},
      selectedTab: lib_items_issueishDetailItem.SubTab.OVERVIEW,
      onTabSelected: () => {},
      onOpenFilesTab: () => {},
      ...overrides
    });
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(lib_views_prDetailView.default, props);
      }
    }));
    let find = selector => result.container.querySelector(selector);
    let findAll = selector => Array.from(result.container.querySelectorAll(selector));
    let refreshButton = () => find('.github-IssueishDetailView-headerRefreshButton');
    return {
      ...result,
      setProps,
      find,
      findAll,
      refreshButton
    };
  }
  it('renders pull request information', async () => {
    let {
      find
    } = await build();
    spec_helpers.assert.match(find('.github-IssueishDetailView-headerBadge').textContent, /merged/i);
    let link = find('a.github-IssueishDetailView-headerLink');
    spec_helpers.assert.strictEqual(link.textContent, 'user0/repo#100');
    spec_helpers.assert.strictEqual(link.getAttribute('href'), 'https://github.com/user0/repo/pull/100');
    spec_helpers.assert.isNotNull(find('.github-IssueishDetailView-checkoutButton'));
    spec_helpers.assert.isNotNull(find('.github-IssueishDetailView-headerStatus'));
    let avatarLink = find('.github-IssueishDetailView-avatar');
    spec_helpers.assert.strictEqual(avatarLink.getAttribute('href'), 'https://github.com/author0');
    spec_helpers.assert.strictEqual(avatarLink.querySelector('img').getAttribute('src'), 'https://avatars3.githubusercontent.com/u/1');
    spec_helpers.assert.strictEqual(avatarLink.querySelector('img').getAttribute('title'), 'author0');
    spec_helpers.assert.strictEqual(find('.github-IssueishDetailView-title').textContent, 'PR title');
    spec_helpers.assert.include(find('.github-IssueishDetailView-overview .github-DotComMarkdownHtml').innerHTML, '<code>stuff</code>');
    spec_helpers.assert.strictEqual(find('.github-IssueishDetailView-baseRefName').textContent, 'master');
    spec_helpers.assert.strictEqual(find('.github-IssueishDetailView-headRefName').textContent, 'tt/heck-yes');
  });
  it('renders ghost user if author is null', async () => {
    let {
      find
    } = await build({
      pullRequest: pullRequest({
        author: null
      })
    });
    spec_helpers.assert.strictEqual(find('.github-IssueishDetailView-avatar').getAttribute('href'), lib_helpers.GHOST_USER.url);
    spec_helpers.assert.strictEqual(find('.github-IssueishDetailView-avatarImage').getAttribute('src'), lib_helpers.GHOST_USER.avatarUrl);
    spec_helpers.assert.strictEqual(find('.github-IssueishDetailView-avatarImage').getAttribute('alt'), lib_helpers.GHOST_USER.login);
  });
  it('renders footer and passes review thread props through', async () => {
    let openReviews = jasmine.createSpy('openReviews').andReturn(Promise.resolve({}));
    let {
      find
    } = await build({
      reviewCommentsLoading: false,
      reviewCommentsTotalCount: 10,
      reviewCommentsResolvedCount: 5,
      openReviews
    });
    spec_helpers.assert.strictEqual(find('.github-ReviewsFooterView-commentsResolved').textContent, '5');
    spec_helpers.assert.strictEqual(find('.github-ReviewsFooterView-totalComments').textContent, '10');
    index.fireEvent.click(find('.github-ReviewsFooterView-openReviewsButton'));
    spec_helpers.assert.isTrue(openReviews.wasCalled);
  });
  it('renders tabs', async () => {
    let {
      findAll
    } = await build();
    let tabs = findAll('.github-tab');
    spec_helpers.assert.deepEqual(tabs.map(t => t.textContent.replace(/\d+$/, '').trim()), ['Overview', 'Build Status', 'Commits', 'Files']);
    spec_helpers.assert.deepEqual(tabs.map(t => t.querySelector('.github-tab-icon').className.match(/icon-(\S+)/)[1]), ['info', 'checklist', 'git-commit', 'diff']);
    spec_helpers.assert.deepEqual(findAll('.github-tab-count').map(c => c.textContent), ['11', '22']);
  });
  it('passes selected tab index to tabs', async () => {
    let onTabSelected = jasmine.createSpy('onTabSelected');
    let {
      findAll
    } = await build({
      selectedTab: lib_items_issueishDetailItem.SubTab.OVERVIEW,
      onTabSelected
    });
    let tabs = findAll('.github-tab');
    spec_helpers.assert.strictEqual(tabs[0].getAttribute('aria-selected'), 'true');
    index.fireEvent.click(tabs[2]);
    // Ark reports the new value asynchronously.
    await spec_helpers.waitForCondition(() => onTabSelected.wasCalled, 'onTabSelected');
    spec_helpers.assert.strictEqual(onTabSelected.mostRecentCall.args[0], lib_items_issueishDetailItem.SubTab.COMMITS);
  });
  describe('whether the pull request is checked out', () => {
    it('renders when it is', async () => {
      let {
        find
      } = await build({
        checkoutOperation: checkedOut()
      });
      spec_helpers.assert.isNotNull(find('.github-IssueishDetailView-overview'));
    });
    it('renders when it is not, in any state', async () => {
      let {
        find,
        setProps
      } = await build({
        checkoutOperation: notCheckedOut()
      });
      spec_helpers.assert.isNotNull(find('.github-IssueishDetailView-overview'));
      for (let state of [lib_controllers_prCheckoutController.CHECKOUT_STATES.HIDDEN, lib_controllers_prCheckoutController.CHECKOUT_STATES.DISABLED, lib_controllers_prCheckoutController.CHECKOUT_STATES.BUSY]) {
        setProps({
          checkoutOperation: notCheckedOut().disable(state, 'message')
        });
        spec_helpers.assert.isNotNull(find('.github-IssueishDetailView-overview'));
      }
    });
  });
  it('renders pull request information for a cross repository PR', async () => {
    let {
      find
    } = await build({
      pullRequest: pullRequest({
        isCrossRepository: true,
        headRefName: 'tt-heck-yes'
      })
    });
    spec_helpers.assert.strictEqual(find('.github-IssueishDetailView-baseRefName').textContent, 'user0/master');
    spec_helpers.assert.strictEqual(find('.github-IssueishDetailView-headRefName').textContent, 'author0/tt-heck-yes');
  });
  it('renders a placeholder issueish body', async () => {
    let {
      find
    } = await build({
      pullRequest: pullRequest({
        bodyHTML: null
      })
    });
    spec_helpers.assert.match(find('.github-IssueishDetailView-overview .github-DotComMarkdownHtml').innerHTML, /No description/);
  });
  it('refreshes on click', async () => {
    let refresh = jasmine.createSpy('refresh').andReturn(Promise.resolve());
    let {
      refreshButton,
      setProps
    } = await build({
      refresh
    });
    index.fireEvent.click(refreshButton());
    spec_helpers.assert.isTrue(refresh.wasCalled);
    setProps({
      isRefreshing: true
    });
    spec_helpers.assert.isTrue(refreshButton().classList.contains('refreshing'));
    setProps({
      isRefreshing: false
    });
    spec_helpers.assert.isFalse(refreshButton().classList.contains('refreshing'));
  });
  it('reports errors encountered during refetch', async () => {
    let addError = spyOn(atom.notifications, 'addError').andCallThrough();
    let {
      refreshButton
    } = await build({
      refresh: () => Promise.reject(new Error('ouch'))
    });
    index.fireEvent.click(refreshButton());
    await spec_helpers.waitForCondition(() => addError.wasCalled, 'the error');
    spec_helpers.assert.strictEqual(addError.mostRecentCall.args[0], 'Unable to refresh pull request details');
  });
  it('disregards a double refresh', async () => {
    let refresh = jasmine.createSpy('refresh').andReturn(new Promise(() => {}));
    let {
      refreshButton,
      setProps
    } = await build({
      refresh
    });
    index.fireEvent.click(refreshButton());
    setProps({
      isRefreshing: true
    });
    index.fireEvent.click(refreshButton());
    spec_helpers.assert.strictEqual(refresh.callCount, 1);
    setProps({
      isRefreshing: false
    });
    index.fireEvent.click(refreshButton());
    spec_helpers.assert.strictEqual(refresh.callCount, 2);
  });
  it('configures the refresher with a 5 minute polling interval', async () => {
    let refresher;
    spyOn(lib_periodicRefresher.prototype, 'refreshNow').andCallFake(function () {
      refresher = this;
    });
    let {
      refreshButton
    } = await build();
    index.fireEvent.click(refreshButton());
    spec_helpers.assert.strictEqual(refresher.options.interval(), 5 * 60 * 1000);
  });
  it('destroys its refresher on unmount', async () => {
    let destroy = spyOn(lib_periodicRefresher.prototype, 'destroy').andCallThrough();
    let {
      unmount
    } = await build();
    unmount();
    spec_helpers.assert.isTrue(destroy.wasCalled);
  });
});
