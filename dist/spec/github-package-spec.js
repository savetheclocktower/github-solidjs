'use strict';

var index = require('../index.js');
var path = require('path');
var lib_helpers = require('../helpers.js');
var lib_githubPackage = require('../lib/github-package.js');
var lib_items_commitDetailItem = require('../lib/items/commit-detail-item.js');
var lib_items_commitPreviewItem = require('../lib/items/commit-preview-item.js');
var lib_models_githubLoginModel = require('../lib/models/github-login-model.js');
var lib_packageConfig = require('../lib/package-config.js');
var lib_shared_keytarStrategy = require('../lib/shared/keytar-strategy.js');
var spec_helpers = require('./helpers.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('os');
require('events');
require('../lib/items/changed-file-item.js');
require('../lib/atom/uri-pattern.js');
require('url');
require('../lib/items/file-patch-pane-item.js');
require('../lib/atom/base-pane-item.js');
require('../event-kit.js');
require('../package-json.js');
require('../lib/models/author.js');
require('../web.js');
require('../solid.js');
require('../lib/app.js');
require('../index3.js');
require('../lib/async-queue.js');
require('../lib/atom-environment.js');
require('../lib/controllers/root-controller.js');
require('../index4.js');
require('../lib/atom/commands.js');
require('../lib/atom/pane-item-host.js');
require('../lib/atom/status-bar.js');
require('../lib/models/conflicts/conflict.js');
require('../lib/models/conflicts/banner.js');
require('../lib/models/conflicts/marker-tools.js');
require('../lib/models/conflicts/parser/index.js');
require('../lib/models/conflicts/position.js');
require('../lib/models/conflicts/parser/noop-visitor.js');
require('../lib/models/conflicts/parser/adapter.js');
require('../lib/models/conflicts/separator.js');
require('../lib/models/conflicts/side.js');
require('../lib/models/conflicts/source.js');
require('../lib/models/endpoint.js');
require('../lib/object-format.js');
require('../composite-git-strategy.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../lib/git-prompt-server.js');
require('net');
require('../lib/git-temp-dir.js');
require('../lib/git-worker.js');
require('../lib/models/command-config.js');
require('crypto');
require('../lib/models/patch/file.js');
require('../lib/models/branch-set.js');
require('../lib/models/branch.js');
require('../lib/models/commit.js');
require('../lib/models/patch/builder.js');
require('../console.js');
require('../lib/models/patch/file-patch.js');
require('../lib/models/patch/patch.js');
require('../lib/models/patch/hunk.js');
require('../lib/models/patch/region.js');
require('../lib/models/patch/multi-file-patch.js');
require('../lib/models/patch/patch-buffer.js');
require('../lib/models/operation-states.js');
require('../lib/models/remote-set.js');
require('../lib/models/remote.js');
require('../lib/models/repository-states/cache/keys.js');
require('../lib/views/git-timings-view.js');
require('../lib/atom/octicon.js');
require('../index2.js');
require('../lib/containers/comment-decorations-container.js');
require('../lib/controllers/comment-decorations-controller.js');
require('../lib/atom/gutter.js');
require('../lib/atom/atom-text-editor.js');
require('../lib/models/pull-request-checkout.js');
require('../lib/hooks/use-model-value.js');
require('../lib/items/reviews-item.js');
require('../lib/controllers/editor-comment-decorations-controller.js');
require('../lib/atom/decoration.js');
require('../marker.js');
require('../lib/models/comment-position.js');
require('@pulsar-edit/whats-my-line');
require('../lib/controllers/comment-gutter-decoration-controller.js');
require('../lib/graphql/index.js');
require('../graphql.web.js');
require('../lib/hooks/use-comment-translations.js');
require('../use-github-client.js');
require('../lib/views/query-error-view.js');
require('../lib/views/error-view.js');
require('../lib/views/github-login-view.js');
require('../lib/views/offline-view.js');
require('../lib/queries/keys.js');
require('../lib/containers/aggregated-reviews-container.js');
require('../lib/accumulators/review-comments-accumulator.js');
require('../lib/controllers/emoji-reactions-controller.js');
require('../lib/mutations/add-reaction.js');
require('../lib/mutations/remove-reaction.js');
require('../lib/views/emoji-reactions-view.js');
require('../lib/atom/tooltip.js');
require('../lib/controllers/reaction-picker-controller.js');
require('../lib/views/reaction-picker-view.js');
require('../lib/accumulators/accumulator.js');
require('../lib/accumulators/review-summaries-accumulator.js');
require('../moment.js');
require('../lib/accumulators/review-threads-accumulator.js');
require('../lib/containers/pr-patch-container.js');
require('../lib/models/patch/filter.js');
require('../lib/items/changed-file-item-view.js');
require('../lib/containers/changed-file-container.js');
require('../lib/controllers/changed-file-controller.js');
require('../lib/controllers/multi-file-patch-controller.js');
require('../lib/views/multi-file-patch-view.js');
require('../lib/hooks/use-config.js');
require('../lib/views/file-patch-header-view.js');
require('../lib/atom/button.js');
require('../lib/views/file-patch-meta-view.js');
require('../lib/views/hunk-header-view.js');
require('../keystroke.js');
require('../lib/hooks/use-auto-close-when-empty.js');
require('../lib/views/loading-view.js');
require('../lib/hooks/use-workdir-repository.js');
require('../lib/items/commit-detail-item-view.js');
require('../lib/containers/commit-detail-container.js');
require('../lib/controllers/commit-detail-controller.js');
require('../lib/views/commit-detail-view.js');
require('../lib/emoji.js');
require('../lib/items/commit-preview-item-view.js');
require('../lib/containers/commit-preview-container.js');
require('../lib/controllers/commit-preview-controller.js');
require('../lib/items/git-tab-item.js');
require('../lib/focusable-group.js');
require('../lib/views/commit-view.js');
require('../lib/atom/ui/select.js');
require('../lib/views/co-author-form.js');
require('../lib/views/recent-commits-view.js');
require('../lib/views/time-ago.js');
require('../lib/views/staging-view.js');
require('../lib/models/composite-list-selection.js');
require('../lib/models/list-selection.js');
require('../lib/models/conflicts/resolution-progress.js');
require('../lib/items/git-tab-item-context.js');
require('../lib/views/file-patch-list-item-view.js');
require('../lib/views/merge-conflict-list-item-view.js');
require('../lib/items/git-tab-item-view.js');
require('../lib/containers/git-tab-container.js');
require('../lib/controllers/git-tab-controller.js');
require('../lib/hooks/use-mentionable-users.js');
require('../lib/views/git-tab-view.js');
require('../lib/controllers/commit-controller.js');
require('../lib/hooks/use-is-active-pane-item.js');
require('../lib/controllers/git-tab-header-controller.js');
require('../lib/views/git-tab-header-view.js');
require('../lib/controllers/recent-commits-controller.js');
require('../lib/views/git-identity-view.js');
require('../lib/items/git-timings-item.js');
require('../lib/items/github-tab-item.js');
require('../lib/items/github-tab-item-view.js');
require('../lib/containers/github-tab-container.js');
require('../lib/models/operation-state-observer.js');
require('../lib/models/refresher.js');
require('../lib/controllers/github-tab-controller.js');
require('../lib/views/github-tab-view.js');
require('../lib/containers/github-tab-header-container.js');
require('../lib/controllers/github-tab-header-controller.js');
require('../lib/views/github-tab-header-view.js');
require('../lib/containers/remote-container.js');
require('../lib/controllers/remote-controller.js');
require('../lib/controllers/issueish-searches-controller.js');
require('../lib/models/search.js');
require('../lib/containers/current-pull-request-container.js');
require('../lib/controllers/issueish-list-controller.js');
require('../lib/atom/menu-context.js');
require('../lib/models/issueish.js');
require('../lib/models/build-status.js');
require('../lib/hooks/use-pr-checks.js');
require('../lib/views/check-run-view.js');
require('../lib/views/github-dotcom-markdown.js');
require('../lib/items/issueish-tooltip-item.js');
require('../lib/containers/issueish-tooltip-container.js');
require('../lib/items/user-mention-tooltip-item.js');
require('../lib/views/issueish-link.js');
require('../lib/items/issueish-detail-item.js');
require('../lib/views/check-suite-view.js');
require('../lib/views/issueish-list-view.js');
require('../lib/views/accordion.js');
require('../lib/views/query-error-tile.js');
require('../lib/views/status-donut-chart.js');
require('../lib/views/donut-chart.js');
require('../lib/views/create-pull-request-tile.js');
require('../lib/containers/issueish-search-container.js');
require('../lib/views/github-blank-nolocal.js');
require('../lib/views/github-blank-noremote.js');
require('../lib/views/github-blank-uninitialized.js');
require('../lib/views/remote-selector-view.js');
require('../lib/items/issueish-detail-item-view.js');
require('../lib/models/repository.js');
require('../lib/action-pipeline.js');
require('../lib/models/repository-states/absent.js');
require('../lib/models/repository-states/absent-guess.js');
require('../lib/models/repository-states/loading.js');
require('../lib/models/repository-states/loading-guess.js');
require('../lib/models/repository-states/cloning.js');
require('../lib/models/repository-states/destroyed.js');
require('../lib/models/repository-states/empty.js');
require('../lib/models/repository-states/initializing.js');
require('../lib/models/repository-states/present.js');
require('../discard-history.js');
require('../lib/models/discard-history-stores.js');
require('../lib/models/workspace-change-observer.js');
require('../lib/models/event-logger.js');
require('../lib/models/repository-states/too-large.js');
require('../lib/models/repository-states/untrusted-config.js');
require('../lib/models/repository-states/untrusted.js');
require('../lib/models/repository-states/untrusted-owner.js');
require('../lib/containers/issueish-detail-container.js');
require('../lib/controllers/issueish-detail-controller.js');
require('../lib/views/issue-detail-view.js');
require('../lib/controllers/issue-timeline-controller.js');
require('../lib/views/timeline-items/cross-referenced-events-view.js');
require('../lib/views/timeline-items/cross-referenced-event-view.js');
require('../lib/views/issueish-badge.js');
require('../lib/views/timeline-items/issue-comment-view.js');
require('../lib/periodic-refresher.js');
require('../lib/views/issueish-timeline-view.js');
require('../lib/views/timeline-items/commit-comment-thread-view.js');
require('../lib/views/timeline-items/commit-comment-view.js');
require('../lib/views/timeline-items/commits-view.js');
require('../lib/views/timeline-items/commit-view.js');
require('../lib/views/timeline-items/head-ref-force-pushed-event-view.js');
require('../lib/views/timeline-items/merged-event-view.js');
require('../lib/views/timeline-items/pull-request-review-view.js');
require('../lib/models/review-state.js');
require('../lib/views/pr-detail-view.js');
require('../tabs.js');
require('../lib/controllers/pr-checkout-controller.js');
require('../lib/models/enableable-operation.js');
require('../lib/controllers/pr-timeline-controller.js');
require('../lib/containers/pr-changed-files-container.js');
require('../lib/views/checkout-button.js');
require('../lib/views/pr-commits-view.js');
require('../lib/views/pr-commit-view.js');
require('../lib/views/pr-statuses-view.js');
require('../lib/views/pr-status-context-view.js');
require('../lib/views/reviews-footer-view.js');
require('../lib/hooks/use-github-login.js');
require('../lib/items/reviews-item-view.js');
require('../lib/containers/reviews-container.js');
require('../lib/controllers/reviews-controller.js');
require('../lib/mutations/add-pr-review-comment.js');
require('../lib/mutations/delete-pr-review.js');
require('../lib/mutations/delete-pr-review-comment.js');
require('../lib/mutations/resolve-review-thread.js');
require('../lib/mutations/submit-pr-review.js');
require('../lib/mutations/unresolve-review-thread.js');
require('../lib/mutations/update-pr-review-comment.js');
require('../lib/mutations/update-pr-review-summary.js');
require('../lib/views/reviews-view.js');
require('../lib/views/actionable-review-view.js');
require('../lib/views/patch-preview-view.js');
require('../lib/views/review-comment-view.js');
require('../lib/views/create-dialog.js');
require('../lib/containers/create-dialog-container.js');
require('../lib/controllers/create-dialog-controller.js');
require('../lib/views/create-dialog-view.js');
require('../lib/tab-group.js');
require('../lib/views/dialog-view.js');
require('../lib/atom/panel.js');
require('../lib/views/tabbable.js');
require('../lib/views/directory-select.js');
require('../lib/views/remote-configuration-view.js');
require('../lib/views/repository-home-selection-view.js');
require('../lib/mutations/create-repository.js');
require('../lib/views/open-commit-dialog.js');
require('../lib/views/open-issueish-dialog.js');
require('../lib/controllers/dialogs-controller.js');
require('../lib/views/clone-dialog.js');
require('../lib/views/credential-dialog.js');
require('../lib/views/init-dialog.js');
require('../lib/controllers/discard-actions.js');
require('../lib/controllers/repository-conflict-controller.js');
require('../lib/controllers/editor-conflict-controller.js');
require('../compare-sets.js');
require('../lib/controllers/conflict-controller.js');
require('../lib/controllers/status-bar-tile-controller.js');
require('../lib/views/branch-menu-view.js');
require('../lib/views/branch-view.js');
require('../lib/views/changed-files-count-view.js');
require('../lib/views/github-tile-view.js');
require('../lib/views/push-pull-view.js');
require('../lib/controllers/tab-tracker.js');
require('../lib/get-repo-pipeline-manager.js');
require('../lib/models/style-calculator.js');
require('../lib/models/trusted-repository-store.js');
require('../lib/models/workdir-cache.js');
require('../lib/models/workdir-context.js');
require('../lib/models/file-system-change-observer.js');
require('../lib/models/workdir-context-pool.js');
require('../lib/switchboard.js');
require('../lib/yardstick.js');
require('../lib/solid-setup.js');
require('../dedent.js');
require('electron');
require('./utils.js');

// Port changes: the package renders into the spec window's own Pulsar
// environment (much of `lib/` reaches the global `atom`), and its state is
// read through the API the mounted `App` hands its delegate. Specifically:
//
// - "construction": the initial (guessed) context is read right after
//   `activate()` mounts the app, before activation finishes.
// - The original stubbed `rerender` to see that a context update re-rendered;
//   these cases watch the switchboard's "finish context change render" event.
// - "does nothing when the workspace is destroyed" stubs `isDestroyed()`
//   (the spec window's environment can't be destroyed).
// - The commit preview/detail stub factories are gone (pane items are no
//   longer stubbed until the package renders); their cases check that
//   `createPaneItem` restores both kinds of item instead.
describe('GithubPackage', () => {
  let githubPackage;
  let configDirPath;
  spec_helpers.useSpecTimeout(30000);
  beforeEach(() => {
    jasmine.useRealClock();
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    githubPackage = null;
    configDirPath = lib_helpers.temp.mkdirSync('github-config-');
  });
  afterEach(async () => {
    await githubPackage?.deactivate();
  });
  let configFile = () => path.join(configDirPath, `${lib_packageConfig.PACKAGE_NAME}.cson`);
  let markNotFirstRun = () => index.fs.writeFile(configFile(), '', {
    encoding: 'utf8'
  });
  function buildPackage({
    initialPaths
  } = {}) {
    githubPackage = new lib_githubPackage.default({
      workspace: atom.workspace,
      project: atom.project,
      commands: atom.commands,
      notifications: atom.notifications,
      tooltips: atom.tooltips,
      styles: atom.styles,
      keymaps: atom.keymaps,
      grammars: atom.grammars,
      config: atom.config,
      deserializers: atom.deserializers,
      confirm: atom.confirm.bind(atom),
      getLoadSettings: initialPaths ? () => ({
        ...atom.getLoadSettings(),
        initialProjectRoots: initialPaths
      }) : atom.getLoadSettings.bind(atom),
      currentWindow: atom.getCurrentWindow(),
      configDirPath,
      loginModel: new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy)
    });
    return githubPackage;
  }
  let app = () => githubPackage.getApp();
  let contextPool = () => githubPackage.getContextPool();
  /** Activates the package and waits for its first context update. */
  async function activate(state = {}) {
    githubPackage ?? (githubPackage = buildPackage());
    let pending = githubPackage.activate(state);
    let updated = app().getSwitchboard().getFinishActiveContextUpdatePromise();
    await pending;
    await updated;
  }
  /** Runs `chunk`, then waits for the context update it causes. */
  async function contextUpdateAfter(chunk) {
    let updated = app().getSwitchboard().getFinishActiveContextUpdatePromise();
    await chunk();
    await updated;
  }
  let setProjectPaths = paths => atom.project.setPaths(paths);
  function assertUsesContext(workdirPath) {
    let context = contextPool().getContext(workdirPath);
    spec_helpers.assert.isTrue(context.isPresent());
    spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath);
    spec_helpers.assert.strictEqual(context.getRepository(), githubPackage.getActiveRepository());
    spec_helpers.assert.strictEqual(context.getResolutionProgress(), githubPackage.getActiveResolutionProgress());
  }
  describe('construction', () => {
    async function constructWith(projectPaths, initialPaths) {
      let realProjectPaths = await Promise.all(projectPaths.map(p => lib_helpers.getTempDir({
        prefix: p
      })));
      setProjectPaths(realProjectPaths);
      await markNotFirstRun();
      let pkg = buildPackage({
        initialPaths
      });
      // The app mounts during `activate()`, starting with its guess.
      void pkg.activate({});
      return pkg.getActiveRepository();
    }
    function assertAbsentLike(repository) {
      spec_helpers.assert.isTrue(repository.isUndetermined());
      spec_helpers.assert.isFalse(repository.showGitTabLoading());
      spec_helpers.assert.isTrue(repository.showGitTabInit());
    }
    function assertLoadingLike(repository) {
      spec_helpers.assert.isTrue(repository.isUndetermined());
      spec_helpers.assert.isTrue(repository.showGitTabLoading());
      spec_helpers.assert.isFalse(repository.showGitTabInit());
    }
    it('with no projects or initial paths begins with an absent-like undetermined context', async () => {
      assertAbsentLike(await constructWith([], []));
    });
    it('with one existing project begins with a loading-like undetermined context', async () => {
      assertLoadingLike(await constructWith(['one'], []));
    });
    it('with several existing projects begins with an absent-like undetermined context', async () => {
      assertAbsentLike(await constructWith(['one', 'two'], []));
    });
    it('with no projects but one initial path begins with a loading-like undetermined context', async () => {
      assertLoadingLike(await constructWith([], ['one']));
    });
    it('with no projects and several initial paths begins with an absent-like undetermined context', async () => {
      assertAbsentLike(await constructWith([], ['one', 'two']));
    });
    it('with one project and initial paths begins with a loading-like undetermined context', async () => {
      assertLoadingLike(await constructWith(['one'], ['two', 'three']));
    });
    it('with several projects and an initial path begins with an absent-like undetermined context', async () => {
      assertAbsentLike(await constructWith(['one', 'two'], ['three']));
    });
  });
  describe('activate()', () => {
    describe('with no projects or state', () => {
      beforeEach(async () => {
        setProjectPaths([]);
        await activate();
      });
      it('uses an undetermined repository context', () => {
        spec_helpers.assert.isTrue(githubPackage.getActiveRepository().isUndetermined());
      });
    });
    describe('with only 1 project', () => {
      let workdirPath;
      beforeEach(async () => {
        workdirPath = await spec_helpers.cloneRepository('three-files');
        setProjectPaths([workdirPath]);
        await activate();
      });
      it("uses the project's context", () => {
        assertUsesContext(workdirPath);
      });
    });
    describe('with only projects', () => {
      let workdirPath1, workdirPath2, nonRepositoryPath;
      beforeEach(async () => {
        [workdirPath1, workdirPath2, nonRepositoryPath] = await Promise.all([spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files'), lib_helpers.getTempDir()]);
        setProjectPaths([workdirPath1, workdirPath2, nonRepositoryPath]);
        await activate();
      });
      it("uses the first project's context", () => {
        assertUsesContext(workdirPath1);
      });
      it('creates contexts from preexisting projects', () => {
        spec_helpers.assert.isTrue(contextPool().getContext(workdirPath1).isPresent());
        spec_helpers.assert.isTrue(contextPool().getContext(workdirPath2).isPresent());
        spec_helpers.assert.isTrue(contextPool().getContext(nonRepositoryPath).isPresent());
      });
    });
    describe('with projects and state', () => {
      let workdirPath2;
      beforeEach(async () => {
        let paths = await Promise.all([spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files')]);
        workdirPath2 = paths[1];
        setProjectPaths(paths);
        await activate({
          activeRepositoryPath: workdirPath2
        });
      });
      it("uses the serialized state's context", () => {
        assertUsesContext(workdirPath2);
      });
    });
    describe('with 1 project and absent state', () => {
      let workdirPath1;
      beforeEach(async () => {
        let workdirPath2;
        [workdirPath1, workdirPath2] = await Promise.all([spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files')]);
        setProjectPaths([workdirPath1]);
        await activate({
          activeRepositoryPath: workdirPath2
        });
      });
      it("uses the project's context", () => {
        assertUsesContext(workdirPath1);
      });
    });
    describe('with showOnStartup and no config file', () => {
      beforeEach(async () => {
        await index.fs.remove(configFile());
        atom.config.set('welcome.showOnStartup', true);
        await activate();
      });
      it('renders with startOpen', () => {
        spec_helpers.assert.isTrue(app().getStartOpen());
      });
      it('renders without startRevealed', () => {
        spec_helpers.assert.isFalse(app().getStartRevealed());
      });
      it('writes a config', async () => {
        spec_helpers.assert.isTrue(await lib_helpers.fileExists(configFile()));
      });
    });
    describe('without showOnStartup and no config file', () => {
      beforeEach(async () => {
        await index.fs.remove(configFile());
        atom.config.set('welcome.showOnStartup', false);
        await activate();
      });
      it('renders with startOpen', () => {
        spec_helpers.assert.isTrue(app().getStartOpen());
      });
      it('renders with startRevealed', () => {
        spec_helpers.assert.isTrue(app().getStartRevealed());
      });
      it('writes a config', async () => {
        spec_helpers.assert.isTrue(await lib_helpers.fileExists(configFile()));
      });
    });
    describe("when it's not the first run for new projects", () => {
      beforeEach(async () => {
        await markNotFirstRun();
        await activate();
      });
      it('renders with startOpen', () => {
        spec_helpers.assert.isTrue(app().getStartOpen());
      });
      it('renders without startRevealed', () => {
        spec_helpers.assert.isFalse(app().getStartRevealed());
      });
      it('has a config', async () => {
        spec_helpers.assert.isTrue(await lib_helpers.fileExists(configFile()));
      });
    });
    describe("when it's not the first run for existing projects", () => {
      beforeEach(async () => {
        await markNotFirstRun();
        await activate({
          newProject: false
        });
      });
      it('renders without startOpen', () => {
        spec_helpers.assert.isFalse(app().getStartOpen());
      });
      it('renders without startRevealed', () => {
        spec_helpers.assert.isFalse(app().getStartRevealed());
      });
      it('has a config', async () => {
        spec_helpers.assert.isTrue(await lib_helpers.fileExists(configFile()));
      });
    });
  });
  describe('scheduleActiveContextUpdate()', () => {
    beforeEach(async () => {
      await markNotFirstRun();
    });
    describe('with no projects', () => {
      beforeEach(async () => {
        setProjectPaths([]);
        await activate();
      });
      it('uses an absent guess repository', () => {
        spec_helpers.assert.isTrue(githubPackage.getActiveRepository().isAbsentGuess());
      });
    });
    describe('with existing projects', () => {
      let workdirPath1, workdirPath2, workdirPath3;
      beforeEach(async () => {
        [workdirPath1, workdirPath2, workdirPath3] = await Promise.all([spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files')]);
        setProjectPaths([workdirPath1, workdirPath2]);
        await activate();
      });
      it("uses the first project's context", () => {
        assertUsesContext(workdirPath1);
      });
      it('has no contexts for projects that are not open', () => {
        spec_helpers.assert.isFalse(contextPool().getContext(workdirPath3).isPresent());
      });
      describe('when opening a new project', () => {
        beforeEach(async () => {
          await contextUpdateAfter(() => setProjectPaths([workdirPath1, workdirPath2, workdirPath3]));
        });
        it('creates a new context', () => {
          spec_helpers.assert.isTrue(contextPool().getContext(workdirPath3).isPresent());
        });
      });
      describe('when removing a project', () => {
        it("removes the project's context", async () => {
          await contextUpdateAfter(() => setProjectPaths([workdirPath1]));
          spec_helpers.assert.isFalse(contextPool().getContext(workdirPath2).isPresent());
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath1);
        });
        it('does nothing if the context is locked', async () => {
          await app().scheduleActiveContextUpdate({
            usePath: workdirPath2,
            lock: true
          });
          await contextUpdateAfter(() => setProjectPaths([workdirPath1]));
          spec_helpers.assert.isTrue(contextPool().getContext(workdirPath2).isPresent());
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath2);
        });
      });
      describe('when removing all projects', () => {
        beforeEach(async () => {
          await contextUpdateAfter(() => setProjectPaths([]));
        });
        it("removes the projects' context", () => {
          spec_helpers.assert.isFalse(contextPool().getContext(workdirPath1).isPresent());
        });
        it('uses an absent repo', () => {
          spec_helpers.assert.isTrue(githubPackage.getActiveRepository().isAbsent());
        });
      });
      describe('when changing the active pane item', () => {
        it('follows the active pane item', async () => {
          let itemPath2 = path.join(workdirPath2, 'b.txt');
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath1);
          await contextUpdateAfter(() => atom.workspace.open(itemPath2));
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath2);
        });
        it('uses a context associated with a project root for paths within that root', async () => {
          let workdirPath4 = await lib_helpers.getTempDir();
          await index.fs.mkdir(path.join(workdirPath4, 'subdir'));
          let itemPath4 = path.join(workdirPath4, 'subdir/file.txt');
          await index.fs.writeFile(itemPath4, 'content\n');
          await contextUpdateAfter(() => setProjectPaths([workdirPath1, workdirPath4]));
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath1);
          await contextUpdateAfter(() => atom.workspace.open(itemPath4));
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath4);
        });
        it('uses a context of the containing directory for file item paths not in any root', async () => {
          let workdirPath4 = await lib_helpers.getTempDir();
          let itemPath4 = path.join(workdirPath4, 'file.txt');
          await index.fs.writeFile(itemPath4, 'content\n');
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath1);
          await contextUpdateAfter(() => atom.workspace.open(itemPath4));
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath4);
        });
        it('does nothing if the context is locked', async () => {
          let itemPath2 = path.join(workdirPath2, 'c.txt');
          await app().scheduleActiveContextUpdate({
            usePath: workdirPath1,
            lock: true
          });
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath1);
          // A locked context ignores the pane item, so no update follows.
          await atom.workspace.open(itemPath2);
          await new Promise(resolve => setTimeout(resolve, 200));
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath1);
        });
      });
      describe('with a locked context', () => {
        it('preserves the locked context in the pool', async () => {
          await app().scheduleActiveContextUpdate({
            usePath: workdirPath1,
            lock: true
          });
          await contextUpdateAfter(() => setProjectPaths([workdirPath2]));
          spec_helpers.assert.isTrue(contextPool().getContext(workdirPath1).isPresent());
          spec_helpers.assert.isTrue(contextPool().getContext(workdirPath2).isPresent());
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath1);
        });
        // Port change: the original opened a file in workdir 2 (misnamed
        // `itemPath1b`) after unlocking and expected to stay in workdir 1;
        // an unlocked context follows the active item, so open one there.
        it('may be unlocked', async () => {
          let itemPath1a = path.join(workdirPath1, 'a.txt');
          let itemPath2b = path.join(workdirPath2, 'b.txt');
          await app().scheduleActiveContextUpdate({
            usePath: workdirPath2,
            lock: true
          });
          await atom.workspace.open(itemPath1a);
          await new Promise(resolve => setTimeout(resolve, 200));
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath2);
          await app().scheduleActiveContextUpdate({
            usePath: workdirPath1,
            lock: false
          });
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath1);
          await contextUpdateAfter(() => atom.workspace.open(itemPath2b));
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath2);
        });
        it('triggers a re-render when the context is unchanged', async () => {
          let rendered = jasmine.createSpy('didFinishContextChangeRender');
          let sub = app().getSwitchboard().onDidFinishContextChangeRender(rendered);
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath1);
          await app().scheduleActiveContextUpdate({
            usePath: workdirPath1,
            lock: true
          });
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath1);
          spec_helpers.assert.isTrue(rendered.wasCalled);
          rendered.reset();
          await app().scheduleActiveContextUpdate({
            usePath: workdirPath1,
            lock: false
          });
          spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath1);
          spec_helpers.assert.isTrue(rendered.wasCalled);
          sub.dispose();
        });
      });
      it('does nothing when the workspace is destroyed', async () => {
        let rendered = jasmine.createSpy('didFinishContextChangeRender');
        let sub = app().getSwitchboard().onDidFinishContextChangeRender(rendered);
        spyOn(atom.workspace, 'isDestroyed').andReturn(true);
        await app().scheduleActiveContextUpdate({
          usePath: workdirPath2
        });
        spec_helpers.assert.isFalse(rendered.wasCalled);
        spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath1);
        sub.dispose();
      });
    });
    describe('with non-repository, no-conflict, and in-progress merge-conflict projects', () => {
      let nonRepositoryPath, workdirNoConflict, workdirMergeConflict;
      let remainingMarkerCount = 3;
      beforeEach(async () => {
        workdirMergeConflict = await spec_helpers.cloneRepository('merge-conflict');
        workdirNoConflict = await spec_helpers.cloneRepository('three-files');
        nonRepositoryPath = await index.fs.realpath(lib_helpers.temp.mkdirSync());
        index.fs.writeFileSync(path.join(nonRepositoryPath, 'c.txt'), '');
        setProjectPaths([workdirMergeConflict, workdirNoConflict, nonRepositoryPath]);
        await activate();
        let resolutionMergeConflict = contextPool().getContext(workdirMergeConflict).getResolutionProgress();
        resolutionMergeConflict.reportMarkerCount('modified-on-both-ours.txt', remainingMarkerCount);
      });
      describe('when selecting an in-progress merge-conflict project', () => {
        let resolutionMergeConflict;
        beforeEach(async () => {
          await app().scheduleActiveContextUpdate({
            usePath: workdirMergeConflict
          });
          resolutionMergeConflict = contextPool().getContext(workdirMergeConflict).getResolutionProgress();
        });
        it("uses the project's resolution progress", () => {
          spec_helpers.assert.strictEqual(githubPackage.getActiveResolutionProgress(), resolutionMergeConflict);
        });
        it('has active resolution progress', () => {
          spec_helpers.assert.isFalse(githubPackage.getActiveResolutionProgress().isEmpty());
        });
        it('has the correct number of remaining markers', () => {
          spec_helpers.assert.strictEqual(githubPackage.getActiveResolutionProgress().getRemaining('modified-on-both-ours.txt'), remainingMarkerCount);
        });
      });
      describe('when opening a no-conflict repository project', () => {
        let resolutionNoConflict;
        beforeEach(async () => {
          await app().scheduleActiveContextUpdate({
            usePath: workdirNoConflict
          });
          resolutionNoConflict = contextPool().getContext(workdirNoConflict).getResolutionProgress();
        });
        it("uses the project's resolution progress", () => {
          spec_helpers.assert.strictEqual(githubPackage.getActiveResolutionProgress(), resolutionNoConflict);
        });
        it('has no active resolution progress', () => {
          spec_helpers.assert.isTrue(githubPackage.getActiveResolutionProgress().isEmpty());
        });
      });
      describe('when opening a non-repository project', () => {
        beforeEach(async () => {
          await app().scheduleActiveContextUpdate({
            usePath: nonRepositoryPath
          });
        });
        it('has no active resolution progress', () => {
          spec_helpers.assert.isTrue(githubPackage.getActiveResolutionProgress().isEmpty());
        });
      });
    });
    describe('with projects and absent state', () => {
      let workdirPath1;
      beforeEach(async () => {
        let workdirPath2, workdirPath3;
        [workdirPath1, workdirPath2, workdirPath3] = await Promise.all([spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files')]);
        setProjectPaths([workdirPath1, workdirPath2]);
        await activate();
        await app().scheduleActiveContextUpdate({
          usePath: workdirPath3
        });
      });
      it("uses the first project's context", () => {
        assertUsesContext(workdirPath1);
      });
    });
    describe('with 1 project and state', () => {
      let workdirPath1;
      beforeEach(async () => {
        let workdirPath2;
        [workdirPath1, workdirPath2] = await Promise.all([spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files')]);
        setProjectPaths([workdirPath1]);
        await activate();
        await app().scheduleActiveContextUpdate({
          usePath: workdirPath2
        });
      });
      it("uses the project's context", () => {
        assertUsesContext(workdirPath1);
      });
    });
    describe('with projects and state', () => {
      let workdirPath2;
      beforeEach(async () => {
        let workdirPath1;
        [workdirPath1, workdirPath2] = await Promise.all([spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files')]);
        setProjectPaths([workdirPath1, workdirPath2]);
        await activate();
        await app().scheduleActiveContextUpdate({
          usePath: workdirPath2
        });
      });
      it("uses the state's context", () => {
        spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath2);
      });
    });
    describe('with a non-repository project', () => {
      let nonRepositoryPath;
      beforeEach(async () => {
        nonRepositoryPath = await lib_helpers.getTempDir();
        setProjectPaths([nonRepositoryPath]);
        await activate();
        await app().scheduleActiveContextUpdate();
        await githubPackage.getActiveRepository().getLoadPromise();
      });
      it('creates a context for the project', () => {
        spec_helpers.assert.isTrue(contextPool().getContext(nonRepositoryPath).isPresent());
      });
      it('is not cached', async () => {
        spec_helpers.assert.isNull(await app().getWorkdirCache().find(nonRepositoryPath));
      });
      it('uses an empty repository', () => {
        spec_helpers.assert.isTrue(githubPackage.getActiveRepository().isEmpty());
      });
      it('does not use an absent repository', () => {
        spec_helpers.assert.isFalse(githubPackage.getActiveRepository().isAbsent());
      });
    });
    describe("with a repository project's subdirectory", () => {
      let workdirPath;
      beforeEach(async () => {
        workdirPath = await spec_helpers.cloneRepository('three-files');
        setProjectPaths([path.join(workdirPath, 'subdir-1')]);
        await activate();
        await app().scheduleActiveContextUpdate();
      });
      it("uses the repository's project context", () => {
        spec_helpers.assert.strictEqual(githubPackage.getActiveWorkdir(), workdirPath);
      });
    });
    describe('with a repository project', () => {
      let workdirPath;
      beforeEach(async () => {
        workdirPath = await spec_helpers.cloneRepository('three-files');
        setProjectPaths([workdirPath]);
        await activate();
        await app().scheduleActiveContextUpdate();
      });
      it('creates a context for the project', () => {
        spec_helpers.assert.isTrue(contextPool().getContext(workdirPath).isPresent());
      });
      describe('when the repository is destroyed', () => {
        beforeEach(() => {
          contextPool().getContext(workdirPath).getRepository().destroy();
        });
        it('uses an absent repository', () => {
          spec_helpers.assert.isTrue(githubPackage.getActiveRepository().isAbsent());
        });
      });
    });
    describe('with a symlinked repository project', () => {
      beforeEach(async () => {
        let workdirPath = await spec_helpers.cloneRepository('three-files');
        let symlinkPath = (await index.fs.realpath(lib_helpers.temp.mkdirSync())) + '-symlink';
        index.fs.symlinkSync(workdirPath, symlinkPath);
        setProjectPaths([symlinkPath]);
        await activate();
        await app().scheduleActiveContextUpdate();
      });
      it('uses a repository', async () => {
        await spec_helpers.waitForCondition(() => githubPackage.getActiveRepository(), 'a repository');
      });
    });
  });
  describe('initialize()', () => {
    describe('with a non-repository project', () => {
      let nonRepositoryPath;
      beforeEach(async () => {
        await markNotFirstRun();
        nonRepositoryPath = await lib_helpers.getTempDir();
        setProjectPaths([nonRepositoryPath]);
        await activate();
        await githubPackage.getActiveRepository().getLoadPromise();
        await app().initialize(nonRepositoryPath);
      });
      it('creates a repository for the project', () => {
        spec_helpers.assert.isTrue(githubPackage.getActiveRepository().isPresent());
      });
      it('uses the newly created repository for the project', () => {
        spec_helpers.assert.strictEqual(githubPackage.getActiveRepository(), contextPool().getContext(nonRepositoryPath).getRepository());
      });
    });
  });
  describe('clone()', () => {
    beforeEach(async () => {
      await markNotFirstRun();
    });
    describe('with an existing project', () => {
      let existingPath, sourcePath;
      beforeEach(async () => {
        sourcePath = await spec_helpers.cloneRepository();
        existingPath = await lib_helpers.getTempDir();
        setProjectPaths([existingPath]);
        await activate();
        await githubPackage.getActiveRepository().getLoadPromise();
        await app().clone(sourcePath, existingPath);
      });
      it('clones into the existing project', async () => {
        spec_helpers.assert.strictEqual(await app().getWorkdirCache().find(existingPath), existingPath);
      });
    });
    describe('with no projects', () => {
      let newPath, sourcePath, originalRepo;
      beforeEach(async () => {
        sourcePath = await spec_helpers.cloneRepository();
        newPath = await lib_helpers.getTempDir();
        setProjectPaths([]);
        await activate();
        originalRepo = githubPackage.getActiveRepository();
        await originalRepo.getLoadPromise();
        await contextUpdateAfter(() => app().clone(sourcePath, newPath));
      });
      it('creates a new project', () => {
        spec_helpers.assert.deepEqual(atom.project.getPaths(), [newPath]);
      });
      it('clones into a new project', () => {
        spec_helpers.assert.notStrictEqual(githubPackage.getActiveRepository(), originalRepo);
      });
    });
  });
  describe('createPaneItem()', () => {
    beforeEach(() => {
      buildPackage();
    });
    it('restores a commit preview item', () => {
      let uri = lib_items_commitPreviewItem.buildURI('/home');
      let item = githubPackage.createPaneItem({
        uri
      });
      spec_helpers.assert.isTrue(item instanceof lib_items_commitPreviewItem);
      spec_helpers.assert.strictEqual(item.getTitle(), 'Staged Changes');
      spec_helpers.assert.strictEqual(item.getURI(), uri);
    });
    it('restores a commit detail item', () => {
      let uri = lib_items_commitDetailItem.buildURI('/home', '1234');
      let item = githubPackage.createPaneItem({
        uri
      });
      spec_helpers.assert.isTrue(item instanceof lib_items_commitDetailItem);
      spec_helpers.assert.strictEqual(item.getTitle(), 'Commit: 1234');
      spec_helpers.assert.strictEqual(item.getURI(), uri);
    });
  });
  describe('with repository projects', () => {
    let workdirPath1, workdirPath2;
    let atomGitRepository1, atomGitRepository2;
    let repository1, repository2;
    beforeEach(async () => {
      [workdirPath1, workdirPath2] = await Promise.all([spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files')]);
      index.fs.writeFileSync(path.join(workdirPath1, 'c.txt'), 'ch-ch-ch-changes', 'utf8');
      index.fs.writeFileSync(path.join(workdirPath2, 'c.txt'), 'ch-ch-ch-changes', 'utf8');
      await markNotFirstRun();
      setProjectPaths([workdirPath1, workdirPath2]);
      await activate();
      await spec_helpers.waitForCondition(() => contextPool().getContext(workdirPath1).getChangeObserver()?.isStarted() && contextPool().getContext(workdirPath2).getChangeObserver()?.isStarted(), 'the file watchers to start', 15000);
      [atomGitRepository1, atomGitRepository2] = atom.project.getRepositories();
      spyOn(atomGitRepository1, 'refreshStatus');
      spyOn(atomGitRepository2, 'refreshStatus');
      repository1 = contextPool().getContext(workdirPath1).getRepository();
      repository2 = contextPool().getContext(workdirPath2).getRepository();
      spyOn(repository1, 'observeFilesystemChange');
      spyOn(repository2, 'observeFilesystemChange');
    });
    // On Linux the package uses `WorkspaceChangeObserver`, which watches only
    // `.git/` and so never sees these writes to the working tree. The original
    // skipped these on Linux too. (Commits, below, are seen everywhere.)
    const describeUnlessLinux = process.platform === 'linux' ? xdescribe : describe;
    describeUnlessLinux('when a file change is made outside Atom in workspace 1', () => {
      beforeEach(() => {
        index.fs.writeFileSync(path.join(workdirPath1, 'a.txt'), 'some changes', 'utf8');
      });
      it('refreshes the corresponding repository', async () => {
        await spec_helpers.waitForCondition(() => repository1.observeFilesystemChange.wasCalled, 'a refresh');
      });
      it('refreshes the corresponding Atom GitRepository', async () => {
        await spec_helpers.waitForCondition(() => atomGitRepository1.refreshStatus.wasCalled, 'a refresh');
      });
    });
    describeUnlessLinux('when a file change is made outside Atom in workspace 2', () => {
      beforeEach(() => {
        index.fs.writeFileSync(path.join(workdirPath2, 'b.txt'), 'other changes', 'utf8');
      });
      it('refreshes the corresponding repository', async () => {
        await spec_helpers.waitForCondition(() => repository2.observeFilesystemChange.wasCalled, 'a refresh');
      });
      it('refreshes the corresponding Atom GitRepository', async () => {
        await spec_helpers.waitForCondition(() => atomGitRepository2.refreshStatus.wasCalled, 'a refresh');
      });
    });
    describe('when a commit is made outside Atom in workspace 1', () => {
      beforeEach(async () => {
        await repository1.git.exec(['commit', '-am', 'commit in repository1']);
      });
      it('refreshes the corresponding repository', async () => {
        await spec_helpers.waitForCondition(() => repository1.observeFilesystemChange.wasCalled, 'a refresh');
      });
      it('refreshes the corresponding Atom GitRepository', async () => {
        await spec_helpers.waitForCondition(() => atomGitRepository1.refreshStatus.wasCalled, 'a refresh');
      });
    });
    describe('when a commit is made outside Atom in workspace 2', () => {
      beforeEach(async () => {
        await repository2.git.exec(['commit', '-am', 'commit in repository2']);
      });
      it('refreshes the corresponding repository', async () => {
        await spec_helpers.waitForCondition(() => repository2.observeFilesystemChange.wasCalled, 'a refresh');
      });
      it('refreshes the corresponding Atom GitRepository', async () => {
        await spec_helpers.waitForCondition(() => atomGitRepository2.refreshStatus.wasCalled, 'a refresh');
      });
    });
  });
});
