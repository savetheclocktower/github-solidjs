'use strict';

var index = require('../../index5.js');
var lib_containers_issueishDetailContainer = require('../../lib/containers/issueish-detail-container.js');
var lib_items_issueishDetailItem = require('../../lib/items/issueish-detail-item.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_githubLoginModel = require('../../lib/models/github-login-model.js');
var lib_shared_keytarStrategy = require('../../lib/shared/keytar-strategy.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var spec_reviewFakes = require('../review-fakes.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../index3.js');
require('../../index4.js');
require('../../lib/controllers/issueish-detail-controller.js');
require('../../lib/atom-environment.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/items/reviews-item.js');
require('../../lib/views/issue-detail-view.js');
require('../../index2.js');
require('../../lib/atom/octicon.js');
require('../../lib/controllers/emoji-reactions-controller.js');
require('../../lib/mutations/add-reaction.js');
require('../../use-github-client.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/models/author.js');
require('child_process');
require('../../lib/views/offline-view.js');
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
require('../../lib/views/timeline-items/issue-comment-view.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/atom/commands.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/periodic-refresher.js');
require('../../lib/views/issueish-timeline-view.js');
require('../../lib/views/timeline-items/commit-comment-thread-view.js');
require('../../lib/views/timeline-items/commit-comment-view.js');
require('../../lib/views/timeline-items/commits-view.js');
require('../../lib/views/timeline-items/commit-view.js');
require('../../lib/views/timeline-items/head-ref-force-pushed-event-view.js');
require('../../lib/views/timeline-items/merged-event-view.js');
require('../../lib/views/timeline-items/pull-request-review-view.js');
require('../../lib/models/review-state.js');
require('../../lib/views/pr-detail-view.js');
require('../../tabs.js');
require('../../lib/controllers/pr-checkout-controller.js');
require('../../lib/models/enableable-operation.js');
require('../../lib/models/pull-request-checkout.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@electron/remote');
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
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/controllers/pr-timeline-controller.js');
require('../../lib/containers/pr-changed-files-container.js');
require('../../lib/controllers/multi-file-patch-controller.js');
require('../../lib/views/multi-file-patch-view.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/decoration.js');
require('../../marker.js');
require('../../lib/atom/gutter.js');
require('../../lib/controllers/comment-gutter-decoration-controller.js');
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
require('../../lib/hooks/use-github-login.js');
require('../../lib/containers/aggregated-reviews-container.js');
require('../../lib/accumulators/review-comments-accumulator.js');
require('../../lib/accumulators/review-summaries-accumulator.js');
require('../../lib/accumulators/review-threads-accumulator.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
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

// Port changes: the original rendered each `ObserveModel`/`QueryRenderer`
// stage by hand; these cases drive the real login model and a fake GitHub
// and read the DOM. "Passes the token" checks the request's Authorization
// header (the controller takes no `token` prop).
describe('IssueishDetailContainer', () => {
  let loginModel;
  let repository;
  let enterprise = lib_models_endpoint.getEndpoint('github.enterprise.horse');
  beforeEach(async () => {
    jasmine.useRealClock();
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
    repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository());
  });
  // (In specs, the login model's scope check only accepts `good-token`.)
  let logIn = (endpoint = lib_models_endpoint.getEndpoint('github.com')) => loginModel.setToken(endpoint.getLoginAccount(), 'good-token');
  let author = {
    login: 'author0',
    avatarUrl: '',
    url: 'https://github.com/author0'
  };
  let issue = () => ({
    __typename: 'Issue',
    id: 'issue0',
    url: 'https://github.com/smashwilson/pushbot/issues/4000',
    state: 'OPEN',
    number: 4000,
    title: 'an issue',
    bodyHTML: '',
    author,
    reactionGroups: [],
    viewerCanReact: false
  });
  let pullRequest = (overrides = {}) => ({
    __typename: 'PullRequest',
    id: 'pr0',
    url: 'https://github.com/smashwilson/pushbot/pull/4000',
    isCrossRepository: false,
    changedFiles: 0,
    state: 'OPEN',
    number: 4000,
    title: 'a pull request',
    bodyHTML: '',
    baseRefName: 'master',
    headRefName: 'feature',
    countedCommits: {
      totalCount: 0
    },
    author,
    commits: spec_reviewFakes.page([]),
    recentCommits: {
      edges: []
    },
    headRepository: {
      name: 'pushbot',
      url: 'https://github.com/smashwilson/pushbot',
      sshUrl: 'git@github.com:smashwilson/pushbot.git',
      owner: {
        login: 'smashwilson'
      }
    },
    reactionGroups: [],
    viewerCanReact: false,
    reviews: spec_reviewFakes.page([]),
    reviewThreads: spec_reviewFakes.page([]),
    ...overrides
  });
  let response = issueish => ({
    data: {
      repository: {
        __typename: 'Repository',
        id: 'repo0',
        name: 'pushbot',
        owner: {
          login: 'smashwilson'
        },
        issueish
      }
    }
  });
  function build(overrides = {}) {
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_containers_issueishDetailContainer.default, solid.mergeProps({
      get endpoint() {
        return lib_models_endpoint.getEndpoint('github.com');
      },
      owner: "smashwilson",
      repo: "pushbot",
      issueishNumber: 4000,
      get selectedTab() {
        return lib_items_issueishDetailItem.SubTab.OVERVIEW;
      },
      onTabSelected: () => {},
      onOpenFilesTab: () => ({
        dispose() {}
      }),
      repository: repository,
      loginModel: loginModel,
      switchToIssueish: async () => {},
      onTitleChange: () => {},
      destroy: () => {},
      itemType: "IssueishDetailItem",
      refEditor: () => {}
    }, overrides)));
    let shows = selector => !!result.container.querySelector(selector);
    let text = () => result.container.textContent ?? '';
    let button = label => Array.from(result.container.querySelectorAll('button')).find(b => label.test(b.textContent));
    return {
      ...result,
      shows,
      text,
      button
    };
  }
  describe('token states', () => {
    beforeEach(() => {
      spec_githubFakes.fakeGithub();
    });
    it('renders a spinner while the token is being fetched', () => {
      spyOn(loginModel, 'getToken').andReturn(new Promise(() => {}));
      spec_helpers.assert.isTrue(build().shows('.github-Loader'));
    });
    it('renders a login prompt if the user is unauthenticated', async () => {
      spyOn(loginModel, 'getToken').andReturn(Promise.resolve(lib_shared_keytarStrategy.UNAUTHENTICATED));
      let {
        shows
      } = build();
      await spec_helpers.waitForCondition(() => shows('.github-GithubLoginView'), 'the login view');
    });
    it("renders a login prompt if the user's token has insufficient scopes", async () => {
      spyOn(loginModel, 'getToken').andReturn(Promise.resolve(lib_shared_keytarStrategy.INSUFFICIENT));
      let {
        shows,
        text
      } = build();
      await spec_helpers.waitForCondition(() => shows('.github-GithubLoginView'), 'the login view');
      spec_helpers.assert.match(text(), /re-authenticate/);
    });
    it('renders an offline message if the user cannot connect to the Internet', async () => {
      let getToken = spyOn(loginModel, 'getToken').andReturn(Promise.resolve(new Error('wat')));
      let {
        text,
        button
      } = build();
      await spec_helpers.waitForCondition(() => text().includes('wat'), 'the error');
      let calls = getToken.callCount;
      index.fireEvent.click(button(/Try Again|Retry/i));
      await spec_helpers.waitForCondition(() => getToken.callCount > calls, 'the token read again');
    });
    it('passes the token to the login model on login', async () => {
      let setToken = spyOn(loginModel, 'setToken').andReturn(Promise.resolve());
      let {
        shows,
        button,
        container
      } = build({
        endpoint: enterprise
      });
      await spec_helpers.waitForCondition(() => shows('.github-GithubLoginView'), 'the login view');
      index.fireEvent.click(button(/Login/));
      let input = container.querySelector('.github-GithubLoginView input');
      index.fireEvent.input(input, {
        target: {
          value: '4321'
        }
      });
      index.fireEvent.click(container.querySelector('.github-GithubLoginView .btn-primary.icon-check'));
      spec_helpers.assert.deepEqual(setToken.mostRecentCall.args, ['https://github.enterprise.horse', '4321']);
    });
  });
  it('shows the issueish once the user logs in', async () => {
    let github = spec_githubFakes.fakeGithub({
      issueishDetailContainerQuery: () => response(issue())
    });
    let {
      shows
    } = build();
    await spec_helpers.waitForCondition(() => shows('.github-GithubLoginView'), 'the login view');
    await logIn();
    await spec_helpers.waitForCondition(() => github.requestsFor('issueishDetailContainerQuery').length > 0, 'the query');
    await spec_helpers.waitForCondition(() => shows('.github-IssueishDetailView'), 'the detail view');
  });
  it('passes an existing token from the login model', async () => {
    await logIn(enterprise);
    let github = spec_githubFakes.fakeGithub({
      issueishDetailContainerQuery: () => response(issue())
    });
    build({
      endpoint: enterprise
    });
    await spec_helpers.waitForCondition(() => github.requestsFor('issueishDetailContainerQuery').length > 0, 'the query');
    spec_helpers.assert.strictEqual(github.requestsFor('issueishDetailContainerQuery')[0].headers.get('Authorization'), 'Bearer good-token');
  });
  describe('loading', () => {
    beforeEach(() => logIn());
    it('renders a spinner while repository data is being fetched', async () => {
      spec_githubFakes.fakeGithub({
        issueishDetailContainerQuery: () => response(issue())
      });
      spyOn(repository, 'getBranches').andReturn(new Promise(() => {}));
      let {
        shows
      } = build();
      await new Promise(resolve => setTimeout(resolve, 200));
      spec_helpers.assert.isTrue(shows('.github-Loader'));
      spec_helpers.assert.isFalse(shows('.github-IssueishDetailView'));
    });
    it('renders a spinner while the GraphQL query is being performed', async () => {
      let github = spec_githubFakes.fakeGithub();
      github.fetch.andReturn(new Promise(() => {}));
      let {
        shows
      } = build();
      await new Promise(resolve => setTimeout(resolve, 200));
      spec_helpers.assert.isTrue(shows('.github-Loader'));
    });
  });
  it('renders an error view if the GraphQL query fails', async () => {
    await logIn(enterprise);
    let github = spec_githubFakes.fakeGithub({
      issueishDetailContainerQuery: () => ({
        errors: [{
          message: 'wat'
        }]
      })
    });
    let removeToken = spyOn(loginModel, 'removeToken').andReturn(Promise.resolve());
    let {
      text,
      button
    } = build({
      endpoint: enterprise
    });
    await spec_helpers.waitForCondition(() => text().includes('wat'), 'the error');
    let calls = github.requestsFor('issueishDetailContainerQuery').length;
    index.fireEvent.click(button(/Try Again|Retry/i));
    await spec_helpers.waitForCondition(() => github.requestsFor('issueishDetailContainerQuery').length > calls, 'the retry');
    index.fireEvent.click(button(/Logout/i));
    spec_helpers.assert.deepEqual(removeToken.mostRecentCall.args, ['https://github.enterprise.horse']);
  });
  it('renders an IssueishDetailController with GraphQL results for an issue', async () => {
    await logIn();
    let github = spec_githubFakes.fakeGithub({
      issueishDetailContainerQuery: () => response(issue())
    });
    let onTitleChange = jasmine.createSpy('onTitleChange');
    let {
      shows
    } = build({
      onTitleChange
    });
    await spec_helpers.waitForCondition(() => shows('.github-IssueishDetailView'), 'the detail view');
    let {
      variables
    } = github.requestsFor('issueishDetailContainerQuery')[0];
    spec_helpers.assert.deepEqual([variables.repoOwner, variables.repoName, variables.issueishNumber], ['smashwilson', 'pushbot', 4000]);
    spec_helpers.assert.strictEqual(onTitleChange.mostRecentCall.args[0], 'Issue: smashwilson/pushbot#4000 — an issue');
    // Issues have no review footer.
    spec_helpers.assert.isFalse(shows('.github-ReviewsFooterView'));
  });
  it('renders a not-found message if there is no such issueish', async () => {
    await logIn();
    spec_githubFakes.fakeGithub({
      issueishDetailContainerQuery: () => response(null)
    });
    let {
      text
    } = build();
    await spec_helpers.waitForCondition(() => /#4000 not found/.test(text()), 'the message');
  });
  it('renders an IssueishDetailController while aggregating reviews for a pull request', async () => {
    await logIn();
    spec_githubFakes.fakeGithub({
      issueishDetailContainerQuery: () => response(pullRequest({
        reviewThreads: spec_reviewFakes.page([], {
          hasNextPage: true,
          endCursor: 'x'
        })
      })),
      reviewThreadsAccumulatorQuery: () => new Promise(() => {})
    });
    let {
      shows
    } = build();
    await spec_helpers.waitForCondition(() => shows('.github-IssueishDetailView'), 'the detail view');
    spec_helpers.assert.isTrue(shows('.github-ReviewsFooterView'));
  });
  it('renders an error view if the review aggregation fails', async () => {
    await logIn(enterprise);
    let github = spec_githubFakes.fakeGithub({
      issueishDetailContainerQuery: () => response(pullRequest({
        reviewThreads: spec_reviewFakes.page([], {
          hasNextPage: true,
          endCursor: 'x'
        })
      })),
      reviewThreadsAccumulatorQuery: () => ({
        errors: [{
          message: "It's not DNS"
        }]
      })
    });
    let removeToken = spyOn(loginModel, 'removeToken').andReturn(Promise.resolve());
    let {
      text,
      button
    } = build({
      endpoint: enterprise
    });
    await spec_helpers.waitForCondition(() => text().includes('Unable to fetch review comments'), 'the error view');
    spec_helpers.assert.include(text(), "It's not DNS");
    let calls = github.requestsFor('issueishDetailContainerQuery').length;
    index.fireEvent.click(button(/Try Again|Retry/i));
    await spec_helpers.waitForCondition(() => github.requestsFor('issueishDetailContainerQuery').length > calls, 'the retry');
    index.fireEvent.click(button(/Logout/i));
    spec_helpers.assert.deepEqual(removeToken.mostRecentCall.args, ['https://github.enterprise.horse']);
  });
  it('passes GraphQL query results and aggregated reviews to its IssueishDetailController', async () => {
    await logIn();
    spec_githubFakes.fakeGithub({
      issueishDetailContainerQuery: () => response(pullRequest()),
      // The accumulators fetch threads, then each thread's comments.
      reviewThreadsAccumulatorQuery: () => spec_reviewFakes.threadsResponse([spec_reviewFakes.thread('t0', {
        isResolved: true
      }), spec_reviewFakes.thread('t1'), spec_reviewFakes.thread('t2'), spec_reviewFakes.thread('t3'), spec_reviewFakes.thread('t4', {
        isResolved: true
      })]),
      reviewCommentsAccumulatorQuery: vars => {
        let counts = {
          t0: 1,
          t1: 2,
          t2: 0,
          t3: 1,
          t4: 0
        };
        let id = String(vars.id);
        return spec_reviewFakes.commentsResponse(id, Array.from({
          length: counts[id]
        }, (_, n) => spec_reviewFakes.comment(`${id}-c${n}`)));
      }
    });
    let {
      shows,
      container
    } = build();
    await spec_helpers.waitForCondition(() => shows('.github-ReviewsFooterView'), 'the footer');
    // Threads without comments don't count.
    let count = selector => container.querySelector(`.github-ReviewsFooterView-${selector}`).textContent;
    await spec_helpers.waitForCondition(() => count('totalComments') === '3', 'the counts');
    spec_helpers.assert.strictEqual(count('commentsResolved'), '1');
  });
});
