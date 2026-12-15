'use strict';

var atom = require('atom');
var solid = require('../../solid.js');
var lib_containers_githubTabContainer = require('../../lib/containers/github-tab-container.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_githubLoginModel = require('../../lib/models/github-login-model.js');
var lib_models_refresher = require('../../lib/models/refresher.js');
var lib_models_repository = require('../../lib/models/repository.js');
var lib_shared_keytarStrategy = require('../../lib/shared/keytar-strategy.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../index4.js');
require('../../lib/models/branch.js');
require('../../lib/models/branch-set.js');
require('util');
require('../../helpers.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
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
require('../../lib/models/operation-state-observer.js');
require('../../lib/models/remote.js');
require('../../lib/models/remote-set.js');
require('../../lib/controllers/github-tab-controller.js');
require('../../web.js');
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
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/models/file-system-change-observer.js');
require('../utils.js');
require('../../index5.js');

// Port changes: the original rendered ObserveModel's children by hand with
// chosen data and read GitHubTabController's props. These render the real
// container and read the tab it produces: which view shows, the remote
// selector's entries, and the GitHub queries sent for the chosen remote
// (`fetch` is a spy that never answers). The refresher is the container's
// own, so its triggers are counted on `Refresher.prototype.trigger`.
describe('GitHubTabContainer', () => {
  let repository;
  let loginModel;
  let fetch;
  beforeEach(async () => {
    jasmine.useRealClock();
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    fetch = spyOn(window, 'fetch').andReturn(new Promise(() => {}));
    loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
    // (In specs, the login model's scope check only accepts `good-token`.)
    await loginModel.setToken(lib_models_endpoint.getEndpoint('github.com').getLoginAccount(), 'good-token');
    repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository());
  });
  function build(repo = repository) {
    let [current, setCurrent] = solid.createSignal(repo);
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_containers_githubTabContainer, {
      get repository() {
        return current();
      },
      loginModel: loginModel,
      get currentWorkDir() {
        return repo.getWorkingDirectoryPath() ?? '';
      },
      contextLocked: false,
      setContextLock: async () => {},
      changeWorkingDirectory: async () => {},
      onDidChangeWorkDirs: () => new atom.Disposable(),
      getCurrentWorkDirs: () => [],
      openCreateDialog: () => {},
      openPublishDialog: () => {},
      openCloneDialog: () => {},
      openGitTab: () => {}
    }));
    let content = () => result.container.querySelector('.github-GitHub-content');
    let shows = selector => !!content()?.querySelector(selector);
    return {
      ...result,
      setRepository: setCurrent,
      content,
      shows
    };
  }
  /** Bodies of the GraphQL requests sent so far. */
  let requestBodies = () => fetch.argsForCall.map(([, init]) => String(init?.body ?? ''));
  describe('refresher', () => {
    let trigger;
    function stubOperations(repo) {
      let states = repo.getOperationStates();
      return {
        fetch: spyOn(states, 'isFetchInProgress').andReturn(false),
        push: spyOn(states, 'isPushInProgress').andReturn(false),
        pull: spyOn(states, 'isPullInProgress').andReturn(false)
      };
    }
    function simulateOperation(repo, stub, middle = () => {}) {
      let emit = () => repo.emitter.emit('did-update');
      stub.andReturn(true);
      emit();
      middle();
      stub.andReturn(false);
      emit();
    }
    beforeEach(() => {
      trigger = spyOn(lib_models_refresher.prototype, 'trigger').andCallThrough();
    });
    it('triggers a refresh when the current repository completes a fetch, push, or pull', () => {
      let ops = stubOperations(repository);
      build();
      spec_helpers.assert.strictEqual(trigger.callCount, 0);
      simulateOperation(repository, ops.fetch, () => spec_helpers.assert.strictEqual(trigger.callCount, 0));
      spec_helpers.assert.strictEqual(trigger.callCount, 1);
      simulateOperation(repository, ops.push, () => spec_helpers.assert.strictEqual(trigger.callCount, 1));
      spec_helpers.assert.strictEqual(trigger.callCount, 2);
      simulateOperation(repository, ops.pull, () => spec_helpers.assert.strictEqual(trigger.callCount, 2));
      spec_helpers.assert.strictEqual(trigger.callCount, 3);
    });
    it('un-observes an old repository and observes a new one', async () => {
      let ops = stubOperations(repository);
      let other = await spec_helpers.buildRepository(await spec_helpers.cloneRepository());
      let otherOps = stubOperations(other);
      let {
        setRepository
      } = build();
      setRepository(other);
      simulateOperation(repository, ops.fetch);
      spec_helpers.assert.strictEqual(trigger.callCount, 0);
      simulateOperation(other, otherOps.fetch);
      spec_helpers.assert.strictEqual(trigger.callCount, 1);
    });
    it('preserves the observer when the repository is unchanged', () => {
      let ops = stubOperations(repository);
      let {
        setRepository
      } = build();
      setRepository(repository);
      simulateOperation(repository, ops.fetch);
      spec_helpers.assert.strictEqual(trigger.callCount, 1);
    });
    it('un-observes the repository when unmounting', () => {
      let ops = stubOperations(repository);
      let {
        unmount
      } = build();
      unmount();
      simulateOperation(repository, ops.fetch);
      spec_helpers.assert.strictEqual(trigger.callCount, 0);
    });
  });
  describe('before and while loading', () => {
    it('shows the tab loading while the repository loads', async () => {
      let loadingRepo = new lib_models_repository(await spec_helpers.cloneRepository());
      // eslint-disable-next-line jasmine/no-global-setup
      afterEach(() => loadingRepo.destroy());
      spec_helpers.assert.isTrue(loadingRepo.isLoading());
      let {
        shows,
        container
      } = build(loadingRepo);
      // Record whether a blank view ("no local repository", "no remotes")
      // ever shows before the repository finishes loading. (Once loaded, it
      // has no GitHub remotes, so the tab rightly moves on to one.)
      let sawBlank = shows('.github-Blank');
      let observer = new MutationObserver(() => {
        if (loadingRepo.isLoading() && shows('.github-Blank')) sawBlank = true;
      });
      observer.observe(container, {
        childList: true,
        subtree: true
      });
      spec_helpers.assert.isTrue(shows('.github-Loader'));
      await loadingRepo.getLoadPromise();
      observer.disconnect();
      spec_helpers.assert.isFalse(sawBlank, 'a blank view while loading');
    });
  });
  describe('when absent', () => {
    it('shows the no-local view', async () => {
      let {
        shows
      } = build(lib_models_repository.absent());
      await spec_helpers.waitForCondition(() => shows('.github-NoLocal'), 'the no-local view');
    });
  });
  describe('once loaded', () => {
    async function installRemotes(...remotes) {
      for (let [name, url] of remotes) {
        await repository.addRemote(name, url);
      }
    }
    let nonGitHub = ['no', 'git@elsewhere.com:abc/def.git'];
    let github0 = ['yes0', 'git@github.com:user/repo0.git'];
    let github1 = ['yes1', 'git@github.com:user/repo1.git'];
    let selectorEntries = content => Array.from(content.querySelectorAll('.github-RemoteSelector li button'), b => b.textContent.split(' ')[0]);
    it('derives the subset of GitHub remotes', async () => {
      await installRemotes(nonGitHub, github0, github1);
      let {
        shows,
        content
      } = build();
      await spec_helpers.waitForCondition(() => shows('.github-RemoteSelector'), 'the remote selector');
      spec_helpers.assert.deepEqual(selectorEntries(content()).sort(), ['yes0', 'yes1']);
    });
    it('derives the current branch', async () => {
      await installRemotes(nonGitHub, github0, github1);
      let {
        shows,
        content
      } = build();
      await spec_helpers.waitForCondition(() => shows('.github-RemoteSelector'), 'the remote selector');
      let head = (await repository.getBranches()).getHeadBranch().getName();
      spec_helpers.assert.strictEqual(content().querySelector('.github-RemoteSelector strong').textContent, head);
    });
    it('identifies the current remote from the config key', async () => {
      await repository.setConfig('atomGithub.currentRemote', 'yes1');
      await installRemotes(nonGitHub, github0, github1);
      let {
        shows
      } = build();
      await spec_helpers.waitForCondition(() => requestBodies().some(b => b.includes('repo1')), 'a query for repo1');
      spec_helpers.assert.isFalse(shows('.github-RemoteSelector'));
      spec_helpers.assert.isFalse(requestBodies().some(b => b.includes('repo0')));
    });
    it('identifies the current remote as the only GitHub remote', async () => {
      await installRemotes(nonGitHub, github0);
      build();
      await spec_helpers.waitForCondition(() => requestBodies().some(b => b.includes('repo0')), 'a query for repo0');
    });
    it('identifies when there are multiple GitHub remotes available', async () => {
      await installRemotes(nonGitHub, github0, github1);
      let {
        shows
      } = build();
      await spec_helpers.waitForCondition(() => shows('.github-RemoteSelector'), 'the remote selector');
      spec_helpers.assert.isFalse(requestBodies().some(b => b.includes('repo0') || b.includes('repo1')));
    });
    it('renders the controller with the token', async () => {
      await installRemotes(nonGitHub, github0);
      let {
        shows
      } = build();
      await spec_helpers.waitForCondition(() => fetch.wasCalled, 'a GitHub query');
      let headers = new Headers(fetch.mostRecentCall.args[1].headers);
      spec_helpers.assert.strictEqual(headers.get('Authorization'), 'Bearer good-token');
      spec_helpers.assert.isFalse(shows('.github-GithubLoginView'));
    });
  });
});
