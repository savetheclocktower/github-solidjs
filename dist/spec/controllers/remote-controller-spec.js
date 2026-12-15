'use strict';

var index = require('../../index5.js');
var lib_controllers_remoteController = require('../../lib/controllers/remote-controller.js');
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
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../console.js');
require('../../lib/views/loading-view.js');
require('../../lib/controllers/issueish-searches-controller.js');
require('../../lib/atom-environment.js');
require('../../lib/models/search.js');
require('../../lib/containers/current-pull-request-container.js');
require('../../index3.js');
require('../../lib/controllers/issueish-list-controller.js');
require('@electron/remote');
require('../../lib/atom/menu-context.js');
require('../../lib/models/issueish.js');
require('../../moment.js');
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

// Port changes: `onCreatePr` is reached through the creation tile's button.
// Dropped: "increments a counter when onCreatePr is called" (telemetry).
describe('RemoteController', () => {
  spec_helpers.useSpecTimeout(15000);
  let remote = new lib_models_remote.default('origin', 'git@github.com:atom/github');
  beforeEach(() => {
    jasmine.useRealClock();
    spec_githubFakes.fakeGithub({
      currentPullRequestContainerQuery: () => ({
        data: {
          repository: {
            ref: {
              associatedPullRequests: {
                totalCount: 0,
                nodes: []
              }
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
  });
  function build() {
    let upstream = lib_models_branch.default.createRemoteTracking('refs/remotes/origin/feature', 'origin', 'refs/heads/feature');
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(lib_controllers_remoteController, {
          repository: {
            id: 'repo0',
            defaultBranchRef: {
              prefix: 'refs/heads/',
              name: 'master'
            }
          },
          get endpoint() {
            return lib_models_endpoint.getEndpoint('github.com');
          },
          token: "good-token",
          workingDirectory: "/some/dir",
          remote: remote,
          remotes: new lib_models_remoteSet([remote]),
          branches: new lib_models_branchSet([new lib_models_branch.default('feature', upstream, upstream, true)]),
          aheadCount: 0,
          pushInProgress: false,
          onPushBranch: () => {}
        });
      }
    }));
    return {
      container,
      find: selector => container.querySelector(selector)
    };
  }
  it('handles error when onCreatePr fails', async () => {
    let openExternal = spyOn(atom, 'openExternal').andReturn(Promise.reject(new Error('oh noes')));
    let errors = [];
    let onError = event => {
      errors.push(event.reason);
      event.preventDefault();
    };
    window.addEventListener('unhandledrejection', onError);
    try {
      let {
        find
      } = build();
      await spec_helpers.waitForCondition(() => !!find('.github-CreatePullRequestTile-createPr'), 'the button');
      index.fireEvent.click(find('.github-CreatePullRequestTile-createPr'));
      await spec_helpers.waitForCondition(() => openExternal.wasCalled, 'the open');
      spec_helpers.assert.include(openExternal.mostRecentCall.args[0], 'https://github.com/atom/github/compare/feature');
    } finally {
      window.removeEventListener('unhandledrejection', onError);
    }
  });
  it('renders issueish searches', async () => {
    let {
      find
    } = build();
    await spec_helpers.waitForCondition(() => !!find('.github-IssueishSearch'), 'the searches');
    let titles = Array.from(find('.github-IssueishSearch').querySelectorAll('.github-Accordion--leftTitle'), el => el.textContent);
    spec_helpers.assert.deepEqual(titles, ['Checked out pull request', 'Open pull requests']);
  });
});
