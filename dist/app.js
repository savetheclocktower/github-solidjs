'use strict';

var index = require('./index3.js');
var eventKit = require('./event-kit.js');
var index$1 = require('./index.js');
var path = require('path');
var solid = require('./solid.js');
var lib_asyncQueue = require('./lib/async-queue.js');
var lib_controllers_rootController = require('./lib/controllers/root-controller.js');
var lib_getRepoPipelineManager = require('./lib/get-repo-pipeline-manager.js');
var lib_helpers = require('./helpers.js');
var lib_models_githubLoginModel = require('./lib/models/github-login-model.js');
var lib_models_repository = require('./lib/models/repository.js');
var lib_models_styleCalculator = require('./lib/models/style-calculator.js');
var lib_models_workdirCache = require('./lib/models/workdir-cache.js');
var lib_models_workdirContext = require('./lib/models/workdir-context.js');
var lib_models_workdirContextPool = require('./lib/models/workdir-context-pool.js');
var lib_packageConfig = require('./lib/package-config.js');
var lib_utils_console = require('./console.js');
var lib_yardstick = require('./lib/yardstick.js');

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

/**
 * Register callbacks and construct `Promise`s to wait for the next occurrence
 * of specific events that occur throughout the data refresh and rendering
 * cycle.
 */
class Switchboard {
  promises = new Map();
  emitter = new eventKit.eventKitExports.Emitter();

  /**
   * Invoke a callback each time that a desired event is observed. Return a
   * Disposable that can be used to unsubscribe from events.
   *
   * In general, you should use the more specific `onDidXyz` methods.
   */
  onDid(eventName, callback) {
    return this.emitter.on(`did-${eventName}`, callback);
  }

  /**
   * Indicate that a named event has been observed, firing any callbacks and
   * resolving any Promises that were created for this event. Optionally
   * provide a payload with more information.
   *
   * In general, you should prefer the more specific `didXyz()` methods.
   */
  did(eventName, payload) {
    this.emitter.emit(`did-${eventName}`, payload);
  }

  /**
   * Retrieve a `Promise` that will be resolved the next time a desired event
   * is observed.
   *
   * In general, you should prefer the more specific `getXyzPromise()` methods.
   */
  getPromise(eventName) {
    const existing = this.promises.get(eventName);
    if (existing !== undefined) {
      return existing;
    }
    const created = new Promise(resolve => {
      const subscription = this.onDid(eventName, payload => {
        subscription.dispose();
        this.promises.delete(eventName);
        resolve(payload);
      });
    });
    this.promises.set(eventName, created);
    return created;
  }
}
['UpdateRepository', 'BeginStageOperation', 'FinishStageOperation', 'ChangePatch', 'ScheduleActiveContextUpdate', 'BeginActiveContextUpdate', 'FinishActiveContextUpdate', 'FinishRender', 'FinishContextChangeRender', 'FinishRepositoryRefresh'].forEach(eventName => {
  Switchboard.prototype[`did${eventName}`] = function (payload) {
    this.did(eventName, payload);
  };
  Switchboard.prototype[`did${eventName}`].displayName = `did${eventName}`;
  Switchboard.prototype[`get${eventName}Promise`] = function () {
    return this.getPromise(eventName);
  };
  Switchboard.prototype[`get${eventName}Promise`].displayName = `get${eventName}Promise`;
  Switchboard.prototype[`onDid${eventName}`] = function (callback) {
    return this.onDid(eventName, callback);
  };
  Switchboard.prototype[`onDid${eventName}`].displayName = `onDid${eventName}`;
});

