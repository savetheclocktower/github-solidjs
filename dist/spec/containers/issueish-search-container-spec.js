'use strict';

var lib_containers_issueishSearchContainer = require('../../lib/containers/issueish-search-container.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_search = require('../../lib/models/search.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_issueishFakes = require('../issueish-fakes.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../index3.js');
require('../../lib/controllers/issueish-list-controller.js');
require('@electron/remote');
require('../../lib/atom/menu-context.js');
require('../../lib/models/issueish.js');
require('../../moment.js');
require('../../_commonjsHelpers.js');
require('url');
require('../../console.js');
require('../../lib/models/build-status.js');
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
require('../../lib/atom/uri-pattern.js');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/hooks/use-pr-checks.js');
require('../../lib/accumulators/accumulator.js');
require('../../lib/queries/keys.js');
require('../../lib/views/check-run-view.js');
require('../../web.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/views/issueish-link.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/views/check-suite-view.js');
require('../../lib/views/issueish-list-view.js');
require('../../lib/views/accordion.js');
require('../../lib/views/query-error-tile.js');
require('../../lib/views/status-donut-chart.js');
require('../../lib/views/donut-chart.js');
require('../../lib/views/time-ago.js');
require('../../lib/solid-setup.js');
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
require('../../index5.js');

// Port changes: a fake GitHub answers the query, and what the original read
// from the list controller's props is read from the rendered list. The
// variable holding the search string is `searchQuery`.
describe('IssueishSearchContainer', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });
  function build(search = new lib_models_search.default('default', 'type:pr')) {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(lib_containers_issueishSearchContainer, {
          token: "good-token",
          get endpoint() {
            return lib_models_endpoint.getEndpoint('github.com');
          },
          search: search,
          onOpenIssueish: async () => ({}),
          onOpenSearch: () => {},
          onOpenReviews: async () => ({})
        });
      }
    }));
    let find = selector => container.querySelector(selector);
    let numbers = () => Array.from(container.querySelectorAll('.github-IssueishList-item--number'), el => el.textContent);
    return {
      container,
      find,
      numbers
    };
  }
  it('performs no query for a null Search', async () => {
    let github = spec_githubFakes.fakeGithub();
    let {
      find,
      numbers
    } = build(lib_models_search.NULL_SEARCH);
    await new Promise(resolve => setTimeout(resolve, 200));
    spec_helpers.assert.lengthOf(github.requestsFor('issueishSearchContainerQuery'), 0);
    spec_helpers.assert.isNull(find('.github-IssueishList-loading'));
    spec_helpers.assert.lengthOf(numbers(), 0);
  });
  it('renders a query for the Search', async () => {
    let github = spec_githubFakes.fakeGithub({
      issueishSearchContainerQuery: () => ({
        data: {
          search: {
            issueCount: 0,
            nodes: []
          }
        }
      })
    });
    build(new lib_models_search.default('pull requests', 'type:pr author:me'));
    await spec_helpers.waitForCondition(() => github.requestsFor('issueishSearchContainerQuery').length > 0, 'the query');
    let {
      variables
    } = github.requestsFor('issueishSearchContainerQuery')[0];
    spec_helpers.assert.strictEqual(variables.searchQuery, 'type:pr author:me');
    spec_helpers.assert.deepEqual([variables.first, variables.checkSuiteCount, variables.checkSuiteCursor, variables.checkRunCount, variables.checkRunCursor], [20, lib_helpers.CHECK_SUITE_PAGE_SIZE, null, lib_helpers.CHECK_RUN_PAGE_SIZE, null]);
  });
  it('passes an empty result list and an isLoading prop to the controller while loading', () => {
    let github = spec_githubFakes.fakeGithub();
    github.fetch.andReturn(new Promise(() => {}));
    let {
      find,
      numbers
    } = build();
    spec_helpers.assert.isNotNull(find('.github-IssueishList-loading'));
    spec_helpers.assert.lengthOf(numbers(), 0);
  });
  describe('when the query errors', () => {
    it('passes an empty result list and an error prop to the controller', async () => {
      spyOn(console, 'error');
      spec_githubFakes.fakeGithub({
        issueishSearchContainerQuery: () => ({
          errors: [{
            message: 'uh oh'
          }]
        })
      });
      let {
        find,
        numbers
      } = build();
      await spec_helpers.waitForCondition(() => !!find('.github-QueryErrorTile'), 'the error tile');
      spec_helpers.assert.include(find('.github-QueryErrorTile').textContent, 'uh oh');
      spec_helpers.assert.lengthOf(numbers(), 0);
    });
  });
  it('passes results to the controller', async () => {
    spec_githubFakes.fakeGithub({
      issueishSearchContainerQuery: () => ({
        data: {
          search: {
            issueCount: 2,
            nodes: [spec_issueishFakes.pullRequestResult({
              number: 1,
              states: null
            }), spec_issueishFakes.pullRequestResult({
              number: 2,
              states: null
            })]
          }
        }
      })
    });
    let {
      numbers
    } = build(new lib_models_search.default('pull requests', 'type:pr author:me'));
    await spec_helpers.waitForCondition(() => numbers().length === 2, 'the results');
    spec_helpers.assert.deepEqual(numbers(), ['#1', '#2']);
  });
});
