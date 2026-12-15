'use strict';

var web = require('../../web.js');
var atom = require('atom');
var index = require('../../index5.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_models_branch = require('../../lib/models/branch.js');
var lib_models_branchSet = require('../../lib/models/branch-set.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_refresher = require('../../lib/models/refresher.js');
var lib_models_remote = require('../../lib/models/remote.js');
var lib_models_remoteSet = require('../../lib/models/remote-set.js');
var lib_models_repository = require('../../lib/models/repository.js');
var lib_shared_keytarStrategy = require('../../lib/shared/keytar-strategy.js');
var lib_views_githubTabView = require('../../lib/views/github-tab-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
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
require('../../index4.js');
require('../../lib/action-pipeline.js');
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
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/models/file-system-change-observer.js');
require('../utils.js');

// Port changes: what's rendered is checked in the DOM (each view's root
// class) instead of by component name. GitHub never answers (`fetch` is
// stubbed to hang), so views that query it stay loading. "Renders a
// RemoteContainer" checks that the remote's view appears; pushing from it is
// covered by the RemoteController spec.
describe('GitHubTabView', () => {
  beforeEach(() => {
    jasmine.useRealClock();
    spyOn(window, 'fetch').andReturn(new Promise(() => {}));
  });
  function build(overrides = {}) {
    let repository = overrides.repository ?? lib_models_repository.absent();
    let props = {
      refresher: new lib_models_refresher(),
      endpoint: lib_models_endpoint.getEndpoint('github.com'),
      token: '1234',
      workingDirectory: repository.getWorkingDirectoryPath() ?? undefined,
      getCurrentWorkDirs: () => [],
      changeWorkingDirectory: async () => {},
      contextLocked: false,
      setContextLock: async () => {},
      repository,
      remotes: new lib_models_remoteSet(),
      currentRemote: lib_models_remote.NULL_REMOTE,
      manyRemotesAvailable: false,
      isLoading: false,
      branches: new lib_models_branchSet(),
      currentBranch: lib_models_branch.NULL_BRANCH,
      pushInProgress: false,
      handleLogin: () => {},
      handleLogout: () => {},
      handleTokenRetry: () => {},
      handlePushBranch: () => {},
      handleRemoteSelect: async () => {},
      onDidChangeWorkDirs: () => new atom.Disposable(),
      openCreateDialog: () => {},
      openBoundPublishDialog: () => {},
      openCloneDialog: () => {},
      openGitTab: () => {},
      ...overrides
    };
    // GitHubTabController provides the client around the view.
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      get token() {
        return web.memo(() => typeof props.token === 'string')() ? props.token : null;
      },
      get children() {
        return solid.createComponent(lib_views_githubTabView, props);
      }
    }));
    let content = () => result.container.querySelector('.github-GitHub-content');
    let shows = selector => !!content().querySelector(selector);
    return {
      ...result,
      content,
      shows
    };
  }
  it('renders a LoadingView if the token is still loading', () => {
    spec_helpers.assert.isTrue(build({
      token: null
    }).shows('.github-Loader'));
  });
  it('renders a login view if the token is missing or incorrect', () => {
    spec_helpers.assert.isTrue(build({
      token: lib_shared_keytarStrategy.UNAUTHENTICATED
    }).shows('.github-GithubLoginView'));
  });
  it('renders a login view with a custom message if the token has insufficient scopes', () => {
    let {
      shows,
      content
    } = build({
      token: lib_shared_keytarStrategy.INSUFFICIENT
    });
    spec_helpers.assert.isTrue(shows('.github-GithubLoginView'));
    spec_helpers.assert.include(content().textContent, 'no longer has sufficient authorizations');
  });
  it('renders an error view if there was an error acquiring the token', () => {
    let handleTokenRetry = jasmine.createSpy('handleTokenRetry');
    let {
      content
    } = build({
      token: new Error('oh no'),
      handleTokenRetry
    });
    spec_helpers.assert.include(content().textContent, 'oh no');
    let retry = Array.from(content().querySelectorAll('button')).find(b => /Try Again|Retry/i.test(b.textContent));
    spec_helpers.assert.isDefined(retry);
    index.fireEvent.click(retry);
    spec_helpers.assert.isTrue(handleTokenRetry.wasCalled);
  });
  it('renders a LoadingView if data is still loading', () => {
    spec_helpers.assert.isTrue(build({
      isLoading: true
    }).shows('.github-Loader'));
  });
  it('renders a no-local view when no local repository is found', () => {
    spec_helpers.assert.isTrue(build({
      repository: lib_models_repository.absent()
    }).shows('.github-NoLocal'));
  });
  it('renders a uninitialized view when a local repository is not initialized', async () => {
    let repository = await spec_helpers.buildRepository(lib_helpers.temp.mkdirSync());
    spec_helpers.assert.isTrue(build({
      repository
    }).shows('.github-Local-Uninit'));
  });
  it('renders a no-remote view when the local repository has no remotes', async () => {
    let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository());
    spec_helpers.assert.isTrue(build({
      repository,
      currentRemote: lib_models_remote.NULL_REMOTE,
      manyRemotesAvailable: false
    }).shows('.github-Local-NoRemotes'));
  });
  it('renders a RemoteContainer if a remote has been chosen', async () => {
    let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository());
    let currentRemote = new lib_models_remote.default('aaa', 'git@github.com:aaa/bbb.git');
    let {
      shows
    } = build({
      repository,
      currentRemote,
      currentBranch: new lib_models_branch.default('bbb')
    });
    // None of the other views; the remote's own view is loading from GitHub.
    spec_helpers.assert.isFalse(shows('.github-Blank'));
    spec_helpers.assert.isFalse(shows('.github-RemoteSelector'));
    await spec_helpers.waitForCondition(() => shows('.github-Loader'), 'the remote loading');
  });
  it('renders a RemoteSelectorView when many remote choices are available', async () => {
    let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository());
    let remote = new lib_models_remote.default('upstream', 'git@github.com:aaa/bbb.git');
    let remotes = new lib_models_remoteSet([remote]);
    let handleRemoteSelect = jasmine.createSpy('handleRemoteSelect').andReturn(Promise.resolve());
    let {
      shows,
      content
    } = build({
      repository,
      remotes,
      currentRemote: lib_models_remote.NULL_REMOTE,
      manyRemotesAvailable: true,
      handleRemoteSelect
    });
    spec_helpers.assert.isTrue(shows('.github-RemoteSelector'));
    let link = Array.from(content().querySelectorAll('.github-RemoteSelector a, .github-RemoteSelector button')).find(el => el.textContent.includes('upstream'));
    index.fireEvent.click(link);
    spec_helpers.assert.isTrue(handleRemoteSelect.wasCalled);
    spec_helpers.assert.strictEqual(handleRemoteSelect.mostRecentCall.args[1], remote);
  });
  it('calls changeWorkingDirectory when a project is selected', () => {
    let changeWorkingDirectory = jasmine.createSpy('changeWorkingDirectory').andReturn(Promise.resolve());
    let {
      container
    } = build({
      currentRemote: new lib_models_remote.default('aaa', 'git@github.com:aaa/bbb.git'),
      changeWorkingDirectory,
      getCurrentWorkDirs: () => ['/one', '/some-path'],
      token: lib_shared_keytarStrategy.UNAUTHENTICATED
    });
    let select = container.querySelector('.github-Project-path');
    select.value = '/some-path';
    index.fireEvent.change(select);
    spec_helpers.assert.deepEqual(changeWorkingDirectory.mostRecentCall?.args, ['/some-path']);
  });
});