const DEBUG = false;
const CONSOLE = new lib_utils_console.Console('[App]', {
  enabled: DEBUG
});
const queryClient = new index.QueryClient({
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
  contextLocked: false,
  firstRun: true
};
function App(props) {
  console.warn('[App] ENTRY!');
  const criteria = () => {
    return {
      projectPathCount: props.project.getPaths().length,
      initPathCount: (props.getLoadSettings().initialProjectRoots ?? []).length
    };
  };
  const pipelineManager = lib_getRepoPipelineManager({
    confirm: props.confirm,
    notifications: props.notifications,
    workspace: props.workspace
  });
  const configDirPath = () => props.configDirPath;
  const configPath = () => path__namespace.join(configDirPath(), `${lib_packageConfig.PACKAGE_NAME}.cson`);
  const activeContextQueue = new lib_asyncQueue();
  const guessedContext = lib_models_workdirContext.guess(criteria(), pipelineManager);
  const [lockedContext, setLockedContext] = solid.createSignal(null);
  const [activeContext, _setActiveContext] = solid.createSignal(guessedContext);
  solid.createEffect(() => {
    CONSOLE.warn('Active context is now', activeContext(), 'at', performance.now());
  });
  const [statusBar, setStatusBar] = solid.createSignal(undefined);
  const [state, setState] = solid.createSignal({});
  const [startOpen, setStartOpen] = solid.createSignal(true);
  const [startRevealed, setStartRevealed] = solid.createSignal(false);
  const [activated, setActivated] = solid.createSignal(false);
  solid.createEffect(() => console.log('[App] Activated:', activated()));
  /**
   * Modify the active context and re-render. Should only be done as part of
   * the context update queue; use {@link scheduleActiveContextUpdate} to do
   * this.
   *
   * @param nextActiveContext The context to make active next, as derived from
   *   the current workspace.
   * @param lock When `true`, will also set this context as the “locked” one
   *   and engage the context lock if it isn’t already engaged. When `false`,
   *   will clear any existing context lock. When `null` or `undefined`, will
   *   leave the lock in its existing state.
   */
  const setActiveContext = (nextActiveContext, lock = false) => {
    console.warn('[App] setActiveContext:', nextActiveContext, lock);
    _setActiveContext(nextActiveContext);
    if (lock) {
      setLockedContext(nextActiveContext);
    }
  };
  const onActivate = async savedState => {
    setState({
      ...DEFAULT_STATE,
      ...savedState
    });
    const firstRun = !(await lib_helpers.fileExists(configPath()));
    let isNewProject = state().firstRun ?? state().newProject;
    setStartOpen(!!(firstRun || isNewProject));
    setStartRevealed(startOpen() && !props.config.get('welcome.showOnStartup'));
    if (firstRun) {
      await index$1.libExports.writeFile(configPath(), '# Store non-visible GitHub package state.\n', {
        encoding: 'utf8'
      });
    }
    subs.add(props.workspace.getCenter().onDidChangeActivePaneItem(handleActivePaneItemChange), props.project.onDidChangePaths(handleProjectPathsChange), styleCalculator.startWatching('github-package-styles', ['editor.fontSize', 'editor.fontFamily', 'editor.lineHeight', 'editor.tabLength'], config => `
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
        command: 'github:discard-changes-in-selected-files',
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
        command: 'github:resolve-file-as-ours',
        shouldDisplay: hasSelectedFiles
      }, {
        label: 'Resolve File As Theirs',
        command: 'github:resolve-file-as-theirs',
        shouldDisplay: hasSelectedFiles
      }]
    }));
    setActivated(true);
    scheduleActiveContextUpdate({
      usePath: state().activeRepositoryPath,
      lock: state().contextLocked
    });
  };
  const onDeactivate = async () => {
    subs.dispose();
    contextPool.clear();
    guessedContext?.destroy();
    // guessedContext = null;
    await lib_yardstick.flush();
  };
  const onConsumeStatusBar = newStatusBar => setStatusBar(newStatusBar);
  const subs = new eventKit.eventKitExports.CompositeDisposable();
  solid.onCleanup(() => subs.dispose());
  solid.createEffect(() => {
    if (!props.delegate) return;
    subs.add(
    // @ts-ignore
    props.delegate.onWillActivate(onActivate), props.delegate.onWillConsumeStatusBar(onConsumeStatusBar), props.delegate.onWillDeactivate(onDeactivate));
  });
  const workdirCache = new lib_models_workdirCache();
  const contextPool = new lib_models_workdirContextPool({
    window,
    workspace: props.workspace,
    promptCallback(query) {
      let dialog = openCredentialsDialog();
      if (!dialog) return;
      return dialog.open(query);
      // TODO: We can't call into `RootController` like this; figure out what
      // we can do instead.
      // controller.openCredentialsDialog(query)
    },
    pipelineManager
  });
  const switchboard = new Switchboard();
  const styleCalculator = new lib_models_styleCalculator(props.styles, props.config);
  const loginModel = props.loginModel ?? new lib_models_githubLoginModel();
  const setupYardstick = () => {
    const stagingSeries = ['stageLine', 'stageHunk', 'unstageLine', 'unstageHunk'];
    subs.add(
    // Staging and unstaging operations
    // @ts-ignore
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
    // @ts-ignore
    switchboard.onDidUpdateRepository(() => {
      lib_yardstick.mark(stagingSeries, 'update-repository');
    }),
    // @ts-ignore
    switchboard.onDidFinishRender(context => {
      if (context === 'RootController.showFilePatchForPath') {
        lib_yardstick.finish(stagingSeries);
      }
    }),
    // Active context changes
    // @ts-ignore
    switchboard.onDidScheduleActiveContextUpdate(() => {
      lib_yardstick.begin('activeContextChange');
    }),
    // @ts-ignore
    switchboard.onDidBeginActiveContextUpdate(() => {
      lib_yardstick.mark('activeContextChange', 'queue-wait');
    }),
    // @ts-ignore
    switchboard.onDidFinishContextChangeRender(() => {
      lib_yardstick.mark('activeContextChange', 'render');
    }),
    // @ts-ignore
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
    setSerializedWorkdir(workdir ?? undefined);
    if (workdir) refreshAtomGitRepository(workdir);
  }), contextPool.onDidUpdateRepository(context => {
    // @ts-ignore Dynamic API.
    switchboard.didUpdateRepository(context.getRepository());
  }), contextPool.onDidDestroyRepository(context => {
    if (context !== activeContext()) return;
    setActiveContext(lib_models_workdirContext.absent({
      pipelineManager
    }));
  }));
  setupYardstick();
  const refreshAtomGitRepository = async workdir => {
    // @ts-ignore
    let directory = props.project.getDirectoryForProjectPath(workdir);
    if (!directory) return;
    const atomGitRepo = await props.project.repositoryForDirectory(directory);
    if (!atomGitRepo) return;
    // @ts-ignore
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
    const containingRoot = props.project.getDirectories().find(root => root.contains(sourcePath));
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
    console.log('[App] getNextContext:', usePath);
    // Identify paths that *could* contribute a git working directory to the pool. This is drawn from
    // the roots of open projects, the currently locked context if one is present, and the path of the
    // open workspace item.
    const candidatePaths = new Set(props.project.getPaths());
    console.log('[App] Candidate paths:', candidatePaths);
    if (lockedContext()) {
      // @ts-ignore
      const lockedRepo = lockedContext.getRepository();
      /* istanbul ignore else */
      if (lockedRepo) {
        candidatePaths.add(lockedRepo.getWorkingDirectoryPath());
      }
    }
    const activeItemPath = pathForPaneItem(
    // TODO: Fix @pulsar-edit/types
    props.workspace.getCenter().getActivePaneItem());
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
      } else if (candidatePath === props.project.getPaths()[0]) {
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
      } else if (usePath === props.project.getPaths()[0] && typeof firstProjectWorkdir === 'string') {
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
    if (props.project.getPaths().length === 0 && !activeContext()?.getRepository().isUndetermined()) {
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
    if (props.workspace.isDestroyed()) return;
    // @ts-ignore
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
    // @ts-ignore
    switchboard.didScheduleActiveContextUpdate();
    await activeContextQueue.push(() => updateActiveContext(options), {
      parallel: false
    });
  };
  const handleActivePaneItemChange = () => {
    if (lockedContext()) return;
    let itemPath = pathForPaneItem(
    // TODO: Fix @pulsar-edit/types
    props.workspace.getCenter().getActivePaneItem());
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
  const initialize = async projectPath => {
    await index$1.libExports.mkdir(projectPath);
    let repository = contextPool.add(projectPath).getRepository();
    await repository.init();
    workdirCache.invalidate();
    if (!props.project.contains(projectPath)) {
      props.project.addPath(projectPath);
    }
    await refreshAtomGitRepository(projectPath);
    await scheduleActiveContextUpdate();
  };
  /**
   * Clone a remote repository to a path on disk specified by the user.
   *
   * Also adds the path to the current project.
   */
  const clone = async (remoteUrl, projectPath, sourceRemoteName = 'origin') => {
    let context = contextPool.getContext(projectPath);
    let repository;
    if (context.isPresent()) {
      repository = context.getRepository();
      await repository.clone(remoteUrl, sourceRemoteName);
      repository.destroy();
    } else {
      repository = new lib_models_repository(projectPath, undefined, {
        pipelineManager
      });
      // @ts-ignore
      await repository.clone(remoteUrl, sourceRemoteName);
    }
    workdirCache.invalidate();
    props.project.addPath(projectPath);
    await scheduleActiveContextUpdate();
  };
  const [openCredentialsDialog, setOpenCredentialsDialog] = solid.createSignal();
  let refOpenCredentialsDialog = dialog => {
    setOpenCredentialsDialog({
      open: dialog
    });
  };
  return solid.createComponent(index.QueryClientProvider, {
    client: queryClient,
    get children() {
      return solid.createComponent(lib_controllers_rootController, {
        registerCredentialsDialog: refOpenCredentialsDialog,
        get workspace() {
          return props.workspace;
        },
        get deserializers() {
          return props.deserializers;
        },
        get commands() {
          return props.commands;
        },
        get notifications() {
          return props.notifications;
        },
        get tooltips() {
          return props.tooltips;
        },
        get grammars() {
          return props.grammars;
        },
        get config() {
          return props.config;
        },
        get project() {
          return props.project;
        },
        get confirm() {
          return props.confirm;
        },
        get keymaps() {
          return props.keymaps;
        },
        get styles() {
          return props.styles;
        },
        get currentWindow() {
          return props.currentWindow;
        },
        workdirContextPool: contextPool,
        loginModel: loginModel,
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

exports.App = App;
exports.Switchboard = Switchboard;
