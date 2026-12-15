'use strict';

var index = require('../index3.js');
var eventKit = require('../event-kit.js');
var index$1 = require('../index.js');
var path = require('path');
var solid = require('../solid.js');
var lib_asyncQueue = require('./async-queue.js');
var lib_atomEnvironment = require('./atom-environment.js');
var lib_controllers_rootController = require('./controllers/root-controller.js');
var lib_getRepoPipelineManager = require('./get-repo-pipeline-manager.js');
var lib_helpers = require('../helpers.js');
var lib_models_githubLoginModel = require('./models/github-login-model.js');
var lib_models_repository = require('./models/repository.js');
var lib_models_styleCalculator = require('./models/style-calculator.js');
var lib_models_trustedRepositoryStore = require('./models/trusted-repository-store.js');
var lib_models_workdirCache = require('./models/workdir-cache.js');
var lib_models_workdirContext = require('./models/workdir-context.js');
var lib_models_workdirContextPool = require('./models/workdir-context-pool.js');
var lib_packageConfig = require('./package-config.js');
var lib_switchboard = require('./switchboard.js');
var lib_utils_console = require('../console.js');
var lib_yardstick = require('./yardstick.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../web.js');
require('../index4.js');
require('./atom/commands.js');
require('./atom/pane-item-host.js');
require('./atom/status-bar.js');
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
require('os');
require('../composite-git-strategy.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('./git-prompt-server.js');
require('net');
require('./git-temp-dir.js');
require('./git-worker.js');
require('./models/author.js');
require('./models/command-config.js');
require('crypto');
require('./models/patch/file.js');
require('./models/branch-set.js');
require('./models/branch.js');
require('./models/commit.js');
require('./models/patch/builder.js');
require('./models/patch/file-patch.js');
require('atom');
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
require('./items/reviews-item.js');
require('./atom/base-pane-item.js');
require('./atom/uri-pattern.js');
require('url');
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
require('events');
require('./items/changed-file-item.js');
require('./items/file-patch-pane-item.js');
require('../package-json.js');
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
require('./items/commit-detail-item.js');
require('./items/commit-detail-item-view.js');
require('./containers/commit-detail-container.js');
require('./controllers/commit-detail-controller.js');
require('./views/commit-detail-view.js');
require('./emoji.js');
require('./items/commit-preview-item.js');
require('./items/commit-preview-item-view.js');
require('./containers/commit-preview-container.js');
require('./controllers/commit-preview-controller.js');
require('./items/git-tab-item.js');
require('./focusable-group.js');
require('./views/commit-view.js');
require('./atom/ui/select.js');
require('./views/co-author-form.js');
require('./views/recent-commits-view.js');
require('./views/time-ago.js');
require('./views/staging-view.js');
require('./models/composite-list-selection.js');
require('./models/list-selection.js');
require('./models/conflicts/resolution-progress.js');
require('./items/git-tab-item-context.js');
require('./views/file-patch-list-item-view.js');
require('./views/merge-conflict-list-item-view.js');
require('./items/git-tab-item-view.js');
require('./containers/git-tab-container.js');
require('./controllers/git-tab-controller.js');
require('./hooks/use-mentionable-users.js');
require('./views/git-tab-view.js');
require('./controllers/commit-controller.js');
require('./hooks/use-is-active-pane-item.js');
require('./controllers/git-tab-header-controller.js');
require('./views/git-tab-header-view.js');
require('./controllers/recent-commits-controller.js');
require('./views/git-identity-view.js');
require('./items/git-timings-item.js');
require('./items/github-tab-item.js');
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
require('./items/issueish-detail-item.js');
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

const DEBUG = false;
const CONSOLE = new lib_utils_console.Console('[App]', {
  enabled: DEBUG
});
const queryClient = new index.U({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 20,
      retry(failureCount, error) {
        // Don't retry on 404s or auth errors
        if (error?.status === 404 || error?.status === 401) {
          return false;
        }
        return failureCount < 3;
      }
    }
  }
});
const DEFAULT_STATE = {
  newProject: true,
  activeRepositoryPath: null,
  contextLocked: false
};
function App(props) {
  const {
    confirm,
    config,
    notifications,
    project,
    styles,
    workspace
  } = lib_atomEnvironment.useAtom();
  // A one-time guess at startup; later path changes go through the context
  // queue. (Below `useAtom()`, since it reads `project`.)
  const criteria = solid.untrack(() => ({
    projectPathCount: project.getPaths().length,
    initPathCount: (props.getLoadSettings().initialProjectRoots ?? []).length
  }));
  const pipelineManager = lib_getRepoPipelineManager({
    confirm,
    notifications,
    workspace
  });
  const configDirPath = () => props.configDirPath;
  const configPath = () => path__namespace.join(configDirPath(), `${lib_packageConfig.PACKAGE_NAME}.cson`);
  const activeContextQueue = new lib_asyncQueue();
  // Where the user's trust in repositories is recorded. It lives in its own
  // file under the config directory; see `TrustedRepositoryStore`.
  const trustStore = new lib_models_trustedRepositoryStore(solid.untrack(configDirPath));
  let guessedContext = lib_models_workdirContext.guess(criteria, pipelineManager);
  const [lockedContext, setLockedContext] = solid.createSignal(null);
  const [activeContext, _setActiveContext] = solid.createSignal(guessedContext);
  solid.createEffect(() => {
    CONSOLE.warn('Active context is now', activeContext(), 'at', performance.now());
  });
  const [statusBar, setStatusBar] = solid.createSignal(undefined);
  const [state, setState] = solid.createSignal({});
  const [startOpen, setStartOpen] = solid.createSignal(false);
  const [startRevealed, setStartRevealed] = solid.createSignal(false);
  // Set once activation has decided the two above.
  const [startupDecided, setStartupDecided] = solid.createSignal(false);
  /**
   * Modify the active context and re-render. Should only be done as part of
   * the context update queue; use {@link scheduleActiveContextUpdate} to do
   * this.
   *
   * @param next The context to make active next, as derived from
   *   the current workspace.
   * @param lock When `true`, will also set this context as the “locked” one
   *   and engage the context lock if it isn’t already engaged. When `false`,
   *   will clear any existing context lock. When `null` or `undefined`, will
   *   leave the lock in its existing state.
   */
  const setActiveContext = (next, lock) => {
    const current = solid.untrack(activeContext);
    if (next !== current) {
      if (current && current === guessedContext) {
        guessedContext.destroy();
        guessedContext = null;
      }
      _setActiveContext(next);
    }
    // `true` locks to `next`, `false` unlocks, `null`/`undefined` leave it
    // alone.
    if (lock === true) setLockedContext(next);else if (lock === false) setLockedContext(null);
    switchboard.didFinishContextChangeRender();
    switchboard.didFinishActiveContextUpdate();
  };
  const onActivate = async savedState => {
    setState({
      ...DEFAULT_STATE,
      ...savedState
    });
    const firstRun = !(await lib_helpers.fileExists(configPath()));
    let isNewProject = state().firstRun ?? state().newProject;
    setStartOpen(!!(firstRun || isNewProject));
    // Only a first run reveals the dock (unless the welcome page will show).
    setStartRevealed(firstRun && !config.get('welcome.showOnStartup'));
    setStartupDecided(true);
    if (firstRun) {
      await index$1.libExports.writeFile(configPath(), '# Store non-visible GitHub package state.\n', {
        encoding: 'utf8'
      });
    }
    subs.add(workspace.getCenter().onDidChangeActivePaneItem(handleActivePaneItemChange), project.onDidChangePaths(handleProjectPathsChange), styleCalculator.startWatching('github-package-styles', ['editor.fontSize', 'editor.fontFamily', 'editor.lineHeight', 'editor.tabLength'], config => `
        .github-HunkView-line {
          font-family: ${config.get('editor.fontFamily')};
          line-height: ${config.get('editor.lineHeight')};
          tab-size: ${config.get('editor.tabLength')}
        }
        `), atom.contextMenu.add({
      '.github-UnstagedChanges .github-FilePatchListView': [{
        label: 'Stage',
        command: 'core:confirm',
        shouldDisplay: hasSelectedFiles
      }, {
        type: 'separator',
        shouldDisplay: hasSelectedFiles
      }, {
        label: 'Discard Changes',
        command: lib_packageConfig.commandName('discard-changes-in-selected-files'),
        shouldDisplay: hasSelectedFiles
      }],
      '.github-StagedChanges .github-FilePatchListView': [{
        label: 'Unstage',
        command: 'core:confirm',
        shouldDisplay: hasSelectedFiles
      }],
      '.github-MergeConflictPaths .github-FilePatchListView': [{
        label: 'Stage',
        command: 'core:confirm',
        shouldDisplay: hasSelectedFiles
      }, {
        type: 'separator',
        shouldDisplay: hasSelectedFiles
      }, {
        label: 'Resolve File As Ours',
        command: lib_packageConfig.commandName('resolve-file-as-ours'),
        shouldDisplay: hasSelectedFiles
      }, {
        label: 'Resolve File As Theirs',
        command: lib_packageConfig.commandName('resolve-file-as-theirs'),
        shouldDisplay: hasSelectedFiles
      }]
    }));
    scheduleActiveContextUpdate({
      usePath: state().activeRepositoryPath,
      lock: state().contextLocked
    });
  };
  const onDeactivate = async () => {
    subs.dispose();
    contextPool.clear();
    guessedContext?.destroy();
    guessedContext && (guessedContext = null);
    await lib_yardstick.flush();
  };
  const onConsumeStatusBar = newStatusBar => setStatusBar(newStatusBar);
  const subs = new eventKit.eventKitExports.CompositeDisposable();
  solid.onCleanup(() => subs.dispose());
  solid.createEffect(() => {
    if (!props.delegate) return;
    subs.add(
    // @ts-ignore Investigate.
    props.delegate.onWillActivate(onActivate), props.delegate.onWillConsumeStatusBar(onConsumeStatusBar), props.delegate.onWillDeactivate(onDeactivate));
  });
  const workdirCache = new lib_models_workdirCache();
  const contextPool = new lib_models_workdirContextPool({
    window,
    workspace,
    promptCallback: query => {
      return openCredentialsDialog?.(query) ?? Promise.reject(new Error('Credentials dialog not available'));
    },
    // promptCallback(query: string) {
    //   let dialog = openCredentialsDialog();
    //   if (!dialog) return;
    //   return dialog.open(query);
    // TODO: We can't call into `RootController` like this; figure out what
    // we can do instead.
    // controller.openCredentialsDialog(query)
    // },
    pipelineManager,
    trustStore
  });
  const switchboard = new lib_switchboard();
  const styleCalculator = new lib_models_styleCalculator(styles, config);
  const loginModel = () => props.loginModel ?? new lib_models_githubLoginModel();
  const setupYardstick = () => {
    const stagingSeries = ['stageLine', 'stageHunk', 'unstageLine', 'unstageHunk'];
    subs.add(
    // Staging and unstaging operations
    // @ts-ignore TODO: Revisit
    switchboard.onDidBeginStageOperation(payload => {
      if (payload.stage && payload.line) {
        lib_yardstick.begin('stageLine');
      } else if (payload.stage && payload.hunk) {
        lib_yardstick.begin('stageHunk');
      } else if (payload.stage && payload.file) {
        lib_yardstick.begin('stageFile');
      } else if (payload.stage && payload.mode) {
        lib_yardstick.begin('stageMode');
      } else if (payload.stage && payload.symlink) {
        lib_yardstick.begin('stageSymlink');
      } else if (payload.unstage && payload.line) {
        lib_yardstick.begin('unstageLine');
      } else if (payload.unstage && payload.hunk) {
        lib_yardstick.begin('unstageHunk');
      } else if (payload.unstage && payload.file) {
        lib_yardstick.begin('unstageFile');
      } else if (payload.unstage && payload.mode) {
        lib_yardstick.begin('unstageMode');
      } else if (payload.unstage && payload.symlink) {
        lib_yardstick.begin('unstageSymlink');
      }
    }),
    // @ts-ignore TODO: Revisit
    switchboard.onDidUpdateRepository(() => {
      lib_yardstick.mark(stagingSeries, 'update-repository');
    }),
    // @ts-ignore TODO: Revisit
    switchboard.onDidFinishRender(context => {
      if (context === 'RootController.showFilePatchForPath') {
        lib_yardstick.finish(stagingSeries);
      }
    }),
    // Active context changes
    // @ts-ignore TODO: Revisit
    switchboard.onDidScheduleActiveContextUpdate(() => {
      lib_yardstick.begin('activeContextChange');
    }),
    // @ts-ignore TODO: Revisit
    switchboard.onDidBeginActiveContextUpdate(() => {
      lib_yardstick.mark('activeContextChange', 'queue-wait');
    }),
    // @ts-ignore TODO: Revisit
    switchboard.onDidFinishContextChangeRender(() => {
      lib_yardstick.mark('activeContextChange', 'render');
    }),
    // @ts-ignore TODO: Revisit
    switchboard.onDidFinishActiveContextUpdate(() => {
      lib_yardstick.finish('activeContextChange');
    }));
  };
  const [serializedWorkdir, setSerializedWorkdir] = solid.createSignal();
  solid.createEffect(solid.on(activeContext, current => {
    if (!current) {
      setSerializedWorkdir(undefined);
      return;
    }
    setSerializedWorkdir(current.getWorkingDirectory() ?? undefined);
  }));
  // Whenever any state changes that affects our serialization, push a new
  // serialization to the delegate.
  //
  // TODO: Pushing serialization (rather than waiting for the package to ask)
  // is probably too paranoid, but it'll do for now.
  solid.createEffect(() => {
    let serialization = {
      activeRepositoryPath: serializedWorkdir(),
      contextLocked: !!lockedContext(),
      newProject: false
    };
    props.delegate.didSetSerialization(serialization);
  });
  subs.add(contextPool.onDidChangeWorkdirOrHead(context => {
    let workdir = context.getWorkingDirectory();
    if (workdir) refreshAtomGitRepository(workdir);
  }), contextPool.onDidUpdateRepository(context => {
    // @ts-ignore Dynamic API.
    switchboard.didUpdateRepository(context.getRepository());
  }), contextPool.onDidDestroyRepository(context => {
    if (context !== solid.untrack(activeContext)) return;
    setActiveContext(lib_models_workdirContext.absent({
      pipelineManager
    }));
  }));
  setupYardstick();
  const refreshAtomGitRepository = async workdir => {
    let directory = project.getDirectoryForProjectPath(workdir);
    if (!directory) return;
    const atomGitRepo = await project.repositoryForDirectory(directory);
    if (!atomGitRepo) return;
    await atomGitRepo.refreshStatus();
  };
  const hasSelectedFiles = event => {
    let {
      target
    } = event;
    if (!target || !(target instanceof HTMLElement)) return false;
    return !!target.closest('.github-FilePatchListView')?.querySelector('.is-selected');
  };
  // Internal utility function to normalize paths not contained within a git
  // working tree.
  const workdirForNonGitPath = async sourcePath => {
    const containingRoot = project.getDirectories().find(root => root.contains(sourcePath));
    if (containingRoot) {
      return containingRoot.getPath();
      /* istanbul ignore else */
    } else if (!(await index$1.libExports.stat(sourcePath)).isDirectory()) {
      return path__namespace.dirname(sourcePath);
    } else {
      return sourcePath;
    }
  };
  // Internal utility function to identify the working directory to use for
  // an arbitrary (file or directory) path.
  const workdirForPath = async sourcePath => {
    return (await Promise.all([workdirCache.find(sourcePath), workdirForNonGitPath(sourcePath)])).find(Boolean) ?? null;
  };
  /**
   * Derive the git working directory context that should be used for the
   * package's git operations based on the current state of the Atom workspace.
   *
   * In priority, this prefers:
   *
   * - When activating: the working directory that was active when the package
   *   was last serialized, if it's still a viable option. (`usePath`)
   * - The working directory chosen by the user from the context tile on the
   *   Git or GitHub tabs. (`usePath`)
   * - The working directory containing the path of the active pane item.
   * - A git working directory corresponding to the "first" project, if any
   *   projects are open.
   * - The current context, unchanged, which may be a `NullWorkdirContext`.
   *
   * First updates the pool of resident contexts to match all git working
   * directories that correspond to open projects and pane items.
   */
  const getNextContext = async (usePath = null) => {
    // Identify paths that *could* contribute a git working directory to the
    // pool. This is drawn from the roots of open projects, the currently
    // locked context if one is present, and the path of the open workspace
    // item.
    const candidatePaths = new Set(project.getPaths());
    if (lockedContext()) {
      const lockedRepo = lockedContext().getRepository();
      if (lockedRepo) {
        let workdirPath = lockedRepo.getWorkingDirectoryPath();
        if (workdirPath) {
          candidatePaths.add(workdirPath);
        }
      }
    }
    const activeItemPath = pathForPaneItem(workspace.getCenter().getActivePaneItem());
    if (activeItemPath) {
      candidatePaths.add(activeItemPath);
    }
    let activeItemWorkdir = null;
    let firstProjectWorkdir = null;
    // Convert the candidate paths into the set of viable git working
    // directories, by means of a cached `git rev-parse` call. Candidate paths
    // that are not contained within a git working directory will be preserved
    // as-is within the pool, to allow users to initialize them.
    let candidatePathList = Array.from(candidatePaths);
    // Convert all these paths to their workdir equivalents. (Might be the same
    // directory; might be an ancestor directory; might be no directory at
    // all.)
    const workdirPromises = candidatePathList.map(candidatePath => {
      return workdirForPath(candidatePath);
    });
    let prelminaryWorkdirs = await Promise.all(workdirPromises);
    // Filter out all the `null` values from the list.
    let workdirs = new Set(prelminaryWorkdirs.filter((workdir, index) => {
      let candidatePath = candidatePathList[index];
      // Note the workdirs associated with the active pane item and the first
      // open project so we can prefer them later.
      if (candidatePath === activeItemPath) {
        activeItemWorkdir = workdir;
      } else if (candidatePath === project.getPaths()[0]) {
        firstProjectWorkdir = workdir;
      }
      return typeof workdir === 'string';
    }));
    // Update our pool with the identified workdirs.
    contextPool.set(workdirs);
    // 1 - Explicitly requested workdir. This is either selected by the user from a context tile or
    //     deserialized from package state. Choose this context only if it still exists in the pool.
    if (usePath) {
      // Normalize `usePath` similarly to how we normalize `activeItemPath`.
      let useWorkdir = usePath;
      if (usePath === activeItemPath && typeof activeItemWorkdir === 'string') {
        useWorkdir = activeItemWorkdir;
      } else if (usePath === project.getPaths()[0] && typeof firstProjectWorkdir === 'string') {
        useWorkdir = firstProjectWorkdir;
      } else {
        useWorkdir = await workdirForPath(usePath);
      }
      const stateContext = contextPool.getContext(useWorkdir);
      if (stateContext.isPresent()) {
        return stateContext;
      }
    }
    // 2 - Use the currently locked context, if one is present.
    if (lockedContext()) {
      return lockedContext();
    }
    // 3 - Follow the active workspace pane item.
    if (activeItemWorkdir) {
      return contextPool.getContext(activeItemWorkdir);
    }
    // 4 - The first open project.
    if (firstProjectWorkdir) {
      return contextPool.getContext(firstProjectWorkdir);
    }
    // No projects. Revert to the absent context unless we've guessed that more
    // projects are on the way.
    if (project.getPaths().length === 0 && !activeContext()?.getRepository().isUndetermined()) {
      return lib_models_workdirContext.absent({
        pipelineManager: pipelineManager
      });
    }
    // It is only possible to reach this point if there there was no preferred
    // directory, there are no project paths, and the active context's
    // repository is not undetermined. Preserve the existing active context.
    return activeContext();
  };
  /**
   * Derive the next active context with {@link getNextContext}, then enact the
   * context change with {@link setActiveContext}.
   *
   * @param usePath Path of the context to use as the next context, if it is
   *   present in the pool.
   * @param lock Whether to lock the ultimately chosen context. Omit to
   *   preserve the current lock state.
   */
  const updateActiveContext = async ({
    usePath,
    lock
  } = {}) => {
    if (workspace.isDestroyed()) return;
    switchboard.didBeginActiveContextUpdate();
    let nextActiveContext = await getNextContext(usePath);
    if (!nextActiveContext) {
      console.warn('[App] No new context to transition to!');
      return;
    }
    setActiveContext(nextActiveContext, lock);
  };
  /**
   * Enqueue a request to modify the active context.
   *
   * @param usePath Path of the context to use as the next context, if it is
   *   present in the pool.
   * @param lock - Whether to lock the ultimately chosen context. Omit to
   *   preserve the current lock state.
   *
   * This method returns a promise that resolves when the requested context
   * update has completed. Note that it's _possible_ for the active context
   * after resolution to differ from a requested `usePath` if the workdir
   * containing `usePath` is no longer a viable option — like if it belongs
   * to a project that is no longer present.
   */
  const scheduleActiveContextUpdate = async (options = {}) => {
    switchboard.didScheduleActiveContextUpdate();
    // The queue runs this later, outside any tracked scope; it should read
    // whatever state is current when its turn comes.
    // eslint-disable-next-line solid/reactivity
    await activeContextQueue.push(() => updateActiveContext(options), {
      parallel: false
    });
  };
  const handleActivePaneItemChange = () => {
    if (lockedContext()) return;
    let itemPath = pathForPaneItem(
    // TODO: Fix @pulsar-edit/types
    workspace.getCenter().getActivePaneItem());
    scheduleActiveContextUpdate({
      usePath: itemPath,
      lock: false
    });
  };
  const handleProjectPathsChange = () => {
    return scheduleActiveContextUpdate();
  };
  const activeWorkdir = () => activeContext()?.getWorkingDirectory();
  const activeRepository = () => activeContext()?.getRepository();
  const activeResolutionProgress = () => activeContext()?.getResolutionProgress();
  const changeWorkingDirectory = workingDirectory => {
    return scheduleActiveContextUpdate({
      usePath: workingDirectory
    });
  };
  const setContextLock = (workingDirectory, lock) => {
    return scheduleActiveContextUpdate({
      usePath: workingDirectory,
      lock
    });
  };
  /**
   * Initialize a new repository at a path on disk specified by the user.
   *
   * Also adds the path to the current project.
   */
  const initialize = async (projectPath, signal, options = {}) => {
    await index$1.libExports.ensureDir(projectPath);
    signal?.throwIfAborted();
    // Once we get as far as repository initialization, it makes more sense to
    // proceed than to abort in the middle. Don't check `aborted` after this
    // point.
    let repository = contextPool.add(projectPath).getRepository();
    await repository.init(options);
    workdirCache.invalidate();
    if (!project.contains(projectPath)) {
      project.addPath(projectPath);
    }
    await refreshAtomGitRepository(projectPath);
    await scheduleActiveContextUpdate();
  };
  /**
   * Clone a remote repository to a path on disk specified by the user.
   *
   * Also adds the path to the current project.
   */
  const clone = async (remoteUrl, projectPath, sourceRemoteName = 'origin', signal) => {
    let context = contextPool.getContext(projectPath);
    let repository;
    if (context.isPresent()) {
      repository = context.getRepository();
      await repository.clone(remoteUrl, sourceRemoteName, signal);
      // A fresh context loads the clone; destroying only the repository would
      // leave its context (with a dead repository) in the pool.
      contextPool.replace(projectPath);
    } else {
      repository = new lib_models_repository(projectPath, undefined, {
        pipelineManager,
        trustStore
      });
      await repository.clone(remoteUrl, sourceRemoteName, signal);
    }
    workdirCache.invalidate();
    project.addPath(projectPath);
    await scheduleActiveContextUpdate();
  };
  let delegate = solid.untrack(() => props.delegate);
  // What the package can tell others about this app; mostly for specs. (The
  // original's `GithubPackage` had these as methods.)
  delegate?.didMountApp({
    getActiveContext: () => solid.untrack(activeContext),
    getLockedContext: () => solid.untrack(lockedContext),
    getContextPool: () => contextPool,
    getWorkdirCache: () => workdirCache,
    getSwitchboard: () => switchboard,
    getStartOpen: () => solid.untrack(startOpen),
    getStartRevealed: () => solid.untrack(startRevealed),
    scheduleActiveContextUpdate,
    initialize,
    clone
  });
  solid.onCleanup(() => delegate?.didMountApp(null));
  let openCredentialsDialog;
  return solid.createComponent(index.M, {
    client: queryClient,
    get children() {
      return solid.createComponent(lib_controllers_rootController, {
        registerCredentialsDialog: open => openCredentialsDialog = open,
        workdirContextPool: contextPool,
        get loginModel() {
          return loginModel();
        },
        get repository() {
          return activeRepository();
        },
        get resolutionProgress() {
          return activeResolutionProgress();
        },
        get statusBar() {
          return statusBar();
        },
        initialize: initialize,
        clone: clone,
        switchboard: switchboard,
        get startOpen() {
          return startOpen();
        },
        get startRevealed() {
          return startRevealed();
        },
        get startupDecided() {
          return startupDecided();
        },
        get currentWorkDir() {
          return activeWorkdir();
        },
        get contextLocked() {
          return lockedContext() !== null;
        },
        changeWorkingDirectory: changeWorkingDirectory,
        setContextLock: setContextLock,
        pipelineManager: pipelineManager
      });
    }
  });
}
function paneItemHasGetWorkingDirectory(item) {
  return typeof item.getWorkingDirectory === 'function';
}
function pathForPaneItem(paneItem) {
  if (!paneItem) {
    return null;
  }
  // Likely GitHub package provided pane item
  if (paneItemHasGetWorkingDirectory(paneItem)) {
    return paneItem.getWorkingDirectory();
  }
  // TextEditor-like
  if (typeof paneItem.getPath === 'function') {
    return paneItem.getPath();
  }
  // Oh well
  return null;
}

module.exports = App;
