'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../web.js');
var atom$1 = require('atom');
var eventKit = require('../event-kit.js');
var path = require('path');
var lib_app = require('./app.js');
var lib_asyncQueue = require('./async-queue.js');
var lib_atomEnvironment = require('./atom-environment.js');
var lib_getRepoPipelineManager = require('./get-repo-pipeline-manager.js');
var lib_gitWorker = require('./git-worker.js');
var lib_helpers = require('../helpers.js');
var lib_items_changedFileItem = require('./items/changed-file-item.js');
var lib_items_commitDetailItem = require('./items/commit-detail-item.js');
var lib_items_commitPreviewItem = require('./items/commit-preview-item.js');
var lib_items_gitTabItem = require('./items/git-tab-item.js');
var lib_items_githubTabItem = require('./items/github-tab-item.js');
var lib_items_issueishDetailItem = require('./items/issueish-detail-item.js');
var lib_items_reviewsItem = require('./items/reviews-item.js');
var lib_models_githubLoginModel = require('./models/github-login-model.js');
var lib_models_styleCalculator = require('./models/style-calculator.js');
var lib_models_workdirCache = require('./models/workdir-cache.js');
var lib_models_workdirContext = require('./models/workdir-context.js');
var lib_models_workdirContextPool = require('./models/workdir-context-pool.js');
var lib_packageConfig = require('./package-config.js');
var lib_switchboard = require('./switchboard.js');
var solid = require('../solid.js');
require('../index3.js');
require('../index.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('./controllers/root-controller.js');
require('../index4.js');
require('./atom/commands.js');
require('./atom/pane-item-host.js');
require('./atom/status-bar.js');
require('os');
require('events');
require('./atom/uri-pattern.js');
require('url');
require('../package-json.js');
require('./items/file-patch-pane-item.js');
require('./atom/base-pane-item.js');
require('./models/author.js');
require('./models/conflicts/conflict.js');
require('./models/conflicts/banner.js');
require('./models/conflicts/marker-tools.js');
require('./models/conflicts/parser/index.js');
require('./models/conflicts/position.js');
require('./models/conflicts/parser/noop-visitor.js');
require('./models/conflicts/parser/adapter.js');
require('./models/conflicts/separator.js');
require('./models/conflicts/side.js');
require('./models/conflicts/source.js');
require('./models/endpoint.js');
require('./object-format.js');
require('../composite-git-strategy.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('./git-prompt-server.js');
require('net');
require('./git-temp-dir.js');
require('./models/command-config.js');
require('crypto');
require('./models/patch/file.js');
require('./models/branch-set.js');
require('./models/branch.js');
require('./models/commit.js');
require('./models/patch/builder.js');
require('../console.js');
require('./models/patch/file-patch.js');
require('./models/patch/patch.js');
require('./models/patch/hunk.js');
require('./models/patch/region.js');
require('./models/patch/multi-file-patch.js');
require('./models/patch/patch-buffer.js');
require('./models/operation-states.js');
require('./models/remote-set.js');
require('./models/remote.js');
require('./models/repository-states/cache/keys.js');
require('./views/git-timings-view.js');
require('./atom/octicon.js');
require('../index2.js');
require('./containers/comment-decorations-container.js');
require('./controllers/comment-decorations-controller.js');
require('./atom/gutter.js');
require('./atom/atom-text-editor.js');
require('./models/pull-request-checkout.js');
require('./hooks/use-model-value.js');
require('./controllers/editor-comment-decorations-controller.js');
require('./atom/decoration.js');
require('../marker.js');
require('./models/comment-position.js');
require('@pulsar-edit/whats-my-line');
require('./controllers/comment-gutter-decoration-controller.js');
require('./graphql/index.js');
require('../graphql.web.js');
require('./hooks/use-comment-translations.js');
require('../use-github-client.js');
require('./views/query-error-view.js');
require('./views/error-view.js');
require('./views/github-login-view.js');
require('./shared/keytar-strategy.js');
require('./views/offline-view.js');
require('./queries/keys.js');
require('./containers/aggregated-reviews-container.js');
require('./accumulators/review-comments-accumulator.js');
require('./controllers/emoji-reactions-controller.js');
require('./mutations/add-reaction.js');
require('./mutations/remove-reaction.js');
require('./views/emoji-reactions-view.js');
require('./atom/tooltip.js');
require('./controllers/reaction-picker-controller.js');
require('./views/reaction-picker-view.js');
require('./accumulators/accumulator.js');
require('./accumulators/review-summaries-accumulator.js');
require('../moment.js');
require('./accumulators/review-threads-accumulator.js');
require('./containers/pr-patch-container.js');
require('./models/patch/filter.js');
require('./items/changed-file-item-view.js');
require('./containers/changed-file-container.js');
require('./controllers/changed-file-controller.js');
require('./controllers/multi-file-patch-controller.js');
require('./views/multi-file-patch-view.js');
require('./hooks/use-config.js');
require('./views/file-patch-header-view.js');
require('./atom/button.js');
require('./views/file-patch-meta-view.js');
require('./views/hunk-header-view.js');
require('../keystroke.js');
require('./hooks/use-auto-close-when-empty.js');
require('./views/loading-view.js');
require('./hooks/use-workdir-repository.js');
require('./items/commit-detail-item-view.js');
require('./containers/commit-detail-container.js');
require('./controllers/commit-detail-controller.js');
require('./views/commit-detail-view.js');
require('./emoji.js');
require('./items/commit-preview-item-view.js');
require('./containers/commit-preview-container.js');
require('./controllers/commit-preview-controller.js');
require('./items/git-tab-item-view.js');
require('./containers/git-tab-container.js');
require('./controllers/git-tab-controller.js');
require('./hooks/use-mentionable-users.js');
require('./views/git-tab-view.js');
require('./controllers/commit-controller.js');
require('./hooks/use-is-active-pane-item.js');
require('./views/commit-view.js');
require('./atom/ui/select.js');
require('./focusable-group.js');
require('./views/co-author-form.js');
require('./controllers/git-tab-header-controller.js');
require('./views/git-tab-header-view.js');
require('./controllers/recent-commits-controller.js');
require('./views/recent-commits-view.js');
require('./views/time-ago.js');
require('./views/git-identity-view.js');
require('./views/staging-view.js');
require('./models/composite-list-selection.js');
require('./models/list-selection.js');
require('./models/conflicts/resolution-progress.js');
require('./items/git-tab-item-context.js');
require('./views/file-patch-list-item-view.js');
require('./views/merge-conflict-list-item-view.js');
require('./items/git-timings-item.js');
require('./items/github-tab-item-view.js');
require('./containers/github-tab-container.js');
require('./models/operation-state-observer.js');
require('./models/refresher.js');
require('./controllers/github-tab-controller.js');
require('./views/github-tab-view.js');
require('./containers/github-tab-header-container.js');
require('./controllers/github-tab-header-controller.js');
require('./views/github-tab-header-view.js');
require('./containers/remote-container.js');
require('./controllers/remote-controller.js');
require('./controllers/issueish-searches-controller.js');
require('./models/search.js');
require('./containers/current-pull-request-container.js');
require('./controllers/issueish-list-controller.js');
require('./atom/menu-context.js');
require('./models/issueish.js');
require('./models/build-status.js');
require('./hooks/use-pr-checks.js');
require('./views/check-run-view.js');
require('./views/github-dotcom-markdown.js');
require('./items/issueish-tooltip-item.js');
require('./containers/issueish-tooltip-container.js');
require('./items/user-mention-tooltip-item.js');
require('./views/issueish-link.js');
require('./views/check-suite-view.js');
require('./views/issueish-list-view.js');
require('./views/accordion.js');
require('./views/query-error-tile.js');
require('./views/status-donut-chart.js');
require('./views/donut-chart.js');
require('./views/create-pull-request-tile.js');
require('./containers/issueish-search-container.js');
require('./views/github-blank-nolocal.js');
require('./views/github-blank-noremote.js');
require('./views/github-blank-uninitialized.js');
require('./views/remote-selector-view.js');
require('./items/issueish-detail-item-view.js');
require('./models/repository.js');
require('./action-pipeline.js');
require('./models/repository-states/absent.js');
require('./models/repository-states/absent-guess.js');
require('./models/repository-states/loading.js');
require('./models/repository-states/loading-guess.js');
require('./models/repository-states/cloning.js');
require('./models/repository-states/destroyed.js');
require('./models/repository-states/empty.js');
require('./models/repository-states/initializing.js');
require('./models/repository-states/present.js');
require('../discard-history.js');
require('./models/discard-history-stores.js');
require('./models/workspace-change-observer.js');
require('./models/event-logger.js');
require('./models/repository-states/too-large.js');
require('./models/repository-states/untrusted-config.js');
require('./models/repository-states/untrusted.js');
require('./models/repository-states/untrusted-owner.js');
require('./containers/issueish-detail-container.js');
require('./controllers/issueish-detail-controller.js');
require('./views/issue-detail-view.js');
require('./controllers/issue-timeline-controller.js');
require('./views/timeline-items/cross-referenced-events-view.js');
require('./views/timeline-items/cross-referenced-event-view.js');
require('./views/issueish-badge.js');
require('./views/timeline-items/issue-comment-view.js');
require('./periodic-refresher.js');
require('./views/issueish-timeline-view.js');
require('./views/timeline-items/commit-comment-thread-view.js');
require('./views/timeline-items/commit-comment-view.js');
require('./views/timeline-items/commits-view.js');
require('./views/timeline-items/commit-view.js');
require('./views/timeline-items/head-ref-force-pushed-event-view.js');
require('./views/timeline-items/merged-event-view.js');
require('./views/timeline-items/pull-request-review-view.js');
require('./models/review-state.js');
require('./views/pr-detail-view.js');
require('../tabs.js');
require('./controllers/pr-checkout-controller.js');
require('./models/enableable-operation.js');
require('./controllers/pr-timeline-controller.js');
require('./containers/pr-changed-files-container.js');
require('./views/checkout-button.js');
require('./views/pr-commits-view.js');
require('./views/pr-commit-view.js');
require('./views/pr-statuses-view.js');
require('./views/pr-status-context-view.js');
require('./views/reviews-footer-view.js');
require('./hooks/use-github-login.js');
require('./items/reviews-item-view.js');
require('./containers/reviews-container.js');
require('./controllers/reviews-controller.js');
require('./mutations/add-pr-review-comment.js');
require('./mutations/delete-pr-review.js');
require('./mutations/delete-pr-review-comment.js');
require('./mutations/resolve-review-thread.js');
require('./mutations/submit-pr-review.js');
require('./mutations/unresolve-review-thread.js');
require('./mutations/update-pr-review-comment.js');
require('./mutations/update-pr-review-summary.js');
require('./views/reviews-view.js');
require('./views/actionable-review-view.js');
require('./views/patch-preview-view.js');
require('./views/review-comment-view.js');
require('./views/create-dialog.js');
require('./containers/create-dialog-container.js');
require('./controllers/create-dialog-controller.js');
require('./views/create-dialog-view.js');
require('./tab-group.js');
require('./views/dialog-view.js');
require('./atom/panel.js');
require('./views/tabbable.js');
require('./views/directory-select.js');
require('./views/remote-configuration-view.js');
require('./views/repository-home-selection-view.js');
require('./mutations/create-repository.js');
require('./views/open-commit-dialog.js');
require('./views/open-issueish-dialog.js');
require('./controllers/dialogs-controller.js');
require('./views/clone-dialog.js');
require('./views/credential-dialog.js');
require('./views/init-dialog.js');
require('./controllers/discard-actions.js');
require('./controllers/repository-conflict-controller.js');
require('./controllers/editor-conflict-controller.js');
require('../compare-sets.js');
require('./controllers/conflict-controller.js');
require('./controllers/status-bar-tile-controller.js');
require('./views/branch-menu-view.js');
require('./views/branch-view.js');
require('./views/changed-files-count-view.js');
require('./views/github-tile-view.js');
require('./views/push-pull-view.js');
require('./controllers/tab-tracker.js');
require('./models/trusted-repository-store.js');
require('./yardstick.js');
require('./models/file-system-change-observer.js');

function _interopNamespaceDefault(e) {
    var n = Object.create(null);
    if (e) {
        Object.keys(e).forEach(function (k) {
            if (k !== 'default') {
                var d = Object.getOwnPropertyDescriptor(e, k);
                Object.defineProperty(n, k, d.get ? d : {
                    enumerable: true,
                    get: function () { return e[k]; }
                });
            }
        });
    }
    n.default = e;
    return Object.freeze(n);
}

var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);

class PackageDelegate {
  constructor() {
    this.emitter = new eventKit.eventKitExports.Emitter();
    this.activated = false;
    this.savedState = null;
    /** The mounted app, if any. */
    this.app = null;
  }
  /** Called by the app as it mounts (with its API) and unmounts (`null`). */
  didMountApp(app) {
    this.app = app;
  }
  destroy() {
    this.emitter.dispose();
  }
  /**
   * Register a callback to be notified when this package starts to activate.
   *
   * The callback receives the package's serialized state, if any.
   */
  onWillActivate(callback) {
    if (this.activated) {
      callback(this.savedState);
    }
    return this.emitter.on('will-activate', callback);
  }
  /**
   * Register a callback to be notified when this package starts to deactivate.
   *
   * This immediately precedes the calling of {@link GithubPackage#destroy}.
   */
  onWillDeactivate(callback) {
    return this.emitter.on('will-deactivate', callback);
  }
  /**
   * Register a callback to be notified when this package is matched up with a
   * `status-bar` provider.
   *
   * The callback receives the provider's {@link StatusBar} implementation.
   */
  onWillConsumeStatusBar(callback) {
    return this.emitter.on('will-consume-status-bar', callback);
  }
  /** Emitted at the beginning of this package's activation phase. */
  willActivate(state) {
    this.emitter.emit('will-activate', state);
    this.activated = true;
    this.savedState = state;
  }
  /** Emitted at the beginning of this package's deactivation phase. */
  willDeactivate() {
    this.emitter.emit('will-deactivate');
    this.activated = false;
  }
  /**
   * Emitted when this package is matched up with a `status-bar` provider.
   */
  willConsumeStatusBar(statusBar) {
    return this.emitter.emit('will-consume-status-bar', statusBar);
  }
  /**
   * Register a callback to be notified when the app updates its serialization
   * state.
   */
  onDidSetSerialization(callback) {
    return this.emitter.on('did-set-serialization', callback);
  }
  /** Emitted when this package updates its serialization state. */
  didSetSerialization(serialized) {
    this.emitter.emit('did-set-serialization', serialized);
  }
  /**
   * Register a callback to be notified when a pane item was created via
   * deserialization.
   */
  onDidDeserializeItem(callback) {
    return this.emitter.on('did-deserialize-item', callback);
  }
  /** Emitted when this package deserializes a new stub item. */
  // TODO: Can this be batched? Maybe it should be debounced a little bit?
  didDeserializeItem() {
    this.emitter.emit('did-deserialize-item');
  }
}
class GithubPackage {
  constructor({
    workspace,
    project,
    commands,
    notifications,
    tooltips,
    styles,
    grammars,
    keymaps,
    config,
    deserializers,
    confirm,
    getLoadSettings,
    currentWindow,
    configDirPath,
    loginModel = undefined
  }) {
    this.delegate = new PackageDelegate();
    this.activeContextQueue = new lib_asyncQueue();
    this.workdirCache = new lib_models_workdirCache();
    this.switchboard = new lib_switchboard();
    this.subscriptions = new atom$1.CompositeDisposable();
    /** Whether to start with the Git and GitHub pane items already open. */
    this.startOpen = false;
    this.activated = false;
    this.rendered = false;
    /** The serialization state of the package. */
    this.serialized = null;
    lib_helpers.autobind(this, 'consumeStatusBar', 'createDockItemStub', 'createPaneItem', 'destroyGitTabItem', 'destroyGithubTabItem'
    // 'getRepositoryForWorkdir',
    // 'scheduleActiveContextUpdate'
    );
    this.workspace = workspace;
    this.project = project;
    this.commands = commands;
    this.deserializers = deserializers;
    this.notifications = notifications;
    this.tooltips = tooltips;
    this.config = config;
    this.styles = styles;
    this.grammars = grammars;
    this.keymaps = keymaps;
    this.configPath = path__namespace.join(configDirPath, `${lib_packageConfig.PACKAGE_NAME}.cson`);
    this.currentWindow = currentWindow;
    this.styleCalculator = new lib_models_styleCalculator(this.styles, this.config);
    this.confirm = confirm;
    this.startOpen = false;
    this.activated = false;
    this.rendered = false;
    this.getLoadSettings = getLoadSettings;
    this.configDirPath = configDirPath;
    const criteria = {
      projectPathCount: this.project.getPaths().length,
      // @ts-ignore
      initPathCount: (getLoadSettings().initialPaths ?? []).length
    };
    this.pipelineManager = lib_getRepoPipelineManager({
      confirm,
      notifications,
      workspace
    });
    this.guessedContext = lib_models_workdirContext.guess(criteria, this.pipelineManager);
    this.activeContext = this.guessedContext;
    this.lockedContext = null;
    this.contextPool = new lib_models_workdirContextPool({
      window,
      workspace,
      // TODO: Remove this?
      promptCallback: _query => {
        return Promise.reject(new Error('Not connected'));
        // TODO: We can't call into `RootController` like this; figure out what
        // we can do instead.
        // this.controller.openCredentialsDialog(query)
      },
      pipelineManager: this.pipelineManager
    });
    this.loginModel = loginModel ?? new lib_models_githubLoginModel();
    this.subscriptions.add(this.delegate.onDidSetSerialization(serialized => {
      this.serialized = serialized;
    }));
    // this.subscriptions.add(
    //   this.contextPool.onDidChangeWorkdirOrHead((context) => {
    //     this.refreshAtomGitRepository(context.getWorkingDirectory());
    //   }),
    //   this.contextPool.onDidUpdateRepository((context) => {
    //     // @ts-ignore
    //     this.switchboard.didUpdateRepository(context.getRepository());
    //   }),
    //   this.contextPool.onDidDestroyRepository((context) => {
    //     if (context === this.activeContext) {
    //       this.setActiveContext(
    //         WorkdirContext.absent({ pipelineManager: this.pipelineManager })
    //       );
    //     }
    //   })
    // );
    //
    // this.setupYardstick();
  }
  // setupYardstick() {
  //   const stagingSeries = [
  //     'stageLine',
  //     'stageHunk',
  //     'unstageLine',
  //     'unstageHunk'
  //   ];
  //
  //   this.subscriptions.add(
  //     // Staging and unstaging operations
  //     // @ts-ignore
  //     this.switchboard.onDidBeginStageOperation((payload) => {
  //       if (payload.stage && payload.line) {
  //         Yardstick.begin('stageLine');
  //       } else if (payload.stage && payload.hunk) {
  //         Yardstick.begin('stageHunk');
  //       } else if (payload.stage && payload.file) {
  //         Yardstick.begin('stageFile');
  //       } else if (payload.stage && payload.mode) {
  //         Yardstick.begin('stageMode');
  //       } else if (payload.stage && payload.symlink) {
  //         Yardstick.begin('stageSymlink');
  //       } else if (payload.unstage && payload.line) {
  //         Yardstick.begin('unstageLine');
  //       } else if (payload.unstage && payload.hunk) {
  //         Yardstick.begin('unstageHunk');
  //       } else if (payload.unstage && payload.file) {
  //         Yardstick.begin('unstageFile');
  //       } else if (payload.unstage && payload.mode) {
  //         Yardstick.begin('unstageMode');
  //       } else if (payload.unstage && payload.symlink) {
  //         Yardstick.begin('unstageSymlink');
  //       }
  //     }),
  //     // @ts-ignore
  //     this.switchboard.onDidUpdateRepository(() => {
  //       Yardstick.mark(stagingSeries, 'update-repository');
  //     }),
  //     // @ts-ignore
  //     this.switchboard.onDidFinishRender((context) => {
  //       if (context === 'RootController.showFilePatchForPath') {
  //         Yardstick.finish(stagingSeries);
  //       }
  //     }),
  //
  //     // Active context changes
  //     // @ts-ignore
  //     this.switchboard.onDidScheduleActiveContextUpdate(() => {
  //       Yardstick.begin('activeContextChange');
  //     }),
  //     // @ts-ignore
  //     this.switchboard.onDidBeginActiveContextUpdate(() => {
  //       Yardstick.mark('activeContextChange', 'queue-wait');
  //     }),
  //     // @ts-ignore
  //     this.switchboard.onDidFinishContextChangeRender(() => {
  //       Yardstick.mark('activeContextChange', 'render');
  //     }),
  //     // @ts-ignore
  //     this.switchboard.onDidFinishActiveContextUpdate(() => {
  //       Yardstick.finish('activeContextChange');
  //     })
  //   );
  // }
  async activate(state = {}) {
    this.delegate.willActivate(state);
    this.activated = true;
    // Render now rather than waiting for a service (e.g., the status bar) to
    // show up. Pulsar connects consumed services only after `activate`, so
    // this also guarantees that `App` is subscribed to the delegate before
    // `consumeStatusBar` emits.
    this.rerender();
  }
  // handleActivePaneItemChange = () => {
  //   if (this.lockedContext) return;
  //
  //   const itemPath = pathForPaneItem(
  //     this.workspace.getCenter().getActivePaneItem()
  //   );
  //   this.scheduleActiveContextUpdate({
  //     usePath: itemPath,
  //     lock: false
  //   });
  // };
  //
  // handleProjectPathsChange = () => this.scheduleActiveContextUpdate();
  // The mounted app's state, as the original exposed it (for specs).
  getActiveContext() {
    return this.delegate.app?.getActiveContext() ?? null;
  }
  getActiveRepository() {
    return this.getActiveContext()?.getRepository() ?? null;
  }
  getActiveWorkdir() {
    return this.getActiveContext()?.getWorkingDirectory() ?? null;
  }
  getActiveResolutionProgress() {
    return this.getActiveContext()?.getResolutionProgress() ?? null;
  }
  getContextPool() {
    return this.delegate.app?.getContextPool() ?? null;
  }
  getApp() {
    return this.delegate.app;
  }
  serialize() {
    return this.serialized ?? null;
  }
  render() {
    if (!this.activated) return;
    if (this.rendered) return;
    if (!this.element) {
      this.element = document.createElement('div');
      this.subscriptions.add(new atom$1.Disposable(() => {
        this.element?.remove();
        delete this.element;
      }));
    }
    web.render(() => {
      const _self$ = this;
      return solid.createComponent(lib_atomEnvironment.AtomServicesProvider, {
        environment: atom,
        get children() {
          return solid.createComponent(lib_app, {
            get getLoadSettings() {
              return _self$.getLoadSettings;
            },
            get configDirPath() {
              return _self$.configDirPath;
            },
            get loginModel() {
              return _self$.loginModel;
            },
            get delegate() {
              return _self$.delegate;
            }
          });
        }
      });
    }, this.element);
    this.rendered = true;
  }
  rerender(callback = lib_helpers.EMPTY_FUNCTION) {
    if (!this.rendered) {
      this.render();
    }
    callback();
    return;
  }
  async deactivate() {
    this.delegate.willDeactivate();
    this.delegate.destroy();
    // TODO: These methods always existed but were not called in any code path.
    // This seems like the right thing to do, but maybe it's redundant?
    // this.destroyGitTabItem();
    // this.destroyGithubTabItem();
    this.subscriptions.dispose();
    // this.contextPool.clear();
    lib_gitWorker.reset();
    // this.guessedContext?.destroy();
    // this.guessedContext = null;
    // await Yardstick.flush();
  }
  /** Service consumer method. */
  consumeStatusBar(statusBar) {
    this.delegate.willConsumeStatusBar(statusBar);
    this.statusBar = statusBar;
    this.rerender();
  }
  /**
   * Deserializer for both dock items (see `deserializers` in `package.json`).
   *
   * Runs at startup, before the package activates. Returns a real item; once
   * `RootController` mounts, its `PaneItemHost` adopts the item and renders
   * its view.
   *
   * Other pane items don't serialize, so they need no deserializers.
   */
  createDockItemStub({
    uri
  }) {
    // Only remember the first item of each type.
    if (lib_items_gitTabItem.matches(uri)) {
      const item = new lib_items_gitTabItem(uri);
      this.gitTabItem ?? (this.gitTabItem = item);
      return item;
    }
    if (lib_items_githubTabItem.matches(uri)) {
      const item = new lib_items_githubTabItem(uri);
      this.githubTabItem ?? (this.githubTabItem = item);
      return item;
    }
    throw new Error(`Invalid dock item URI: ${uri}`);
  }
  createPaneItem({
    uri,
    selectedTab
  }) {
    // These two may close themselves once they have no changes to show (see
    // `useAutoCloseWhenEmpty`), and treat a restored item differently from
    // one the user just opened.
    if (lib_items_changedFileItem.matches(uri)) {
      return Object.assign(new lib_items_changedFileItem(uri), {
        wasRestored: true
      });
    }
    if (lib_items_commitPreviewItem.matches(uri)) {
      return Object.assign(new lib_items_commitPreviewItem(uri), {
        wasRestored: true
      });
    }
    if (lib_items_commitDetailItem.matches(uri)) return new lib_items_commitDetailItem(uri);
    if (lib_items_issueishDetailItem.default.matches(uri)) return new lib_items_issueishDetailItem.default(uri, selectedTab);
    if (lib_items_reviewsItem.matches(uri)) return new lib_items_reviewsItem(uri);
    // Returning nothing makes Pulsar drop the item instead of failing the
    // whole workspace restore.
    return undefined;
  }
  destroyGitTabItem() {
    if (!this.gitTabItem) return;
    this.gitTabItem.destroy();
    this.gitTabItem = null;
  }
  destroyGithubTabItem() {
    if (!this.githubTabItem) return;
    this.githubTabItem.destroy();
    this.githubTabItem = null;
  }
}

exports.PackageDelegate = PackageDelegate;
exports.default = GithubPackage;
