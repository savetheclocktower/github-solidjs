'use strict';

var index = require('../../index5.js');
var lib_atom_menuContext = require('../../lib/atom/menu-context.js');
var lib_controllers_issueishSearchesController = require('../../lib/controllers/issueish-searches-controller.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_items_issueishDetailItem = require('../../lib/items/issueish-detail-item.js');
var lib_items_reviewsItem = require('../../lib/items/reviews-item.js');
var lib_models_branch = require('../../lib/models/branch.js');
var lib_models_branchSet = require('../../lib/models/branch-set.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_remote = require('../../lib/models/remote.js');
var lib_models_remoteSet = require('../../lib/models/remote-set.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_issueishFakes = require('../issueish-fakes.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('@electron/remote');
require('../../lib/atom-environment.js');
require('../../lib/models/search.js');
require('../../lib/containers/current-pull-request-container.js');
require('../../index3.js');
require('../../lib/controllers/issueish-list-controller.js');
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
require('../../console.js');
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
require('../../lib/views/check-suite-view.js');
require('../../lib/views/issueish-list-view.js');
require('../../lib/views/accordion.js');
require('../../lib/views/query-error-tile.js');
require('../../lib/views/status-donut-chart.js');
require('../../lib/views/donut-chart.js');
require('../../lib/views/time-ago.js');
require('../../lib/views/create-pull-request-tile.js');
require('../../lib/containers/issueish-search-container.js');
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

describe('IssueishSearchesController', () => {
  let origin = new lib_models_remote.default('origin', 'git@github.com:atom/github.git');
  let menus;
  let fakeMenus = {
    createMenu: () => {
      let items = [];
      menus.push(items);
      return {
        append: item => items.push(item),
        popup: () => {}
      };
    },
    createMenuItem: options => options
  };
  beforeEach(() => {
    jasmine.useRealClock();
    menus = [];
  });
  let github;
  function build() {
    github = spec_githubFakes.fakeGithub({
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
            issueCount: 1,
            nodes: [spec_issueishFakes.pullRequestResult({
              number: 123,
              states: null
            })]
          }
        }
      })
    });
    let upstream = lib_models_branch.default.createRemoteTracking('origin/master', 'origin', 'refs/heads/master');
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(lib_atom_menuContext.MenuContext.Provider, {
          value: fakeMenus,
          get children() {
            return solid.createComponent(lib_controllers_issueishSearchesController, {
              token: "good-token",
              get endpoint() {
                return lib_models_endpoint.getEndpoint('github.com');
              },
              repository: {
                id: 'repo0',
                defaultBranchRef: {
                  prefix: 'refs/heads/',
                  name: 'master'
                }
              },
              workingDirectory: "/some/dir",
              remote: origin,
              remotes: new lib_models_remoteSet([origin]),
              branches: new lib_models_branchSet([new lib_models_branch.default('master', upstream, upstream, true)]),
              aheadCount: 0,
              pushInProgress: false,
              onCreatePr: () => {}
            });
          }
        });
      }
    }));
    let lists = () => Array.from(container.querySelectorAll('.github-Accordion'));
    let searchItem = () => lists()[1]?.querySelector('.github-Accordion-listItem') ?? null;
    return {
      container,
      lists,
      searchItem
    };
  }
  it('renders a CurrentPullRequestContainer', async () => {
    let {
      lists
    } = build();
    await spec_helpers.waitForCondition(() => lists().length > 0, 'the lists');
    spec_helpers.assert.strictEqual(lists()[0].querySelector('.github-Accordion--leftTitle').textContent, 'Checked out pull request');
    await spec_helpers.waitForCondition(() => github.requestsFor('currentPullRequestContainerQuery').length > 0, 'its query');
    spec_helpers.assert.strictEqual(github.requestsFor('currentPullRequestContainerQuery')[0].variables.headOwner, 'atom');
  });
  it('renders an IssueishSearchContainer for each Search', async () => {
    let {
      lists
    } = build();
    await spec_helpers.waitForCondition(() => lists().length === 2, 'the lists');
    spec_helpers.assert.strictEqual(lists()[1].querySelector('.github-Accordion--leftTitle').textContent, 'Open pull requests');
    await spec_helpers.waitForCondition(() => github.requestsFor('issueishSearchContainerQuery').length > 0, 'its query');
    spec_helpers.assert.include(String(github.requestsFor('issueishSearchContainerQuery')[0].variables.searchQuery), 'repo:atom/github');
  });
  it('passes a handler to open an issueish pane', async () => {
    let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve({}));
    let {
      searchItem
    } = build();
    await spec_helpers.waitForCondition(() => !!searchItem(), 'a result');
    index.fireEvent.click(searchItem());
    spec_helpers.assert.deepEqual(open.mostRecentCall.args, [lib_items_issueishDetailItem.default.buildURI({
      host: 'github.com',
      owner: 'atom',
      repo: 'github',
      number: 123,
      workdir: '/some/dir'
    }), {
      pending: true,
      searchAllPanes: true
    }]);
  });
  it('passes a handler to open reviews', async () => {
    let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve({}));
    let {
      searchItem
    } = build();
    await spec_helpers.waitForCondition(() => !!searchItem(), 'a result');
    index.fireEvent.click(searchItem().querySelector('.github-IssueishList-item--menu'));
    menus[menus.length - 1].find(i => i.label === 'See reviews').click();
    spec_helpers.assert.strictEqual(open.mostRecentCall.args[0], lib_items_reviewsItem.buildURI({
      host: 'github.com',
      owner: 'atom',
      repo: 'github',
      number: '123',
      workdir: '/some/dir'
    }));
  });
});
