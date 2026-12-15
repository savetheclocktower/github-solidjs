'use strict';

var atom = require('atom');
var index = require('../../index5.js');
var lib_helpers = require('../../helpers.js');
var lib_controllers_githubTabController = require('../../lib/controllers/github-tab-controller.js');
var lib_models_branch = require('../../lib/models/branch.js');
var lib_models_branchSet = require('../../lib/models/branch-set.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_githubLoginModel = require('../../lib/models/github-login-model.js');
var lib_models_refresher = require('../../lib/models/refresher.js');
var lib_models_remote = require('../../lib/models/remote.js');
var lib_models_remoteSet = require('../../lib/models/remote-set.js');
var lib_shared_keytarStrategy = require('../../lib/shared/keytar-strategy.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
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
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../use-github-client.js');
require('../../graphql.web.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../lib/atom-environment.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/views/github-tab-view.js');
require('../../lib/containers/github-tab-header-container.js');
require('../../index3.js');
require('../../lib/controllers/github-tab-header-controller.js');
require('../../lib/views/github-tab-header-view.js');
require('../../lib/graphql/index.js');
require('../../lib/queries/keys.js');
require('../../lib/containers/remote-container.js');
require('../../lib/controllers/remote-controller.js');
require('../../lib/views/loading-view.js');
require('../../lib/controllers/issueish-searches-controller.js');
require('../../lib/models/search.js');
require('../../lib/containers/current-pull-request-container.js');
require('../../lib/controllers/issueish-list-controller.js');
require('@electron/remote');
require('../../lib/atom/menu-context.js');
require('../../lib/models/issueish.js');
require('../../moment.js');
require('../../lib/models/build-status.js');
require('../../lib/hooks/use-pr-checks.js');
require('../../lib/accumulators/accumulator.js');
require('../../lib/views/check-run-view.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/atom/commands.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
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
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/github-blank-nolocal.js');
require('../../lib/views/github-blank-noremote.js');
require('../../lib/views/github-blank-uninitialized.js');
require('../../lib/views/remote-selector-view.js');
require('crypto');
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

// Port changes: the controller's handlers are reached through the rendered
// tab (the remote selector, the "publish" prompt, the login view, the error
// view's logout button) rather than the view's props. The endpoint is
// observed through login, which stores the token under the current
// endpoint's account. Dropped: login/logout metrics (telemetry removed).
// Deferred: "pushes a branch" is reachable only through RemoteController's
// pull request tile, which needs two more GitHub queries and opens a
// browser; the RemoteController spec covers that path.
describe('GitHubTabController', () => {
  let repository;
  let loginModel;
  const DOTCOM = lib_models_endpoint.getEndpoint('github.com');
  beforeEach(async () => {
    jasmine.useRealClock();
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    spyOn(window, 'fetch').andReturn(new Promise(() => {}));
    loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
    repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository());
  });
  function build(overrides = {}) {
    let repo = overrides.repository ?? repository;
    let props = {
      refresher: new lib_models_refresher(),
      loginModel,
      token: '1234',
      workingDirectory: repo.getWorkingDirectoryPath(),
      repository: repo,
      allRemotes: new lib_models_remoteSet(),
      githubRemotes: new lib_models_remoteSet(),
      currentRemote: lib_models_remote.NULL_REMOTE,
      branches: new lib_models_branchSet(),
      currentBranch: lib_models_branch.NULL_BRANCH,
      aheadCount: 0,
      manyRemotesAvailable: false,
      pushInProgress: false,
      isLoading: false,
      currentWorkDir: repo.getWorkingDirectoryPath() ?? undefined,
      changeWorkingDirectory: async () => {},
      setContextLock: async () => {},
      contextLocked: false,
      onDidChangeWorkDirs: () => new atom.Disposable(),
      getCurrentWorkDirs: () => [],
      openCreateDialog: () => {},
      openPublishDialog: () => {},
      openCloneDialog: () => {},
      openGitTab: () => {},
      ...overrides
    };
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_githubTabController, props));
    let button = pattern => Array.from(result.container.querySelectorAll('button')).find(b => pattern.test(b.textContent));
    return {
      ...result,
      button
    };
  }
  /** Logs in through the login view with `token`. */
  async function logInThroughView(h, token) {
    index.fireEvent.click(h.button(/^\s*Login\s*$/));
    let input = h.container.querySelector('.github-GithubLoginView input[type="text"]');
    input.value = token;
    index.fireEvent.input(input);
    index.fireEvent.click(h.button(/^\s*Login\s*$/));
  }
  describe('derived view props', () => {
    it('logs in against the endpoint of the current GitHub remote when one exists', async () => {
      let remote = new lib_models_remote.default('hub', 'git@github.com:some/repo.git');
      let h = build({
        token: lib_shared_keytarStrategy.UNAUTHENTICATED,
        currentRemote: remote
      });
      await logInThroughView(h, 'good-token');
      await spec_helpers.waitForCondition(async () => (await loginModel.getToken(remote.getEndpoint().getLoginAccount())) === 'good-token', 'token stored');
    });
    it('defaults the endpoint to dotcom', async () => {
      let h = build({
        token: lib_shared_keytarStrategy.UNAUTHENTICATED,
        currentRemote: lib_models_remote.NULL_REMOTE
      });
      await logInThroughView(h, 'good-token');
      await spec_helpers.waitForCondition(async () => (await loginModel.getToken(DOTCOM.getLoginAccount())) === 'good-token', 'token stored');
    });
  });
  describe('actions', () => {
    it('chooses a remote', async () => {
      let setConfig = spyOn(repository, 'setConfig').andReturn(Promise.resolve());
      let remote = new lib_models_remote.default('aaa', 'git@github.com:aaa/aaa.git');
      let {
        container
      } = build({
        githubRemotes: new lib_models_remoteSet([remote]),
        manyRemotesAvailable: true
      });
      let link = Array.from(container.querySelectorAll('.github-RemoteSelector a, .github-RemoteSelector button')).find(el => el.textContent.includes('aaa'));
      let event = new MouseEvent('click', {
        bubbles: true,
        cancelable: true
      });
      link.dispatchEvent(event);
      spec_helpers.assert.isTrue(event.defaultPrevented);
      spec_helpers.assert.deepEqual(setConfig.mostRecentCall.args, ['atomGithub.currentRemote', 'aaa']);
    });
    it('opens the publish dialog on the active repository', async () => {
      let empty = await spec_helpers.buildRepository(lib_helpers.temp.mkdirSync());
      let openPublishDialog = jasmine.createSpy('openPublishDialog');
      let h = build({
        repository: empty,
        openPublishDialog
      });
      index.fireEvent.click(h.button(/publish on GitHub/i));
      spec_helpers.assert.strictEqual(openPublishDialog.mostRecentCall.args[0], empty);
    });
    it('handles a login', async () => {
      let h = build({
        token: lib_shared_keytarStrategy.UNAUTHENTICATED
      });
      await logInThroughView(h, 'good-token');
      await spec_helpers.waitForCondition(async () => (await loginModel.getToken(DOTCOM.getLoginAccount())) === 'good-token', 'token stored');
    });
    it('handles a logout', async () => {
      await loginModel.setToken(DOTCOM.getLoginAccount(), 'good-token');
      // A token that couldn't be used shows an error view, with a logout button.
      let h = build({
        token: new Error('keychain trouble')
      });
      await spec_helpers.waitForCondition(() => !!h.button(/Logout/i), 'the logout button');
      index.fireEvent.click(h.button(/Logout/i));
      await spec_helpers.waitForCondition(async () => (await loginModel.getToken(DOTCOM.getLoginAccount())) === lib_shared_keytarStrategy.UNAUTHENTICATED, 'token removed');
    });
  });
});
