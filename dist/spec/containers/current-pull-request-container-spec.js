'use strict';

var lib_containers_currentPullRequestContainer = require('../../lib/containers/current-pull-request-container.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_models_branch = require('../../lib/models/branch.js');
var lib_models_branchSet = require('../../lib/models/branch-set.js');
var lib_models_remote = require('../../lib/models/remote.js');
var lib_models_remoteSet = require('../../lib/models/remote-set.js');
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
require('../../lib/atom/uri-pattern.js');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../console.js');
require('../../lib/models/build-status.js');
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
require('../../lib/views/create-pull-request-tile.js');
require('../../lib/models/endpoint.js');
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
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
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

describe('CurrentPullRequestContainer', () => {
  let origin = new lib_models_remote.default('origin', 'git@github.com:atom/github.git');
  let upstream = lib_models_branch.default.createRemoteTracking('refs/remotes/origin/master', 'origin', 'refs/heads/master');
  beforeEach(() => {
    jasmine.useRealClock();
  });
  function build(overrides = {}) {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(lib_containers_currentPullRequestContainer, solid.mergeProps({
          repository: {
            id: 'repo0',
            defaultBranchRef: {
              prefix: 'refs/heads/',
              name: 'master'
            }
          },
          token: "good-token",
          get endpoint() {
            return origin.getEndpoint();
          },
          remote: origin,
          remotes: new lib_models_remoteSet([origin]),
          branches: new lib_models_branchSet([new lib_models_branch.default('master', upstream, upstream, true)]),
          aheadCount: 0,
          pushInProgress: false,
          onOpenIssueish: async () => ({}),
          onOpenReviews: async () => ({}),
          onCreatePr: () => {}
        }, overrides));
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
  let response = nodes => ({
    data: {
      repository: nodes === null ? null : {
        ref: {
          associatedPullRequests: {
            totalCount: nodes.length,
            nodes
          }
        }
      }
    }
  });
  let pr = (number, repositoryId = 'repo0') => ({
    ...spec_issueishFakes.pullRequestResult({
      number,
      states: null
    }),
    repository: {
      id: repositoryId,
      name: 'github',
      owner: {
        login: 'atom'
      }
    }
  });
  /** Checks that nothing was asked of GitHub and the list is empty, not loading. */
  async function expectNoQuery(overrides) {
    let github = spec_githubFakes.fakeGithub();
    let {
      find,
      numbers
    } = build(overrides);
    await new Promise(resolve => setTimeout(resolve, 200));
    spec_helpers.assert.lengthOf(github.requestsFor('currentPullRequestContainerQuery'), 0);
    spec_helpers.assert.isNotNull(find('.github-Accordion'), 'the list is shown');
    spec_helpers.assert.isNull(find('.github-IssueishList-loading'));
    spec_helpers.assert.lengthOf(numbers(), 0);
  }
  it('performs no query without a head branch', async () => {
    await expectNoQuery({
      branches: new lib_models_branchSet()
    });
  });
  it('performs no query without an upstream remote', async () => {
    await expectNoQuery({
      branches: new lib_models_branchSet([new lib_models_branch.default('local', lib_models_branch.NULL_BRANCH, lib_models_branch.NULL_BRANCH, true)])
    });
  });
  it('performs no query without a valid push remote', async () => {
    let tracking = lib_models_branch.default.createRemoteTracking('remotes/nope/wat', 'nope', 'wat');
    await expectNoQuery({
      branches: new lib_models_branchSet([new lib_models_branch.default('local', lib_models_branch.NULL_BRANCH, tracking, true)])
    });
  });
  it('performs no query without a push remote on GitHub', async () => {
    let tracking = lib_models_branch.default.createRemoteTracking('remotes/elsewhere/wat', 'elsewhere', 'wat');
    await expectNoQuery({
      branches: new lib_models_branchSet([new lib_models_branch.default('local', lib_models_branch.NULL_BRANCH, tracking, true)]),
      remotes: new lib_models_remoteSet([new lib_models_remote.default('elsewhere', 'git@elsewhere.wtf:atom/github.git')])
    });
  });
  it('passes an empty result list and an isLoading prop to the controller while loading', async () => {
    let github = spec_githubFakes.fakeGithub();
    github.fetch.andReturn(new Promise(() => {}));
    let {
      find,
      numbers
    } = build();
    await spec_helpers.waitForCondition(() => !!find('.github-IssueishList-loading'), 'the loading tile');
    spec_helpers.assert.lengthOf(numbers(), 0);
  });
  it('passes an empty result list and an error prop to the controller when errored', async () => {
    spyOn(console, 'error');
    spec_githubFakes.fakeGithub({
      currentPullRequestContainerQuery: () => ({
        errors: [{
          message: 'oh no'
        }]
      })
    });
    let {
      find,
      numbers
    } = build();
    await spec_helpers.waitForCondition(() => !!find('.github-QueryErrorTile'), 'the error tile');
    spec_helpers.assert.lengthOf(numbers(), 0);
  });
  it('passes a configured pull request creation tile to the controller', async () => {
    spec_githubFakes.fakeGithub({
      currentPullRequestContainerQuery: () => response([])
    });
    let home = new lib_models_remote.default('home', 'git@github.com:atom/atom.git');
    let homeUpstream = lib_models_branch.default.createRemoteTracking('refs/remotes/home/feature', 'home', 'refs/heads/feature');
    let {
      find
    } = build({
      remote: home,
      remotes: new lib_models_remoteSet([home]),
      branches: new lib_models_branchSet([new lib_models_branch.default('feature', homeUpstream, homeUpstream, true)]),
      aheadCount: 2
    });
    // Ahead of an upstream with no PR: the tile offers to open one.
    await spec_helpers.waitForCondition(() => !!find('.github-CreatePullRequestTile-createPr'), 'the creation tile');
  });
  it('passes no results if the repository is not found', async () => {
    spec_githubFakes.fakeGithub({
      currentPullRequestContainerQuery: () => response(null)
    });
    let {
      find,
      numbers
    } = build();
    await spec_helpers.waitForCondition(() => !!find('.github-Accordion') && !find('.github-IssueishList-loading'), 'the list');
    await new Promise(resolve => setTimeout(resolve, 200));
    spec_helpers.assert.isNull(find('.github-QueryErrorTile'));
    spec_helpers.assert.lengthOf(numbers(), 0);
  });
  it('passes results to the controller', async () => {
    let github = spec_githubFakes.fakeGithub({
      currentPullRequestContainerQuery: () => response([pr(1), pr(2), pr(3)])
    });
    let {
      numbers
    } = build();
    await spec_helpers.waitForCondition(() => numbers().length === 3, 'three results');
    let {
      variables
    } = github.requestsFor('currentPullRequestContainerQuery')[0];
    spec_helpers.assert.deepEqual([variables.headOwner, variables.headName, variables.headRef], ['atom', 'github', 'refs/heads/master']);
  });
  it('filters out pull requests opened on different repositories', async () => {
    spec_githubFakes.fakeGithub({
      currentPullRequestContainerQuery: () => response([pr(1, 'repo0'), pr(2, 'someone-else')])
    });
    let {
      numbers
    } = build();
    await spec_helpers.waitForCondition(() => numbers().length > 0, 'the results');
    await new Promise(resolve => setTimeout(resolve, 100));
    spec_helpers.assert.deepEqual(numbers(), ['#1']);
  });
});
