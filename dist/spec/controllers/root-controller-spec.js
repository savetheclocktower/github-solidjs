'use strict';

var index = require('../../index.js');
var path = require('path');
var lib_helpers = require('../../helpers.js');
var solid = require('../../solid.js');
var lib_controllers_rootController = require('../../lib/controllers/root-controller.js');
var lib_controllers_dialogsController = require('../../lib/controllers/dialogs-controller.js');
var lib_controllers_tabTracker = require('../../lib/controllers/tab-tracker.js');
var lib_getRepoPipelineManager = require('../../lib/get-repo-pipeline-manager.js');
var lib_items_changedFileItem = require('../../lib/items/changed-file-item.js');
var lib_items_commitDetailItem = require('../../lib/items/commit-detail-item.js');
var lib_items_commitPreviewItem = require('../../lib/items/commit-preview-item.js');
var lib_items_gitTabItem = require('../../lib/items/git-tab-item.js');
var lib_items_issueishDetailItem = require('../../lib/items/issueish-detail-item.js');
var lib_models_conflicts_resolutionProgress = require('../../lib/models/conflicts/resolution-progress.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_githubLoginModel = require('../../lib/models/github-login-model.js');
var lib_models_repository = require('../../lib/models/repository.js');
var lib_models_workdirContextPool = require('../../lib/models/workdir-context-pool.js');
var lib_packageConfig = require('../../lib/package-config.js');
var lib_shared_keytarStrategy = require('../../lib/shared/keytar-strategy.js');
var lib_switchboard = require('../../lib/switchboard.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('os');
require('events');
require('../../lib/models/author.js');
require('../../web.js');
require('../../index4.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/pane-item-host.js');
require('../../event-kit.js');
require('../../lib/atom/status-bar.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/conflicts/conflict.js');
require('../../lib/models/conflicts/banner.js');
require('../../lib/models/conflicts/marker-tools.js');
require('../../lib/models/conflicts/parser/index.js');
require('../../lib/models/conflicts/position.js');
require('../../lib/models/conflicts/parser/noop-visitor.js');
require('../../lib/models/conflicts/parser/adapter.js');
require('../../lib/models/conflicts/separator.js');
require('../../lib/models/conflicts/side.js');
require('../../lib/models/conflicts/source.js');
require('../../lib/object-format.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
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
require('../../console.js');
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
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/containers/comment-decorations-container.js');
require('../../index3.js');
require('../../lib/controllers/comment-decorations-controller.js');
require('../../lib/atom/gutter.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/models/pull-request-checkout.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/items/reviews-item.js');
require('../../lib/controllers/editor-comment-decorations-controller.js');
require('../../lib/atom/decoration.js');
require('../../marker.js');
require('../../lib/models/comment-position.js');
require('@pulsar-edit/whats-my-line');
require('../../lib/controllers/comment-gutter-decoration-controller.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/hooks/use-comment-translations.js');
require('../../use-github-client.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/views/offline-view.js');
require('../../lib/queries/keys.js');
require('../../lib/containers/aggregated-reviews-container.js');
require('../../lib/accumulators/review-comments-accumulator.js');
require('../../lib/controllers/emoji-reactions-controller.js');
require('../../lib/mutations/add-reaction.js');
require('../../lib/mutations/remove-reaction.js');
require('../../lib/views/emoji-reactions-view.js');
require('../../lib/atom/tooltip.js');
require('../../lib/controllers/reaction-picker-controller.js');
require('../../lib/views/reaction-picker-view.js');
require('../../lib/accumulators/accumulator.js');
require('../../lib/accumulators/review-summaries-accumulator.js');
require('../../moment.js');
require('../../lib/accumulators/review-threads-accumulator.js');
require('../../lib/containers/pr-patch-container.js');
require('../../lib/models/patch/filter.js');
require('../../lib/items/changed-file-item-view.js');
require('../../lib/containers/changed-file-container.js');
require('../../lib/controllers/changed-file-controller.js');
require('../../lib/controllers/multi-file-patch-controller.js');
require('../../lib/views/multi-file-patch-view.js');
require('../../lib/hooks/use-config.js');
require('../../lib/views/file-patch-header-view.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/views/hunk-header-view.js');
require('../../keystroke.js');
require('../../lib/hooks/use-auto-close-when-empty.js');
require('../../lib/views/loading-view.js');
require('../../lib/hooks/use-workdir-repository.js');
require('../../lib/items/commit-detail-item-view.js');
require('../../lib/containers/commit-detail-container.js');
require('../../lib/controllers/commit-detail-controller.js');
require('../../lib/views/commit-detail-view.js');
require('../../lib/emoji.js');
require('../../lib/items/commit-preview-item-view.js');
require('../../lib/containers/commit-preview-container.js');
require('../../lib/controllers/commit-preview-controller.js');
require('../../lib/items/git-tab-item-view.js');
require('../../lib/containers/git-tab-container.js');
require('../../lib/controllers/git-tab-controller.js');
require('../../lib/hooks/use-mentionable-users.js');
require('../../lib/views/git-tab-view.js');
require('../../lib/controllers/commit-controller.js');
require('../../lib/hooks/use-is-active-pane-item.js');
require('../../lib/views/commit-view.js');
require('../../lib/atom/ui/select.js');
require('../../lib/focusable-group.js');
require('../../lib/views/co-author-form.js');
require('../../lib/controllers/git-tab-header-controller.js');
require('../../lib/views/git-tab-header-view.js');
require('../../lib/controllers/recent-commits-controller.js');
require('../../lib/views/recent-commits-view.js');
require('../../lib/views/time-ago.js');
require('../../lib/views/git-identity-view.js');
require('../../lib/views/staging-view.js');
require('../../lib/models/composite-list-selection.js');
require('../../lib/models/list-selection.js');
require('../../lib/items/git-tab-item-context.js');
require('../../lib/views/file-patch-list-item-view.js');
require('../../lib/views/merge-conflict-list-item-view.js');
require('../../lib/items/git-timings-item.js');
require('../../lib/items/github-tab-item.js');
require('../../lib/items/github-tab-item-view.js');
require('../../lib/containers/github-tab-container.js');
require('../../lib/models/operation-state-observer.js');
require('../../lib/models/refresher.js');
require('../../lib/controllers/github-tab-controller.js');
require('../../lib/views/github-tab-view.js');
require('../../lib/containers/github-tab-header-container.js');
require('../../lib/controllers/github-tab-header-controller.js');
require('../../lib/views/github-tab-header-view.js');
require('../../lib/containers/remote-container.js');
require('../../lib/controllers/remote-controller.js');
require('../../lib/controllers/issueish-searches-controller.js');
require('../../lib/models/search.js');
require('../../lib/containers/current-pull-request-container.js');
require('../../lib/controllers/issueish-list-controller.js');
require('../../lib/atom/menu-context.js');
require('../../lib/models/issueish.js');
require('../../lib/models/build-status.js');
require('../../lib/hooks/use-pr-checks.js');
require('../../lib/views/check-run-view.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/views/issueish-link.js');
require('../../lib/views/check-suite-view.js');
require('../../lib/views/issueish-list-view.js');
require('../../lib/views/accordion.js');
require('../../lib/views/query-error-tile.js');
require('../../lib/views/status-donut-chart.js');
require('../../lib/views/donut-chart.js');
require('../../lib/views/create-pull-request-tile.js');
require('../../lib/containers/issueish-search-container.js');
require('../../lib/views/github-blank-nolocal.js');
require('../../lib/views/github-blank-noremote.js');
require('../../lib/views/github-blank-uninitialized.js');
require('../../lib/views/remote-selector-view.js');
require('../../lib/items/issueish-detail-item-view.js');
require('../../lib/containers/issueish-detail-container.js');
require('../../lib/controllers/issueish-detail-controller.js');
require('../../lib/views/issue-detail-view.js');
require('../../lib/controllers/issue-timeline-controller.js');
require('../../lib/views/timeline-items/cross-referenced-events-view.js');
require('../../lib/views/timeline-items/cross-referenced-event-view.js');
require('../../lib/views/issueish-badge.js');
require('../../lib/views/timeline-items/issue-comment-view.js');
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
require('../../lib/controllers/pr-timeline-controller.js');
require('../../lib/containers/pr-changed-files-container.js');
require('../../lib/views/checkout-button.js');
require('../../lib/views/pr-commits-view.js');
require('../../lib/views/pr-commit-view.js');
require('../../lib/views/pr-statuses-view.js');
require('../../lib/views/pr-status-context-view.js');
require('../../lib/views/reviews-footer-view.js');
require('../../lib/hooks/use-github-login.js');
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
require('../../lib/items/reviews-item-view.js');
require('../../lib/containers/reviews-container.js');
require('../../lib/controllers/reviews-controller.js');
require('../../lib/mutations/add-pr-review-comment.js');
require('../../lib/mutations/delete-pr-review.js');
require('../../lib/mutations/delete-pr-review-comment.js');
require('../../lib/mutations/resolve-review-thread.js');
require('../../lib/mutations/submit-pr-review.js');
require('../../lib/mutations/unresolve-review-thread.js');
require('../../lib/mutations/update-pr-review-comment.js');
require('../../lib/mutations/update-pr-review-summary.js');
require('../../lib/views/reviews-view.js');
require('../../lib/views/actionable-review-view.js');
require('../../lib/views/patch-preview-view.js');
require('../../lib/views/review-comment-view.js');
require('../../lib/views/create-dialog.js');
require('../../lib/containers/create-dialog-container.js');
require('../../lib/controllers/create-dialog-controller.js');
require('../../lib/views/create-dialog-view.js');
require('../../lib/tab-group.js');
require('../../lib/views/dialog-view.js');
require('../../lib/atom/panel.js');
require('../../lib/views/tabbable.js');
require('../../lib/views/directory-select.js');
require('../../lib/views/remote-configuration-view.js');
require('../../lib/views/repository-home-selection-view.js');
require('../../lib/mutations/create-repository.js');
require('../../lib/views/open-commit-dialog.js');
require('../../lib/views/open-issueish-dialog.js');
require('../../lib/controllers/discard-actions.js');
require('../../lib/controllers/repository-conflict-controller.js');
require('../../lib/controllers/editor-conflict-controller.js');
require('../../compare-sets.js');
require('../../lib/controllers/conflict-controller.js');
require('../../lib/controllers/status-bar-tile-controller.js');
require('../../lib/views/branch-menu-view.js');
require('../../lib/views/branch-view.js');
require('../../lib/views/changed-files-count-view.js');
require('../../lib/views/github-tile-view.js');
require('../../lib/views/push-pull-view.js');
require('../../lib/views/clone-dialog.js');
require('../../lib/views/credential-dialog.js');
require('../../lib/views/init-dialog.js');
require('../../lib/models/workdir-context.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../utils.js');
require('../../index5.js');

describe('RootController', () => {
  let pipelineManager;
  let loginModel;
  let initialize;
  let clone;
  let openCredentialsDialog;
  beforeEach(() => {
    jasmine.useRealClock();
    pipelineManager = lib_getRepoPipelineManager({
      confirm: atom.confirm.bind(atom),
      notifications: atom.notifications,
      workspace: atom.workspace
    });
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
    initialize = jasmine.createSpy('initialize').andCallFake(async () => {});
    clone = jasmine.createSpy('clone').andCallFake(async () => {});
  });
  /** Renders a RootController; `setRepository` swaps its repository. */
  function render(overrides = {}) {
    let [repository, setRepository] = solid.createSignal(overrides.repository ?? lib_models_repository.absent({
      pipelineManager
    }));
    let props = {
      registerCredentialsDialog: open => openCredentialsDialog = open,
      loginModel,
      workdirContextPool: new lib_models_workdirContextPool({
        window,
        workspace: atom.workspace
      }),
      resolutionProgress: new lib_models_conflicts_resolutionProgress(),
      initialize,
      clone,
      switchboard: new lib_switchboard(),
      startOpen: false,
      startRevealed: false,
      startupDecided: true,
      currentWorkDir: '',
      contextLocked: false,
      changeWorkingDirectory: async () => {},
      setContextLock: async () => {},
      pipelineManager,
      ...overrides,
      get repository() {
        return repository();
      }
    };
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_rootController, props));
    return {
      ...result,
      setRepository
    };
  }
  let workspaceElement = () => atom.views.getView(atom.workspace);
  let dispatch = command => atom.commands.dispatch(workspaceElement(), command);
  let dialog = () => document.querySelector('.github-Dialog');
  /**
   * Wraps a DialogRequests factory to record the requests it returns, which
   * Jasmine 1's spies don't.
   */
  function recordRequests(kind) {
    let made = [];
    let original = lib_controllers_dialogsController.DialogRequests[kind].bind(lib_controllers_dialogsController.DialogRequests);
    spyOn(lib_controllers_dialogsController.DialogRequests, kind).andCallFake((...args) => {
      let request = original(...args);
      made.push(request);
      return request;
    });
    return {
      latest() {
        spec_helpers.assert.isTrue(made.length > 0, `a ${kind} dialog request`);
        return made[made.length - 1];
      },
      count: () => made.length
    };
  }
  /** Waits for the open dialog to close. */
  let closed = () => spec_helpers.waitForCondition(() => dialog() === null, 'the dialog to close');
  describe('initial dock item visibility', () => {
    it('does not reveal the dock when startRevealed is false', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('multiple-commits'));
      render({
        repository,
        startOpen: false,
        startRevealed: false
      });
      await new Promise(resolve => setTimeout(resolve, 50));
      spec_helpers.assert.isUndefined(atom.workspace.paneForURI(lib_items_gitTabItem.buildURI()));
      spec_helpers.assert.isUndefined(atom.workspace.getActivePaneItem());
      spec_helpers.assert.isFalse(atom.workspace.getRightDock().isVisible());
    });
    it('is visible but not focused when startRevealed is true', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('multiple-commits'));
      render({
        repository,
        startOpen: true,
        startRevealed: true
      });
      await spec_helpers.waitForCondition(() => atom.workspace.getRightDock().isVisible(), 'the right dock');
      spec_helpers.assert.isDefined(atom.workspace.paneForURI(lib_items_gitTabItem.buildURI()));
      spec_helpers.assert.isUndefined(atom.workspace.getActivePaneItem());
    });
  });
  describe('the initialize dialog', () => {
    it('opens from its command, defaulting to the project home directory', async () => {
      let requests = recordRequests('init');
      let projectHome = path.join('/home/me/src');
      let get = atom.config.get.bind(atom.config);
      spyOn(atom.config, 'get').andCallFake(key => key === 'core.projectHome' ? projectHome : get(key));
      // Otherwise the spec window's project directory, which has no
      // repository, is chosen first.
      atom.project.setPaths([]);
      render();
      dispatch(lib_packageConfig.commandName('initialize'));
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      spec_helpers.assert.strictEqual(requests.latest().identifier, 'init');
      spec_helpers.assert.strictEqual(requests.latest().getParams().dirPath, projectHome);
    });
    it('defaults to the project directory holding the open file, if there is one', async () => {
      let requests = recordRequests('init');
      let noRepo0 = lib_helpers.temp.mkdirSync('root-controller-');
      let noRepo1 = lib_helpers.temp.mkdirSync('root-controller-');
      let filePath = path.join(noRepo1, 'file.txt');
      await index.fs.writeFile(filePath, 'stuff\n');
      atom.project.setPaths([noRepo0, noRepo1]);
      await atom.workspace.open(filePath);
      render();
      dispatch(lib_packageConfig.commandName('initialize'));
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      spec_helpers.assert.strictEqual(index.fs.realpathSync(requests.latest().getParams().dirPath), index.fs.realpathSync(noRepo1));
    });
    it('defaults to the first project directory without a repository', async () => {
      let requests = recordRequests('init');
      let withRepo = await spec_helpers.cloneRepository();
      let noRepo0 = lib_helpers.temp.mkdirSync('root-controller-');
      let noRepo1 = lib_helpers.temp.mkdirSync('root-controller-');
      atom.project.setPaths([withRepo, noRepo0, noRepo1]);
      render();
      dispatch(lib_packageConfig.commandName('initialize'));
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      spec_helpers.assert.strictEqual(index.fs.realpathSync(requests.latest().getParams().dirPath), index.fs.realpathSync(noRepo0));
    });
    it('initializes the chosen directory on accept, then closes', async () => {
      let requests = recordRequests('init');
      render();
      dispatch(lib_packageConfig.commandName('initialize'));
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      await spec_helpers.waitForCondition(() => dialog() !== null, 'the dialog');
      await requests.latest().accept(path.join('/home/me/src'), 'sha256');
      spec_helpers.assert.isTrue(initialize.wasCalled);
      spec_helpers.assert.strictEqual(initialize.mostRecentCall.args[0], path.join('/home/me/src'));
      spec_helpers.assert.deepEqual(initialize.mostRecentCall.args[2], {
        objectFormat: 'sha256'
      });
      await closed();
    });
    it("preselects git's default hash algorithm", async () => {
      let saved = process.env.GIT_DEFAULT_HASH;
      process.env.GIT_DEFAULT_HASH = 'sha256';
      try {
        let requests = recordRequests('init');
        render();
        dispatch(lib_packageConfig.commandName('initialize'));
        await spec_helpers.waitForCondition(() => requests.count() > 0);
        spec_helpers.assert.strictEqual(requests.latest().getParams().defaultObjectFormat, 'sha256');
      } finally {
        if (saved === undefined) delete process.env.GIT_DEFAULT_HASH;else process.env.GIT_DEFAULT_HASH = saved;
      }
    });
    it('closes on cancel', async () => {
      let requests = recordRequests('init');
      render();
      dispatch(lib_packageConfig.commandName('initialize'));
      await spec_helpers.waitForCondition(() => dialog() !== null, 'the dialog');
      requests.latest().cancel();
      await closed();
      spec_helpers.assert.isFalse(initialize.wasCalled);
    });
  });
  describe('the clone dialog', () => {
    it('opens from its command, with no source or destination', async () => {
      let requests = recordRequests('clone');
      render();
      dispatch(lib_packageConfig.commandName('clone'));
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      let request = requests.latest();
      spec_helpers.assert.strictEqual(request.identifier, 'clone');
      spec_helpers.assert.strictEqual(request.getParams().sourceURL ?? '', '');
      spec_helpers.assert.strictEqual(request.getParams().destPath ?? '', '');
    });
    it('clones on accept, then closes', async () => {
      let requests = recordRequests('clone');
      render();
      dispatch(lib_packageConfig.commandName('clone'));
      await spec_helpers.waitForCondition(() => dialog() !== null, 'the dialog');
      await requests.latest().accept('git@github.com:atom/atom.git', path.join('/home/me/src'));
      let [url, destination] = clone.mostRecentCall.args;
      spec_helpers.assert.deepEqual([url, destination], ['git@github.com:atom/atom.git', path.join('/home/me/src')]);
      await closed();
    });
    it('closes on cancel', async () => {
      let requests = recordRequests('clone');
      render();
      dispatch(lib_packageConfig.commandName('clone'));
      await spec_helpers.waitForCondition(() => dialog() !== null, 'the dialog');
      requests.latest().cancel();
      await closed();
    });
  });
  describe('the open issue or pull request dialog', () => {
    let workdir;
    let repository;
    beforeEach(async () => {
      workdir = await spec_helpers.cloneRepository('multiple-commits');
      repository = await spec_helpers.buildRepository(workdir, {
        pipelineManager
      });
    });
    it('opens from its command', async () => {
      let requests = recordRequests('issueish');
      render({
        repository
      });
      dispatch(lib_packageConfig.commandName('open-issue-or-pull-request'));
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      spec_helpers.assert.strictEqual(requests.latest().identifier, 'issueish');
    });
    it('opens the issue or pull request on accept, then closes', async () => {
      let requests = recordRequests('issueish');
      let open = spyOn(atom.workspace, 'open').andCallFake(async () => ({}));
      render({
        repository
      });
      dispatch(lib_packageConfig.commandName('open-issue-or-pull-request'));
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      await requests.latest().accept('https://github.com/atom/github/pull/123');
      spec_helpers.assert.isTrue(spec_helpers.calledWith(open, lib_items_issueishDetailItem.default.buildURI({
        host: 'github.com',
        owner: 'atom',
        repo: 'github',
        number: 123,
        workdir
      }), {
        searchAllPanes: true
      }));
      await closed();
    });
    it('closes on cancel', async () => {
      let requests = recordRequests('issueish');
      render({
        repository
      });
      dispatch(lib_packageConfig.commandName('open-issue-or-pull-request'));
      await spec_helpers.waitForCondition(() => dialog() !== null, 'the dialog');
      requests.latest().cancel();
      await closed();
    });
  });
  describe('the open commit dialog', () => {
    let repository;
    beforeEach(async () => {
      repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('multiple-commits'), {
        pipelineManager
      });
      spyOn(repository, 'getCommit').andCallFake(async ref => {
        if (ref === 'abcd1234') return 'ok';
        throw new Error('nah');
      });
    });
    it('opens from its command', async () => {
      let requests = recordRequests('commit');
      render({
        repository
      });
      dispatch(lib_packageConfig.commandName('open-commit'));
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      spec_helpers.assert.strictEqual(requests.latest().identifier, 'commit');
    });
    it('opens the commit on accept, then closes', async () => {
      let requests = recordRequests('commit');
      let open = spyOn(atom.workspace, 'open').andCallFake(async () => ({}));
      render({
        repository
      });
      dispatch(lib_packageConfig.commandName('open-commit'));
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      await requests.latest().accept('abcd1234');
      spec_helpers.assert.isTrue(spec_helpers.calledWith(open, lib_items_commitDetailItem.buildURI(repository.getWorkingDirectoryPath(), 'abcd1234'), {
        searchAllPanes: true
      }));
      await closed();
    });
    it('closes on cancel', async () => {
      let requests = recordRequests('commit');
      render({
        repository
      });
      dispatch(lib_packageConfig.commandName('open-commit'));
      await spec_helpers.waitForCondition(() => dialog() !== null, 'the dialog');
      requests.latest().cancel();
      await closed();
    });
  });
  describe('the credentials dialog', () => {
    it('opens with the query it is given', async () => {
      let requests = recordRequests('credential');
      render();
      void openCredentialsDialog({
        prompt: 'Password plz',
        includeUsername: true
      });
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      let request = requests.latest();
      spec_helpers.assert.strictEqual(request.identifier, 'credential');
      spec_helpers.assert.strictEqual(request.getParams().prompt, 'Password plz');
      spec_helpers.assert.strictEqual(request.getParams().includeUsername, true);
    });
    it('resolves with the credentials on accept, then closes', async () => {
      let requests = recordRequests('credential');
      render();
      let credentials = openCredentialsDialog({
        prompt: 'Speak "friend" and enter',
        includeUsername: false
      });
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      await requests.latest().accept({
        password: 'friend'
      });
      spec_helpers.assert.deepEqual(await credentials, {
        password: 'friend'
      });
      await closed();
    });
    it('rejects on cancel, then closes', async () => {
      let requests = recordRequests('credential');
      render();
      let credentials = openCredentialsDialog({
        prompt: 'Enter the square root',
        includeUsername: false
      });
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      await requests.latest().cancel();
      await spec_helpers.assert.isRejected(credentials);
      await closed();
    });
  });
  /**
   * GitHub's GraphQL API: answers the create and publish dialogs' viewer
   * query, and the createRepository mutation.
   */
  function fakeGitHub() {
    let respond = data => new Response(JSON.stringify({
      data
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    let fetch = spyOn(window, 'fetch').andCallFake(async (_url, init) => {
      let {
        query
      } = JSON.parse(String(init.body));
      if (/createRepository\(/.test(query)) {
        return respond({
          createRepository: {
            repository: {
              sshUrl: 'ssh@github.com:user0/repo-name.git',
              url: 'https://github.com/user0/repo-name'
            }
          }
        });
      }
      return respond({
        viewer: {
          id: 'user0',
          login: 'me',
          avatarUrl: 'https://avatars.example/me',
          organizations: {
            pageInfo: {
              hasNextPage: false,
              endCursor: null
            },
            edges: []
          }
        }
      });
    });
    let mutation = () => fetch.argsForCall.map(([, init]) => ({
      body: JSON.parse(String(init.body)),
      headers: new Headers(init.headers)
    })).reverse().find(({
      body
    }) => /createRepository\(/.test(body.query));
    return {
      fetch,
      mutation
    };
  }
  /** Logs in to github.com, as the create and publish dialogs require. */
  let logIn = () => loginModel.setToken(lib_models_endpoint.getEndpoint('github.com').getLoginAccount(), 'good-token');
  describe('the create repository dialog', () => {
    it('opens from its command', async () => {
      let requests = recordRequests('create');
      render();
      dispatch(lib_packageConfig.commandName('create-repository'));
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      spec_helpers.assert.strictEqual(requests.latest().identifier, 'create');
    });
    it('creates the repository on GitHub and clones it on accept, then closes', async () => {
      await logIn();
      let github = fakeGitHub();
      let requests = recordRequests('create');
      let localPath = lib_helpers.temp.path({
        prefix: 'rootctrl-'
      });
      render();
      dispatch(lib_packageConfig.commandName('create-repository'));
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      await requests.latest().accept({
        ownerID: 'user0',
        name: 'repo-name',
        visibility: 'PUBLIC',
        localPath,
        protocol: 'https',
        sourceRemoteName: 'home'
      });
      spec_helpers.assert.deepEqual(github.mutation().body.variables, {
        input: {
          name: 'repo-name',
          ownerId: 'user0',
          visibility: 'PUBLIC'
        }
      });
      spec_helpers.assert.strictEqual(github.mutation().headers.get('Authorization'), 'Bearer good-token');
      spec_helpers.assert.deepEqual(clone.mostRecentCall.args.slice(0, 3), ['https://github.com/user0/repo-name', localPath, 'home']);
      await closed();
    });
    it('closes on cancel', async () => {
      await logIn();
      fakeGitHub();
      let requests = recordRequests('create');
      render();
      dispatch(lib_packageConfig.commandName('create-repository'));
      await spec_helpers.waitForCondition(() => dialog() !== null, 'the dialog');
      requests.latest().cancel();
      await closed();
    });
  });
  describe('the publish repository dialog', () => {
    let isOffered = () => atom.commands.findCommands({
      target: workspaceElement()
    }).some(c => c.name === lib_packageConfig.commandName('publish-repository'));
    it('is not offered for a repository that cannot be published', async () => {
      render();
      await new Promise(resolve => setTimeout(resolve, 50));
      spec_helpers.assert.isFalse(isOffered());
    });
    it('is not offered for a repository that already has a GitHub remote', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository(), {
        pipelineManager
      });
      // (The fixture already has an `origin`, which isn't on GitHub.)
      await repository.addRemote('github', 'git@github.com:atom/github');
      render({
        repository
      });
      await new Promise(resolve => setTimeout(resolve, 200));
      spec_helpers.assert.isFalse(isOffered());
    });
    it('is not offered while the repository data is being fetched', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository(), {
        pipelineManager
      });
      spyOn(repository, 'isPublishable').andReturn(new Promise(() => {}));
      render({
        repository
      });
      await new Promise(resolve => setTimeout(resolve, 200));
      spec_helpers.assert.isFalse(isOffered());
    });
    it('is offered for a publishable repository without a GitHub remote', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository(), {
        pipelineManager
      });
      render({
        repository
      });
      await spec_helpers.waitForCondition(isOffered, 'the publish command');
    });
    it('opens from its command', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository(), {
        pipelineManager
      });
      let requests = recordRequests('publish');
      render({
        repository
      });
      await spec_helpers.waitForCondition(isOffered, 'the publish command');
      dispatch(lib_packageConfig.commandName('publish-repository'));
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      spec_helpers.assert.strictEqual(requests.latest().identifier, 'publish');
    });
    it('creates the repository on GitHub, adds it as a remote, and pushes on accept, then closes', async () => {
      await logIn();
      let github = fakeGitHub();
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository(), {
        pipelineManager
      });
      let push = spyOn(repository, 'push').andCallFake(async () => {});
      let requests = recordRequests('publish');
      render({
        repository
      });
      await spec_helpers.waitForCondition(isOffered, 'the publish command');
      dispatch(lib_packageConfig.commandName('publish-repository'));
      await spec_helpers.waitForCondition(() => requests.count() > 0);
      await requests.latest().accept({
        ownerID: 'user0',
        name: 'repo-name',
        visibility: 'PUBLIC',
        protocol: 'ssh',
        sourceRemoteName: 'home'
      });
      spec_helpers.assert.deepEqual(github.mutation().body.variables, {
        input: {
          name: 'repo-name',
          ownerId: 'user0',
          visibility: 'PUBLIC'
        }
      });
      let remote = (await repository.getRemotes()).withName('home');
      spec_helpers.assert.isTrue(remote.isPresent());
      spec_helpers.assert.strictEqual(remote.getUrl(), 'ssh@github.com:user0/repo-name.git');
      let [branch, options] = push.mostRecentCall.args;
      spec_helpers.assert.strictEqual(branch, 'master');
      spec_helpers.assert.isTrue(options.setUpstream);
      spec_helpers.assert.strictEqual(options.remote.getName(), 'home');
      await closed();
    });
    it('closes on cancel', async () => {
      await logIn();
      fakeGitHub();
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository(), {
        pipelineManager
      });
      let requests = recordRequests('publish');
      render({
        repository
      });
      await spec_helpers.waitForCondition(isOffered, 'the publish command');
      dispatch(lib_packageConfig.commandName('publish-repository'));
      await spec_helpers.waitForCondition(() => dialog() !== null, 'the dialog');
      requests.latest().cancel();
      await closed();
    });
  });
  describe('viewing the changes to the current file', () => {
    for (let stagingStatus of ['unstaged', 'staged']) {
      it(`opens the ${stagingStatus} changes of the active editor's file, at its line`, async () => {
        let workdirPath = await spec_helpers.cloneRepository('three-files');
        // A diff item finds its repository in the context pool.
        let workdirContextPool = new lib_models_workdirContextPool({
          window,
          workspace: atom.workspace,
          pipelineManager
        });
        let repository = workdirContextPool.add(workdirPath).getRepository();
        await repository.getLoadPromise();
        index.fs.writeFileSync(path.join(workdirPath, 'a.txt'), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].join('\n'));
        if (stagingStatus === 'staged') await repository.stageFiles(['a.txt']);
        render({
          repository,
          workdirContextPool
        });
        let editor = await atom.workspace.open(path.join(workdirPath, 'a.txt'));
        editor.setCursorBufferPosition([7, 0]);
        let open = spyOn(atom.workspace, 'open').andCallThrough();
        dispatch(lib_packageConfig.commandName(`view-${stagingStatus}-changes-for-current-file`));
        let uri = lib_items_changedFileItem.buildURI('a.txt', index.fs.realpathSync(workdirPath), stagingStatus);
        await spec_helpers.waitForCondition(() => open.argsForCall.some(([u]) => u === uri), 'the diff to open');
        let [, options] = open.argsForCall.find(([u]) => u === uri);
        spec_helpers.assert.deepEqual(options, {
          pending: true,
          activatePane: true,
          activateItem: true
        });
        // The diff's cursor lands on the editor's line: row 7 is the line "7".
        let item = atom.workspace.paneForURI(uri).itemForURI(uri);
        let diffEditor = () => item.getEmbeddedTextEditor();
        await spec_helpers.waitForCondition(() => {
          let e = diffEditor();
          return !!e && e.lineTextForBufferRow(e.getCursorBufferPosition().row) === '7';
        }, 'the diff cursor on line 8');
      });
      it(`does nothing for an untitled buffer (${stagingStatus})`, async () => {
        let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('three-files'), {
          pipelineManager
        });
        render({
          repository
        });
        await atom.workspace.open();
        let open = spyOn(atom.workspace, 'open').andCallThrough();
        dispatch(lib_packageConfig.commandName(`view-${stagingStatus}-changes-for-current-file`));
        await new Promise(resolve => setTimeout(resolve, 50));
        spec_helpers.assert.isFalse(open.wasCalled);
      });
    }
    describe('for a file outside any repository', () => {
      let projectPath;
      let addInfo;
      let view;
      beforeEach(async () => {
        projectPath = index.fs.realpathSync(lib_helpers.temp.mkdirSync('root-controller-'));
        index.fs.writeFileSync(path.join(projectPath, 'a.txt'), 'some text\n');
        atom.project.setPaths([projectPath]);
        addInfo = spyOn(atom.notifications, 'addInfo').andCallThrough();
        // Stands in for the package's `initialize`, which creates the
        // repository and makes it the active one before resolving.
        initialize.andCallFake(async dir => {
          let git = await spec_helpers.buildRepository(dir, {
            pipelineManager
          });
          await git.init();
          view.setRepository(await spec_helpers.buildRepository(dir, {
            pipelineManager
          }));
        });
        view = render();
        await atom.workspace.open(path.join(projectPath, 'a.txt'));
      });
      /** Shows the notification and clicks its button. */
      let createRepositoryNow = async () => {
        dispatch(lib_packageConfig.commandName('view-unstaged-changes-for-current-file'));
        await spec_helpers.waitForCondition(() => addInfo.wasCalled, 'the notification');
        let [message, options] = addInfo.mostRecentCall.args;
        spec_helpers.assert.strictEqual(message, "Hmm, there's nothing to compare this file to");
        let button = options.buttons[0];
        spec_helpers.assert.strictEqual(button.text, 'Create a repository now');
        return button.onDidClick();
      };
      it('offers to create a repository, then shows the changes once it exists', async () => {
        let requests = recordRequests('init');
        let open = spyOn(atom.workspace, 'open').andCallThrough();
        let clicked = createRepositoryNow();
        await spec_helpers.waitForCondition(() => requests.count() > 0, 'the initialize dialog');
        spec_helpers.assert.strictEqual(requests.latest().getParams().dirPath, projectPath);
        await requests.latest().accept(projectPath);
        await clicked;
        spec_helpers.assert.strictEqual(initialize.mostRecentCall.args[0], projectPath);
        let uri = lib_items_changedFileItem.buildURI('a.txt', projectPath, 'unstaged');
        await spec_helpers.waitForCondition(() => open.argsForCall.some(([u]) => u === uri), 'the diff to open');
      });
      it('does not retry if the dialog is cancelled', async () => {
        let requests = recordRequests('init');
        let open = spyOn(atom.workspace, 'open').andCallThrough();
        let clicked = createRepositoryNow();
        await spec_helpers.waitForCondition(() => requests.count() > 0, 'the initialize dialog');
        requests.latest().cancel();
        await clicked;
        spec_helpers.assert.isFalse(initialize.wasCalled);
        spec_helpers.assert.isFalse(open.argsForCall.some(([u]) => String(u).includes('file-patch')));
      });
    });
  });
  it('closes diffs that have no changes left', async () => {
    let workdirPath = await spec_helpers.cloneRepository('three-files');
    let workdirContextPool = new lib_models_workdirContextPool({
      window,
      workspace: atom.workspace,
      pipelineManager
    });
    let repository = workdirContextPool.add(workdirPath).getRepository();
    await repository.getLoadPromise();
    render({
      repository,
      workdirContextPool
    });
    // a.txt is unchanged, so its diff is empty.
    let uri = lib_items_changedFileItem.buildURI('a.txt', workdirPath, 'unstaged');
    let item = await atom.workspace.open(uri);
    await spec_helpers.waitForCondition(() => item.isEmpty(), 'the empty patch to load');
    dispatch(lib_packageConfig.commandName('close-empty-diff-views'));
    await spec_helpers.waitForCondition(() => !atom.workspace.paneForURI(uri), 'the diff to close');
  });
  describe('openers', () => {
    it('opens a commit detail item', async () => {
      let workdir = await spec_helpers.cloneRepository('three-files');
      render();
      let item = await atom.workspace.open(lib_items_commitDetailItem.buildURI(workdir, 'abcdef'));
      spec_helpers.assert.strictEqual(item.getTitle(), 'Commit: abcdef');
      spec_helpers.assert.isTrue(item instanceof lib_items_commitDetailItem);
    });
    it('opens an issue or pull request detail item', async () => {
      render();
      let item = await atom.workspace.open(lib_items_issueishDetailItem.default.buildURI({
        host: 'github.com',
        owner: 'owner',
        repo: 'repo',
        number: 123,
        workdir: '/not/real'
      }));
      spec_helpers.assert.strictEqual(item.getTitle(), 'owner/repo#123');
      spec_helpers.assert.isTrue(item instanceof lib_items_issueishDetailItem.default);
    });
    it('opens a commit preview item', async () => {
      let workdir = await spec_helpers.cloneRepository('three-files');
      let repository = await spec_helpers.buildRepository(workdir, {
        pipelineManager
      });
      render({
        repository
      });
      let item = await atom.workspace.open(lib_items_commitPreviewItem.buildURI(workdir));
      spec_helpers.assert.strictEqual(item.getTitle(), 'Staged Changes');
      spec_helpers.assert.isTrue(item instanceof lib_items_commitPreviewItem);
    });
    it('toggles the commit preview item with a command', async () => {
      let workdir = await spec_helpers.cloneRepository('three-files');
      let repository = await spec_helpers.buildRepository(workdir, {
        pipelineManager
      });
      render({
        repository
      });
      let uri = lib_items_commitPreviewItem.buildURI(workdir);
      spec_helpers.assert.isUndefined(atom.workspace.paneForURI(uri));
      dispatch(lib_packageConfig.commandName('toggle-commit-preview'));
      await spec_helpers.waitForCondition(() => !!atom.workspace.paneForURI(uri), 'the commit preview');
    });
  });
  describe('surfacing', () => {
    let gitTab;
    beforeEach(() => {
      gitTab = {
        focusAndSelectCommitPreviewButton: jasmine.createSpy('focusAndSelectCommitPreviewButton'),
        focusAndSelectRecentCommit: jasmine.createSpy('focusAndSelectRecentCommit')
      };
      spyOn(lib_controllers_tabTracker.TabTracker.prototype, 'getComponent').andReturn(gitTab);
    });
    it('surfaces from the commit preview to the Git tab’s preview button', async () => {
      let workdir = await spec_helpers.cloneRepository('three-files');
      let repository = await spec_helpers.buildRepository(workdir, {
        pipelineManager
      });
      render({
        repository
      });
      index.fs.writeFileSync(path.join(workdir, 'a.txt'), 'staged change\n');
      await repository.stageFiles(['a.txt']);
      let item = await atom.workspace.open(lib_items_commitPreviewItem.buildURI(workdir));
      let element = item.getElement();
      await spec_helpers.waitForCondition(() => !!element.querySelector('.github-FilePatchView'), 'the preview to render');
      atom.commands.dispatch(element.querySelector('.github-FilePatchView'), lib_packageConfig.commandName('surface'));
      await spec_helpers.waitForCondition(() => gitTab.focusAndSelectCommitPreviewButton.wasCalled);
    });
    it('surfaces from a commit to the Git tab’s recent commits', async () => {
      let workdir = await spec_helpers.cloneRepository('multiple-commits');
      // A commit detail item finds its repository in the context pool.
      let workdirContextPool = new lib_models_workdirContextPool({
        window,
        workspace: atom.workspace,
        pipelineManager
      });
      let repository = workdirContextPool.add(workdir).getRepository();
      await repository.getLoadPromise();
      render({
        repository,
        workdirContextPool
      });
      let sha = (await repository.getLastCommit()).getSha();
      let item = await atom.workspace.open(lib_items_commitDetailItem.buildURI(workdir, sha));
      let element = item.getElement();
      await spec_helpers.waitForCondition(() => !!element.querySelector('.github-FilePatchView'), 'the commit to render');
      atom.commands.dispatch(element.querySelector('.github-FilePatchView'), lib_packageConfig.commandName('surface'));
      await spec_helpers.waitForCondition(() => gitTab.focusAndSelectRecentCommit.wasCalled);
    });
  });
});
