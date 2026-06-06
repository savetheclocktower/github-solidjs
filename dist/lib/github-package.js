'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../web.js');
var atom = require('atom');
var eventKit = require('../event-kit.js');
var path = require('path');
var lib_app = require('../app.js');
var lib_asyncQueue = require('./async-queue.js');
var lib_getRepoPipelineManager = require('./get-repo-pipeline-manager.js');
var lib_gitPromptServer = require('../worker-manager.js');
var lib_items_stubItem = require('./items/stub-item.js');
var lib_models_githubLoginModel = require('./models/github-login-model.js');
var lib_models_styleCalculator = require('./models/style-calculator.js');
var lib_models_workdirCache = require('./models/workdir-cache.js');
var lib_models_workdirContext = require('./models/workdir-context.js');
var lib_models_workdirContextPool = require('./models/workdir-context-pool.js');
var solid = require('../solid.js');
require('../index5.js');
require('../index.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('./controllers/root-controller.js');
require('../index2.js');
require('./atom/commands.js');
require('./atom/pane-item.js');
require('./atom/uri-pattern.js');
require('url');
require('./atom/status-bar.js');
require('./models/conflicts/conflict.js');
require('./models/conflicts/banner.js');
require('./models/conflicts/marker-tools.js');
require('./models/conflicts/parser/index.js');
require('./models/conflicts/parser/noop-visitor.js');
require('./models/conflicts/position.js');
require('./models/conflicts/parser/adapter.js');
require('./models/conflicts/separator.js');
require('./models/conflicts/side.js');
require('./models/conflicts/source.js');
require('./models/endpoint.js');
require('./containers/comment-decorations-container.js');
require('./items/commit-detail-item.js');
require('./containers/commit-detail-container.js');
require('./models/model-observer.js');
require('./controllers/commit-detail-controller.js');
require('./views/commit-detail-view.js');
require('../moment.js');
require('../index6.js');
require('../console.js');
require('./views/loading-view.js');
require('./items/commit-preview-item.js');
require('./containers/commit-preview-container.js');
require('./models/patch/patch-buffer.js');
require('./controllers/commit-preview-controller.js');
require('./items/git-tab-item.js');
require('./containers/git-tab-container.js');
require('./models/branch.js');
require('./controllers/git-tab-controller.js');
require('./models/user-store.js');
require('./shared/keytar-strategy.js');
require('child_process');
require('./models/author.js');
require('./views/git-tab-view.js');
require('../index4.js');
require('./controllers/commit-controller.js');
require('./hooks/use-is-active-pane-item.js');
require('./views/commit-view.js');
require('../index7.js');
require('./views/observe-model.js');
require('./controllers/git-tab-header-controller.js');
require('./views/git-tab-header-view.js');
require('./atom/octicon.js');
require('./controllers/recent-commits-controller.js');
require('./views/recent-commits-view.js');
require('./views/time-ago.js');
require('./views/git-identity-view.js');
require('./views/staging-view.js');
require('../index3.js');
require('electron');
require('./models/composite-list-selection.js');
require('./models/list-selection.js');
require('./models/conflicts/resolution-progress.js');
require('./views/file-patch-list-item-view.js');
require('./views/merge-conflict-list-item-view.js');
require('./items/github-tab-item.js');
require('./containers/github-tab-container.js');
require('./models/operation-state-observer.js');
require('./models/refresher.js');
require('./models/remote.js');
require('./controllers/github-tab-controller.js');
require('./hooks/use-github-client.js');
require('../graphql.web.js');
require('./views/query-error-view.js');
require('./views/error-view.js');
require('./views/github-login-view.js');
require('./views/github-tab-view.js');
require('./containers/github-tab-header-container.js');
require('./controllers/github-tab-header-controller.js');
require('./views/github-tab-header-view.js');
require('./graphql/index.js');
require('./queries/keys.js');
require('./containers/remote-container.js');
require('./controllers/remote-controller.js');
require('./controllers/issueish-searches-controller.js');
require('./models/search.js');
require('./containers/current-pull-request-container.js');
require('./controllers/issueish-list-controller.js');
require('./models/issueish.js');
require('./models/build-status.js');
require('../check-suites-accumulator.js');
require('./items/issueish-tooltip-item.js');
require('./containers/issueish-tooltip-container.js');
require('./items/user-mention-tooltip-item.js');
require('./containers/user-mention-tooltip-container.js');
require('./models/repository.js');
require('./action-pipeline.js');
require('./models/repository-states/loading.js');
require('./models/repository-states/loading-guess.js');
require('./models/repository-states/absent.js');
require('./models/repository-states/absent-guess.js');
require('./models/repository-states/cloning.js');
require('./models/repository-states/destroyed.js');
require('./models/repository-states/empty.js');
require('./models/repository-states/initializing.js');
require('./models/repository-states/present.js');
require('./models/discard-history.js');
require('os');
require('./models/discard-history-stores.js');
require('./models/operation-states.js');
require('./models/workspace-change-observer.js');
require('./models/event-logger.js');
require('./models/repository-states/cache/keys.js');
require('./models/repository-states/too-large.js');
require('./mutations/add-pr-review.js');
require('./controllers/emoji-reactions-controller.js');
require('./mutations/add-reaction.js');
require('./mutations/remove-reaction.js');
require('./views/emoji-reactions-view.js');
require('./controllers/reaction-picker-controller.js');
require('./views/reaction-picker-view.js');
require('./mutations/add-pr-review-comment.js');
require('./mutations/resolve-review-thread.js');
require('./mutations/submit-pr-review.js');
require('./mutations/unresolve-review-thread.js');
require('./controllers/pr-checkout-controller.js');
require('./models/enableable-operation.js');
require('./views/actionable-review-view.js');
require('./views/checkout-button.js');
require('./hooks/use-github-login.js');
require('./containers/aggregated-reviews-container.js');
require('./accumulators/review-summaries-accumulator.js');
require('./accumulators/accumulator.js');
require('./utils/timer.js');
require('./accumulators/review-threads-accumulator.js');
require('./accumulators/review-comments-accumulator.js');
require('./containers/comment-positioning-container.js');
require('crypto');
require('whats-my-line');
require('./models/patch/file.js');
require('./containers/pr-patch-container.js');
require('what-the-diff');
require('./models/patch/filter.js');
require('./views/issue-detail-view.js');
require('./controllers/issue-timeline-controller.js');
require('./views/timeline-items/cross-referenced-events-view.js');
require('./views/timeline-items/crossed-referenced-event-view.js');
require('./views/timeline-items/issue-comment-view.js');
require('./periodic-refresher.js');
require('./views/issueish-badge.js');
require('./views/pr-commits-view.js');
require('./views/pr-commit-view.js');
require('./views/pr-status-context-view.js');
require('./views/status-donut-chart.js');
require('./views/donut-chart.js');
require('./views/reviews-footer-view.js');
require('./views/issueish-list-view.js');
require('./views/accordion.js');
require('./views/query-error-tile.js');
require('./views/create-pull-request-tile.js');
require('./containers/issueish-search-container.js');
require('./views/github-blank-nolocal.js');
require('./views/github-blank-uninitialized.js');
require('./views/create-dialog.js');
require('./containers/create-dialog-container.js');
require('./controllers/create-dialog-controller.js');
require('./hooks/use-config.js');
require('./views/create-dialog-view.js');
require('../tab-group.js');
require('./views/dialog-view.js');
require('./atom/panel.js');
require('./views/tabbable.js');
require('./views/directory-select.js');
require('./views/remote-configuration-view.js');
require('./views/repository-home-selection-view.js');
require('./views/open-commit-dialog.js');
require('./views/open-issueish-dialog.js');
require('./controllers/dialogs-controller.js');
require('./views/credential-dialog.js');
require('./controllers/repository-conflict-controller.js');
require('./controllers/editor-conflict-controller.js');
require('../compare-sets.js');
require('./controllers/conflict-controller.js');
require('./controllers/status-bar-tile-controller.js');
require('./views/branch-view.js');
require('./views/changed-files-count-view.js');
require('./views/push-pull-view.js');
require('./yardstick.js');
require('querystring');
require('events');
require('dugite');
require('what-the-status');
require('net');
require('./models/patch/patch.js');
require('./models/patch/hunk.js');
require('./models/patch/region.js');
require('./models/patch/multi-file-patch.js');
require('./atom/button.js');
require('./views/file-patch-meta-view.js');
require('./atom/keystroke.js');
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
    renderFn = undefined,
    loginModel = undefined
  }) {
    this.delegate = new PackageDelegate();
    this.activeContextQueue = new lib_asyncQueue();
    this.workdirCache = new lib_models_workdirCache();
    this.switchboard = new lib_app.Switchboard();
    this.subscriptions = new atom.CompositeDisposable();
    /** Whether to start with the Git and GitHub pane items already open. */
    this.startOpen = false;
    this.activated = false;
    this.rendered = false;
    this.renderDisposable = null;
    /** The serialization state of the package. */
    this.serialized = null;
    lib_gitPromptServer.autobind(this, 'consumeStatusBar', 'createGitTimingsView', 'createIssueishPaneItemStub', 'createDockItemStub', 'createFilePatchControllerStub', 'destroyGitTabItem', 'destroyGithubTabItem'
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
    this.configPath = path__namespace.join(configDirPath, 'github.cson');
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
      promptCallback: _query => {
        // TODO: We can't call into `RootController` like this; figure out what
        // we can do instead.
        // this.controller.openCredentialsDialog(query)
      },
      pipelineManager: this.pipelineManager
    });
    this.renderDisposable = null;
    this.loginModel = loginModel ?? new lib_models_githubLoginModel();
    this.renderFn = renderFn ?? ((component, node, callback) => {
      this.renderDisposable?.dispose();
      console.log('[github-solidjs] Rendering root content!', performance.now());
      let disposeRender = web.render(() => component, node);
      this.renderDisposable = new atom.Disposable(() => disposeRender());
      callback?.();
    });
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
    //   }),
    //   ContextMenuInterceptor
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
  serialize() {
    return this.serialized ?? null;
  }
  render() {
    if (!this.activated) return;
    if (this.rendered) return;
    if (!this.element) {
      this.element = document.createElement('div');
      this.subscriptions.add(new atom.Disposable(() => {
        this.element?.remove();
        delete this.element;
      }));
    }
    web.render(() => {
      const _self$ = this;
      return solid.createComponent(lib_app.App, {
        get getLoadSettings() {
          return _self$.getLoadSettings;
        },
        get configDirPath() {
          return _self$.configDirPath;
        },
        get styles() {
          return _self$.styles;
        },
        get workspace() {
          return _self$.workspace;
        },
        get deserializers() {
          return _self$.deserializers;
        },
        get commands() {
          return _self$.commands;
        },
        get notifications() {
          return _self$.notifications;
        },
        get tooltips() {
          return _self$.tooltips;
        },
        get grammars() {
          return _self$.grammars;
        },
        get keymaps() {
          return _self$.keymaps;
        },
        get config() {
          return _self$.config;
        },
        get project() {
          return _self$.project;
        },
        get confirm() {
          return _self$.confirm;
        },
        get currentWindow() {
          return _self$.currentWindow;
        },
        get loginModel() {
          return _self$.loginModel;
        },
        get delegate() {
          return _self$.delegate;
        }
      });
    }, this.element);
    this.rendered = true;
  }
  rerender(callback = lib_gitPromptServer.EMPTY_FUNCTION) {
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
    lib_gitPromptServer.WorkerManager.reset(false);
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
  /** Deserializer. */
  createGitTimingsView() {
    return lib_items_stubItem.create('git-timings-view', {
      title: 'GitHub Package Timings View'
    }, lib_gitPromptServer.GitTimingsView.buildURI());
  }
  /** Deserializer. */
  createIssueishPaneItemStub({
    uri,
    selectedTab
  }) {
    return lib_items_stubItem.create('issueish-detail-item', {
      title: 'Issueish',
      initSelectedTab: selectedTab
    }, uri);
  }
  /** Deserializer. */
  createDockItemStub({
    uri
  }) {
    let item;
    switch (uri) {
      // Always return an empty stub, but only set it as the active item for a
      // tab type if it doesn't already exist.
      case 'atomx-github-solidjs://dock-item/git':
        console.error('CREATING STUB??? (git)');
        item = this.createGitStub(uri);
        this.gitTabStubItem ?? (this.gitTabStubItem = item);
        break;
      case 'atomx-github-solidjs://dock-item/github':
        console.error('CREATING STUB??? (github)');
        item = this.createGitHubStub(uri);
        this.githubTabStubItem ?? (this.githubTabStubItem = item);
        break;
      default:
        throw new Error(`Invalid DockItem stub URI: ${uri}`);
    }
    // if (this.controller) this.rerender();
    return item;
  }
  /** Deserializer. */
  createGitStub(uri) {
    return lib_items_stubItem.create('git', {
      title: 'Git'
    }, uri);
  }
  /** Deserializer. */
  createGitHubStub(uri) {
    return lib_items_stubItem.create('github', {
      title: 'GitHub'
    }, uri);
  }
  /** Deserializer. */
  createFilePatchControllerStub({
    uri
  }) {
    let item = lib_items_stubItem.create('git-file-patch-controller', {
      title: 'Diff'
    }, uri);
    // if (this.controller) this.rerender();
    return item;
  }
  /** Deserializer. */
  createCommitPreviewStub({
    uri
  }) {
    let item = lib_items_stubItem.create('git-commit-preview', {
      title: 'Commit preview'
    }, uri);
    // if (this.controller) this.rerender();
    return item;
  }
  /** Deserializer. */
  createCommitDetailStub({
    uri
  }) {
    const item = lib_items_stubItem.create('git-commit-detail', {
      title: 'Commit'
    }, uri);
    // if (this.controller) this.rerender();
    return item;
  }
  /** Deserializer. */
  createReviewsStub({
    uri
  }) {
    const item = lib_items_stubItem.create('github-review', {
      title: 'Reviews'
    }, uri);
    // if (this.controller) this.rerender();
    return item;
  }
  destroyGitTabItem() {
    if (!this.gitTabStubItem) return;
    this.gitTabStubItem.destroy();
    this.gitTabStubItem = null;
    // if (this.controller) this.rerender();
  }
  destroyGithubTabItem() {
    if (!this.githubTabStubItem) return;
    this.githubTabStubItem.destroy();
    this.githubTabStubItem = null;
    // if (this.controller) this.rerender();
  }
}

exports.PackageDelegate = PackageDelegate;
exports.default = GithubPackage;
