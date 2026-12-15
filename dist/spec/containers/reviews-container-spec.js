'use strict';

var index = require('../../index5.js');
var lib_containers_reviewsContainer = require('../../lib/containers/reviews-container.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_githubLoginModel = require('../../lib/models/github-login-model.js');
var lib_models_repository = require('../../lib/models/repository.js');
var lib_models_workdirContextPool = require('../../lib/models/workdir-context-pool.js');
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
require('../../lib/controllers/reviews-controller.js');
require('path');
require('../../lib/atom-environment.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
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
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/mutations/add-pr-review-comment.js');
require('../../lib/controllers/emoji-reactions-controller.js');
require('../../lib/mutations/add-reaction.js');
require('../../lib/mutations/remove-reaction.js');
require('../../lib/views/emoji-reactions-view.js');
require('../../lib/atom/tooltip.js');
require('../../lib/controllers/reaction-picker-controller.js');
require('../../lib/views/reaction-picker-view.js');
require('../../lib/queries/keys.js');
require('../../lib/mutations/delete-pr-review.js');
require('../../lib/mutations/delete-pr-review-comment.js');
require('../../lib/mutations/resolve-review-thread.js');
require('../../lib/mutations/submit-pr-review.js');
require('../../lib/mutations/unresolve-review-thread.js');
require('../../lib/mutations/update-pr-review-comment.js');
require('../../lib/mutations/update-pr-review-summary.js');
require('../../lib/views/reviews-view.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/commands.js');
require('../../lib/models/comment-position.js');
require('crypto');
require('@pulsar-edit/whats-my-line');
require('../../lib/models/patch/file.js');
require('../../lib/models/review-state.js');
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
require('../../lib/views/actionable-review-view.js');
require('../../lib/atom/menu-context.js');
require('../../lib/views/checkout-button.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/views/issueish-link.js');
require('../../lib/views/patch-preview-view.js');
require('../../lib/atom/decoration.js');
require('../../marker.js');
require('../../lib/atom/gutter.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/review-comment-view.js');
require('../../lib/views/time-ago.js');
require('../../moment.js');
require('../../lib/hooks/use-comment-translations.js');
require('../../lib/hooks/use-github-login.js');
require('../../lib/views/loading-view.js');
require('../../lib/containers/aggregated-reviews-container.js');
require('../../lib/accumulators/review-comments-accumulator.js');
require('../../lib/accumulators/accumulator.js');
require('../../lib/accumulators/review-summaries-accumulator.js');
require('../../lib/accumulators/review-threads-accumulator.js');
require('../../lib/containers/pr-patch-container.js');
require('../../lib/models/patch/filter.js');
require('../../lib/action-pipeline.js');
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
require('../../lib/models/event-logger.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../../compare-sets.js');
require('../../lib/models/workdir-context.js');
require('../../lib/models/conflicts/resolution-progress.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../utils.js');

// Port changes: the original rendered each layer's render prop by hand
// (token, patch, repository data, Relay query, aggregated reviews). These
// render the real container against a fake GitHub (GraphQL and the REST
// diff) and read what it shows. "Passes … to the controller" cases check that
// the reviews view renders with the right requests made.
describe('ReviewsContainer', () => {
  let pool;
  let repository;
  let loginModel;
  beforeEach(async () => {
    jasmine.useRealClock();
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    pool = new lib_models_workdirContextPool({
      window,
      workspace: atom.workspace
    });
    repository = pool.add(await spec_helpers.cloneRepository()).getRepository();
    await repository.getLoadPromise();
    loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
  });
  afterEach(() => pool.clear());
  async function logIn() {
    // (In specs, the login model's scope check only accepts `good-token`.)
    await loginModel.setToken(lib_models_endpoint.getEndpoint('github.com').getLoginAccount(), 'good-token');
  }
  function build(overrides = {}) {
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_containers_reviewsContainer, {
      get endpoint() {
        return lib_models_endpoint.getEndpoint('github.com');
      },
      get owner() {
        return overrides.owner ?? 'atom';
      },
      get repo() {
        return overrides.repo ?? 'github';
      },
      get number() {
        return overrides.number ?? 1234;
      },
      get workdir() {
        return repository.getWorkingDirectoryPath();
      },
      get repository() {
        return overrides.repository ?? repository;
      },
      loginModel: loginModel,
      workdirContextPool: pool
    }));
    let shows = selector => !!result.container.querySelector(selector);
    let text = () => result.container.textContent ?? '';
    return {
      ...result,
      shows,
      text
    };
  }
  /** A fake GitHub that answers everything the container asks for. */
  function answerEverything(overrides = {}) {
    return spec_githubFakes.fakeGithub({
      reviewsContainerQuery: () => spec_reviewFakes.reviewsContainerResponse(overrides),
      reviewSummariesAccumulatorRefetchQuery: () => ({
        data: {
          pullRequest: {
            __typename: 'PullRequest',
            id: 'pr0',
            reviews: spec_reviewFakes.page([])
          }
        }
      }),
      reviewThreadsAccumulatorQuery: () => ({
        data: {
          resource: {
            __typename: 'PullRequest',
            reviewThreads: spec_reviewFakes.page([])
          }
        }
      }),
      reviewCommentsAccumulatorQuery: vars => ({
        data: {
          node: {
            ...spec_reviewFakes.thread(vars.id),
            comments: spec_reviewFakes.page([])
          }
        }
      })
    }, {
      rest: spec_reviewFakes.diffResponse
    });
  }
  describe('token states', () => {
    beforeEach(() => {
      spec_githubFakes.fakeGithub();
    });
    it('renders a loading spinner while the token is loading', () => {
      spyOn(loginModel, 'getToken').andReturn(new Promise(() => {}));
      spec_helpers.assert.isTrue(build().shows('.github-Loader'));
    });
    it('shows a login form if no token is available', async () => {
      let {
        shows
      } = build();
      await spec_helpers.waitForCondition(() => shows('.github-GithubLoginView'), 'the login view');
    });
    it('shows a login form if the token is outdated', async () => {
      spyOn(loginModel, 'getToken').andReturn(Promise.resolve(lib_shared_keytarStrategy.INSUFFICIENT));
      let {
        shows,
        text
      } = build();
      await spec_helpers.waitForCondition(() => shows('.github-GithubLoginView'), 'the login view');
      spec_helpers.assert.match(text(), /re-authenticate/);
    });
    it('shows a message if the token cannot be read, with a retry', async () => {
      let getToken = spyOn(loginModel, 'getToken').andReturn(Promise.resolve(new Error('er')));
      let {
        container,
        text
      } = build();
      await spec_helpers.waitForCondition(() => text().includes('er'), 'the error');
      let calls = getToken.callCount;
      let retry = Array.from(container.querySelectorAll('button')).find(b => /Try Again|Retry/i.test(b.textContent));
      index.fireEvent.click(retry);
      await spec_helpers.waitForCondition(() => getToken.callCount > calls, 'the token read again');
    });
  });
  it('gets the token from the login model', async () => {
    await logIn();
    let github = answerEverything();
    build();
    await spec_helpers.waitForCondition(() => github.requestsFor('reviewsContainerQuery').length > 0, 'the query');
    spec_helpers.assert.strictEqual(github.requestsFor('reviewsContainerQuery')[0].headers.get('Authorization'), 'Bearer good-token');
  });
  describe('loading', () => {
    beforeEach(logIn);
    it('shows a loading spinner if the patch is being fetched', async () => {
      // GraphQL answers; the diff never does.
      let github = answerEverything();
      github.restRequests.length = 0;
      github.fetch.andCallFake((url, init) => String(url).endsWith('/graphql') ? window.Response && new Response(JSON.stringify(spec_reviewFakes.reviewsContainerResponse()), {
        status: 200
      }) : new Promise(() => {}));
      let {
        shows
      } = build();
      await new Promise(resolve => setTimeout(resolve, 200));
      spec_helpers.assert.isTrue(shows('.github-Loader'));
      spec_helpers.assert.isFalse(shows('.github-Reviews'));
    });
    it('shows a loading spinner if the repository data is being fetched', async () => {
      answerEverything();
      let loading = new lib_models_repository(repository.getWorkingDirectoryPath());
      // eslint-disable-next-line jasmine/no-global-setup
      afterEach(() => loading.destroy());
      spyOn(loading, 'getBranches').andReturn(new Promise(() => {}));
      let {
        shows
      } = build({
        repository: loading
      });
      await new Promise(resolve => setTimeout(resolve, 200));
      spec_helpers.assert.isTrue(shows('.github-Loader'));
      spec_helpers.assert.isFalse(shows('.github-Reviews'));
    });
    it('shows a loading spinner if the GraphQL query is still being performed', async () => {
      spec_githubFakes.fakeGithub({}, {
        rest: spec_reviewFakes.diffResponse
      });
      let {
        shows
      } = build();
      await new Promise(resolve => setTimeout(resolve, 200));
      spec_helpers.assert.isTrue(shows('.github-Loader'));
    });
  });
  it('shows an error view if the review comment aggregation fails', async () => {
    await logIn();
    let github = answerEverything();
    github.handlers.reviewSummariesAccumulatorRefetchQuery = () => ({
      errors: [{
        message: 'oh no'
      }]
    });
    github.handlers.reviewThreadsAccumulatorQuery = () => ({
      errors: [{
        message: 'not again'
      }]
    });
    let {
      text
    } = build();
    await spec_helpers.waitForCondition(() => (text().match(/Pagination error/g) ?? []).length === 2, 'two errors');
  });
  it('passes the patch and the pull request to the controller', async () => {
    await logIn();
    let github = answerEverything();
    let {
      shows
    } = build({
      owner: 'secret',
      repo: 'squirrel',
      number: 123
    });
    await spec_helpers.waitForCondition(() => shows('.github-Reviews'), 'the reviews view');
    spec_helpers.assert.include(github.restRequests[0], '/repos/secret/squirrel/pulls/123');
    spec_helpers.assert.deepEqual([github.requestsFor('reviewsContainerQuery')[0].variables.repoOwner, github.requestsFor('reviewsContainerQuery')[0].variables.repoName, github.requestsFor('reviewsContainerQuery')[0].variables.prNumber], ['secret', 'squirrel', 123]);
  });
  it('passes loaded repository data to the controller', async () => {
    await logIn();
    answerEverything();
    let getBranches = spyOn(repository, 'getBranches').andCallThrough();
    let {
      shows
    } = build();
    await spec_helpers.waitForCondition(() => shows('.github-Reviews'), 'the reviews view');
    spec_helpers.assert.isTrue(getBranches.wasCalled);
  });
  it('refreshes the reviews themselves on refetch', async () => {
    await logIn();
    let github = answerEverything();
    let {
      shows,
      container
    } = build();
    await spec_helpers.waitForCondition(() => shows('.github-Reviews'), 'the reviews view');
    await spec_helpers.waitForCondition(() => github.requestsFor('reviewSummariesAccumulatorRefetchQuery').length > 0, 'reviews loaded');
    let before = github.requestsFor('reviewSummariesAccumulatorRefetchQuery').length;
    let button = () => container.querySelector('.github-Reviews .icon-repo-sync');
    index.fireEvent.click(button());
    await spec_helpers.waitForCondition(() => github.requestsFor('reviewSummariesAccumulatorRefetchQuery').length > before, 'the reviews fetched again');
    // And the button stops showing that it's refreshing.
    await spec_helpers.waitForCondition(() => !button().classList.contains('refreshing'), 'refresh finished');
  });
  it('shows an error if the patch cannot be fetched', async () => {
    await logIn();
    let github = answerEverything();
    github.fetch.andCallFake(async url => String(url).endsWith('/graphql') ? new Response(JSON.stringify(spec_reviewFakes.reviewsContainerResponse()), {
      status: 200
    }) : new Response('nope', {
      status: 500,
      statusText: 'Internal Server Error'
    }));
    let {
      text
    } = build();
    await spec_helpers.waitForCondition(() => text().includes("Unable to fetch the pull request's diff"), 'the patch error');
    spec_helpers.assert.include(text(), 'Internal Server Error');
  });
  it('shows an error if the GraphQL query fails', async () => {
    await logIn();
    let github = answerEverything();
    github.handlers.reviewsContainerQuery = () => ({
      errors: [{
        message: "just didn't feel like it"
      }]
    });
    let {
      text,
      container
    } = build();
    await spec_helpers.waitForCondition(() => text().includes("just didn't feel like it"), 'the query error');
    let calls = github.requestsFor('reviewsContainerQuery').length;
    let retry = Array.from(container.querySelectorAll('button')).find(b => /Try Again|Retry/i.test(b.textContent));
    index.fireEvent.click(retry);
    await spec_helpers.waitForCondition(() => github.requestsFor('reviewsContainerQuery').length > calls, 'the query retried');
  });
});
