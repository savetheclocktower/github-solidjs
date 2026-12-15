'use strict';

var index = require('../../index5.js');
var index$1 = require('../../index3.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_helpers = require('../../helpers.js');
var lib_periodicRefresher = require('../../lib/periodic-refresher.js');
var lib_views_issueDetailView = require('../../lib/views/issue-detail-view.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../graphql.web.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../lib/atom-environment.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('fs');
require('atom');
require('../../index.js');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../lib/views/offline-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/controllers/emoji-reactions-controller.js');
require('../../lib/graphql/index.js');
require('../../lib/mutations/add-reaction.js');
require('../../lib/mutations/remove-reaction.js');
require('../../lib/views/emoji-reactions-view.js');
require('../../lib/atom/tooltip.js');
require('../../lib/controllers/reaction-picker-controller.js');
require('../../lib/views/reaction-picker-view.js');
require('../../lib/controllers/issue-timeline-controller.js');
require('../../lib/queries/keys.js');
require('../../lib/views/timeline-items/cross-referenced-events-view.js');
require('../../lib/views/time-ago.js');
require('../../moment.js');
require('../../lib/views/timeline-items/cross-referenced-event-view.js');
require('../../lib/views/issueish-badge.js');
require('../../lib/views/issueish-link.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/views/timeline-items/issue-comment-view.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/atom/commands.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/views/issueish-timeline-view.js');
require('../../lib/views/timeline-items/commit-comment-thread-view.js');
require('../../lib/views/timeline-items/commit-comment-view.js');
require('../../lib/views/timeline-items/commits-view.js');
require('../../lib/views/timeline-items/commit-view.js');
require('../../lib/views/timeline-items/head-ref-force-pushed-event-view.js');
require('../../lib/views/timeline-items/merged-event-view.js');
require('../../lib/views/timeline-items/pull-request-review-view.js');
require('../../lib/models/review-state.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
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

// Port changes: `isRefreshing` is a prop (the controller owns it) and
// `refresh` returns a promise instead of taking Relay's callback. Auto-refresh
// is off until timeline pagination exists (see the view), so the 5-minute
// interval is configured but not started (the original didn't start it
// either). The timeline loads through its own paged query, faked here.
// Dropped: "records an event" when clicking the link (telemetry removed).
describe('IssueDetailView', () => {
  let github;
  beforeEach(() => {
    jasmine.useRealClock();
    github = spec_githubFakes.fakeGithub();
  });
  let repository = (overrides = {}) => ({
    __typename: 'Repository',
    id: 'repo0',
    name: 'repo',
    owner: {
      login: 'user1'
    },
    ...overrides
  });
  let issue = (overrides = {}) => ({
    __typename: 'Issue',
    id: 'issue0',
    url: 'https://github.com/user1/repo/issues/200',
    state: 'CLOSED',
    number: 200,
    title: 'Issue title',
    bodyHTML: '<code>nope</code>',
    author: {
      login: 'author1',
      avatarUrl: 'https://avatars3.githubusercontent.com/u/2',
      url: 'https://github.com/author1'
    },
    reactionGroups: [],
    viewerCanReact: false,
    ...overrides
  });
  function build(overrides = {}) {
    let [props, setProps] = index$1.createStore({
      repository: repository(),
      issue: issue(),
      isRefreshing: false,
      switchToIssueish: async () => {},
      refresh: async () => {},
      ...overrides
    });
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(lib_views_issueDetailView.default, props);
      }
    }));
    let find = selector => result.container.querySelector(selector);
    let refreshButton = () => find('.github-IssueishDetailView-headerRefreshButton');
    return {
      ...result,
      setProps,
      find,
      refreshButton
    };
  }
  it('renders issue information', () => {
    let {
      find
    } = build();
    let badge = find('.github-IssueishDetailView-headerBadge');
    spec_helpers.assert.match(badge.textContent, /closed/i);
    let link = find('a.github-IssueishDetailView-headerLink');
    spec_helpers.assert.strictEqual(link.textContent, 'user1/repo#200');
    spec_helpers.assert.strictEqual(link.getAttribute('href'), 'https://github.com/user1/repo/issues/200');
    // No pull request extras.
    spec_helpers.assert.isNull(find('.github-PrStatuses'));
    spec_helpers.assert.isNull(find('.github-IssueishDetailView-checkoutButton'));
    let avatarLink = find('.github-IssueishDetailView-avatar');
    spec_helpers.assert.strictEqual(avatarLink.getAttribute('href'), 'https://github.com/author1');
    let avatar = avatarLink.querySelector('img');
    spec_helpers.assert.strictEqual(avatar.getAttribute('src'), 'https://avatars3.githubusercontent.com/u/2');
    spec_helpers.assert.strictEqual(avatar.getAttribute('title'), 'author1');
    spec_helpers.assert.strictEqual(find('.github-IssueishDetailView-title').textContent, 'Issue title');
    spec_helpers.assert.include(find('.github-DotComMarkdownHtml').innerHTML, '<code>nope</code>');
  });
  it('displays ghost author if author is null', () => {
    let {
      find
    } = build({
      issue: issue({
        author: null
      })
    });
    spec_helpers.assert.strictEqual(find('.github-IssueishDetailView-avatar').getAttribute('href'), lib_helpers.GHOST_USER.url);
    spec_helpers.assert.strictEqual(find('.github-IssueishDetailView-avatarImage').getAttribute('src'), lib_helpers.GHOST_USER.avatarUrl);
    spec_helpers.assert.strictEqual(find('.github-IssueishDetailView-avatarImage').getAttribute('alt'), lib_helpers.GHOST_USER.login);
  });
  it('renders a placeholder issue body', () => {
    let {
      find
    } = build({
      issue: issue({
        bodyHTML: null
      })
    });
    spec_helpers.assert.match(find('.github-DotComMarkdownHtml').innerHTML, /No description/);
  });
  it('refreshes on click', () => {
    let refresh = jasmine.createSpy('refresh').andReturn(Promise.resolve());
    let {
      refreshButton,
      setProps
    } = build({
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
  it('reports errors encountered during refresh', async () => {
    let addError = spyOn(atom.notifications, 'addError').andCallThrough();
    let {
      refreshButton
    } = build({
      refresh: () => Promise.reject(new Error('ouch'))
    });
    index.fireEvent.click(refreshButton());
    await spec_helpers.waitForCondition(() => addError.wasCalled, 'the error');
    spec_helpers.assert.strictEqual(addError.mostRecentCall.args[0], 'Unable to refresh issue details');
  });
  it('disregards a double refresh', () => {
    let refresh = jasmine.createSpy('refresh').andReturn(new Promise(() => {}));
    let {
      refreshButton,
      setProps
    } = build({
      refresh
    });
    index.fireEvent.click(refreshButton());
    spec_helpers.assert.strictEqual(refresh.callCount, 1);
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
  it('configures the refresher with a 5 minute polling interval', () => {
    let refresher;
    spyOn(lib_periodicRefresher.prototype, 'refreshNow').andCallFake(function () {
      refresher = this;
    });
    let {
      refreshButton
    } = build();
    index.fireEvent.click(refreshButton());
    spec_helpers.assert.strictEqual(refresher.options.interval(), 5 * 60 * 1000);
  });
  it('destroys its refresher on unmount', () => {
    let destroy = spyOn(lib_periodicRefresher.prototype, 'destroy').andCallThrough();
    let {
      unmount
    } = build();
    unmount();
    spec_helpers.assert.isTrue(destroy.wasCalled);
  });
  describe('the timeline', () => {
    let comment = n => ({
      cursor: `cursor${n}`,
      node: {
        __typename: 'IssueComment',
        author: {
          login: `commenter${n}`,
          avatarUrl: ''
        },
        bodyHTML: `<p>comment ${n}</p>`,
        createdAt: '2026-01-01T00:00:00Z',
        url: `https://github.com/user1/repo/issues/200#issuecomment-${n}`
      }
    });
    let page = (edges, endCursor) => ({
      data: {
        resource: {
          __typename: 'Issue',
          url: 'https://github.com/user1/repo/issues/200',
          timelineItems: {
            pageInfo: {
              endCursor,
              hasNextPage: endCursor !== null
            },
            edges
          }
        }
      }
    });
    let bodies = container => Array.from(container.querySelectorAll('.github-PrTimeline .timeline-item')).map(el => el.textContent ?? '');
    it("renders the issue's timeline", async () => {
      github.handlers.issueTimelineControllerQuery = () => page([comment(1), comment(2)], null);
      let {
        container,
        find
      } = build();
      await spec_helpers.waitForCondition(() => bodies(container).length === 2, 'the timeline');
      spec_helpers.assert.include(bodies(container)[0], 'comment 1');
      spec_helpers.assert.include(bodies(container)[1], 'comment 2');
      spec_helpers.assert.strictEqual(github.requestsFor('issueTimelineControllerQuery')[0].variables.url, 'https://github.com/user1/repo/issues/200');
      spec_helpers.assert.isNull(find('.github-PrTimeline-loadMoreButton'));
    });
    it('loads more of the timeline on request', async () => {
      github.handlers.issueTimelineControllerQuery = vars => vars.timelineCursor === null ? page([comment(1)], 'cursor1') : page([comment(2)], null);
      let {
        container,
        find
      } = build();
      await spec_helpers.waitForCondition(() => !!find('.github-PrTimeline-loadMoreButton'), 'the Load More button');
      spec_helpers.assert.lengthOf(bodies(container), 1);
      index.fireEvent.click(find('.github-PrTimeline-loadMoreButton'));
      await spec_helpers.waitForCondition(() => bodies(container).length === 2, 'the second page');
      spec_helpers.assert.strictEqual(github.requestsFor('issueTimelineControllerQuery')[1].variables.timelineCursor, 'cursor1');
      spec_helpers.assert.isNull(find('.github-PrTimeline-loadMoreButton'));
    });
  });
});
