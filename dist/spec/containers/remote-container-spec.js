'use strict';

var lib_containers_remoteContainer = require('../../lib/containers/remote-container.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_models_branch = require('../../lib/models/branch.js');
var lib_models_branchSet = require('../../lib/models/branch-set.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_remote = require('../../lib/models/remote.js');
var lib_models_remoteSet = require('../../lib/models/remote-set.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../index3.js');
require('../../lib/controllers/remote-controller.js');
require('../../console.js');
require('../../lib/views/loading-view.js');
require('../../web.js');
require('../../lib/controllers/issueish-searches-controller.js');
require('../../lib/atom-environment.js');
require('../../lib/models/search.js');
require('../../lib/containers/current-pull-request-container.js');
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
require('../../lib/models/build-status.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/hooks/use-pr-checks.js');
require('../../lib/accumulators/accumulator.js');
require('../../lib/queries/keys.js');
require('../../lib/views/check-run-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/atom/commands.js');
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
require('../../lib/containers/issueish-search-container.js');
require('../../lib/items/reviews-item.js');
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

// Port changes: a fake GitHub answers the query. "Renders the controller"
// checks that the searches it renders arrive, since the repository it passes
// down isn't otherwise visible.
describe('RemoteContainer', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });
  function build() {
    let origin = new lib_models_remote.default('origin', 'git@github.com:atom/github.git');
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(lib_containers_remoteContainer, {
          get endpoint() {
            return lib_models_endpoint.getEndpoint('github.com');
          },
          token: "good-token",
          refresher: {},
          pushInProgress: false,
          workingDirectory: "/some/dir",
          remote: origin,
          remotes: new lib_models_remoteSet([origin]),
          branches: new lib_models_branchSet([new lib_models_branch.default('master', lib_models_branch.NULL_BRANCH, lib_models_branch.NULL_BRANCH, true)]),
          aheadCount: 0,
          handleLogin: () => {},
          handleLogout: () => {},
          onPushBranch: () => {}
        });
      }
    }));
    return {
      container,
      find: selector => container.querySelector(selector)
    };
  }
  it('renders a loading spinner while the GraphQL query is being performed', async () => {
    let github = spec_githubFakes.fakeGithub();
    github.fetch.andReturn(new Promise(() => {}));
    let {
      find
    } = build();
    await spec_helpers.waitForCondition(() => !!find('.github-Loader'), 'the spinner');
  });
  it('renders an error message if the GraphQL query fails', async () => {
    spec_githubFakes.fakeGithub({
      remoteContainerQuery: () => ({
        errors: [{
          message: 'oh no!'
        }]
      })
    });
    let {
      container
    } = build();
    await spec_helpers.waitForCondition(() => (container.textContent ?? '').includes('oh no!'), 'the error');
  });
  it('renders the controller once results have arrived', async () => {
    let github = spec_githubFakes.fakeGithub({
      remoteContainerQuery: () => ({
        data: {
          repository: {
            id: 'the-repo',
            defaultBranchRef: {
              prefix: 'refs/heads/',
              name: 'devel'
            }
          }
        }
      }),
      issueishSearchContainerQuery: () => ({
        data: {
          search: {
            issueCount: 0,
            nodes: []
          }
        }
      })
    });
    let {
      find
    } = build();
    await spec_helpers.waitForCondition(() => !!find('.github-IssueishSearch'), 'the searches');
    spec_helpers.assert.deepEqual(github.requestsFor('remoteContainerQuery')[0].variables, {
      owner: 'atom',
      name: 'github'
    });
  });
});
