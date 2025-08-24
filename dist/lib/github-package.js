'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../web-A_fTijwr.js');
var atom = require('atom');
var eventKit = require('../event-kit-C8-2dERA.js');
var path = require('path');
var lib_app = require('../app-BlyzX0sh.js');
var lib_asyncQueue = require('./async-queue.js');
var lib_getRepoPipelineManager = require('./get-repo-pipeline-manager.js');
var lib_atom_atomTextEditor = require('../helpers-DimZuspN.js');
var lib_items_stubItem = require('./items/stub-item.js');
var lib_models_githubLoginModel = require('./models/github-login-model.js');
var lib_models_styleCalculator = require('./models/style-calculator.js');
var lib_models_workdirCache = require('./models/workdir-cache.js');
var lib_models_workdirContext = require('./models/workdir-context.js');
var lib_models_workdirContextPool = require('./models/workdir-context-pool.js');
var lib_views_gitTimingsView = require('./views/git-timings-view.js');
var lib_workerManager = require('./worker-manager.js');
var solid = require('../solid-z-Hc6QoT.js');
require('../index-Bd1Ept0Z.js');
require('../_commonjsHelpers-Cfy8GtE8.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('./controllers/root-controller.js');
require('../index-Cpnpdtc7.js');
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
require('../git-shell-out-strategy-Chrx3bGS.js');
require('../index-CIp3_uWr.js');
require('electron');
require('child_process');
require('dugite');
require('os');
require('what-the-status');
require('./git-prompt-server.js');
require('net');
require('./git-temp-dir.js');
require('./models/author.js');
require('./models/patch/file.js');
require('./models/branch-set.js');
require('./models/branch.js');
require('./models/commit.js');
require('./models/patch/builder.js');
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
require('./items/commit-detail-item.js');
require('./containers/commit-detail-container.js');
require('./views/observe-model.js');
require('./models/model-observer.js');
require('./views/loading-view.js');
require('./controllers/commit-detail-controller.js');
require('./views/commit-detail-view.js');
require('../index-CtnYcQC_.js');
require('../moment-CqgAsJ81.js');
require('./items/commit-preview-item.js');
require('./containers/commit-preview-container.js');
require('./controllers/commit-preview-controller.js');
require('./items/git-tab-item.js');
require('./containers/git-tab-container.js');
require('./controllers/git-tab-controller.js');
require('./views/git-tab-view.js');
require('../index-Br9Te2i6.js');
require('./views/staging-view.js');
require('./models/composite-list-selection.js');
require('./models/list-selection.js');
require('./models/conflicts/resolution-progress.js');
require('./views/file-patch-list-item-view.js');
require('./views/merge-conflict-list-item-view.js');
require('./views/git-identity-view.js');
require('./controllers/git-tab-header-controller.js');
require('./views/git-tab-header-view.js');
require('./atom/octicon.js');
require('./controllers/commit-controller.js');
require('./hooks/use-is-active-pane-item.js');
require('./views/commit-view.js');
require('./controllers/recent-commits-controller.js');
require('./views/recent-commits-view.js');
require('./views/time-ago.js');
require('./models/user-store.js');
require('./shared/keytar-strategy.js');
require('./items/github-tab-item.js');
require('./containers/github-tab-container.js');
require('../relay-network-layer-manager-C6l7tjqR.js');
require('./views/create-dialog.js');
require('./containers/create-dialog-container.js');
require('./mutations/create-repository.js');
require('./views/open-commit-dialog.js');
require('./views/dialog-view.js');
require('./atom/panel.js');
require('./views/tabbable.js');
require('../tab-group-CL6j4xG9.js');
require('./views/open-issueish-dialog.js');
require('./items/issueish-detail-item.js');
require('./controllers/dialogs-controller.js');
require('./views/credential-dialog.js');
require('./controllers/repository-conflict-controller.js');
require('./controllers/editor-conflict-controller.js');
require('../compare-sets-DSk7FK18.js');
require('./controllers/conflict-controller.js');
require('./controllers/status-bar-tile-controller.js');
require('./views/branch-view.js');
require('./views/changed-files-count-view.js');
require('./views/push-pull-view.js');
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
require('./models/discard-history-stores.js');
require('./models/workspace-change-observer.js');
require('./models/event-logger.js');
require('./models/repository-states/too-large.js');
require('./yardstick.js');
require('events');
require('./atom/button.js');
require('./views/file-patch-meta-view.js');
require('./atom/keystroke.js');
require('crypto');
require('./models/file-system-change-observer.js');
require('querystring');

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
    lib_atom_atomTextEditor.autobind(this, 'consumeStatusBar', 'createGitTimingsView', 'createIssueishPaneItemStub', 'createDockItemStub', 'createFilePatchControllerStub', 'destroyGitTabItem', 'destroyGithubTabItem'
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
        get notificationManager() {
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
  rerender(callback = lib_atom_atomTextEditor.EMPTY_FUNCTION) {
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
    lib_workerManager.default.reset(false);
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
    }, lib_views_gitTimingsView.default.buildURI());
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
