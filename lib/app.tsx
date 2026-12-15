import { QueryClient, QueryClientProvider } from '@tanstack/solid-query';
import { AbstractPaneItem } from 'atom';
import { StatusBar } from 'atom/status-bar';
import { CompositeDisposable } from 'event-kit';
import * as fs from 'fs-extra';
import * as path from 'path';
import { createEffect, createSignal, on, onCleanup, untrack } from 'solid-js';

import AsyncQueue from './async-queue';
import { useAtom } from './atom-environment';
import RootController from './controllers/root-controller';
import getRepoPipelineManager from './get-repo-pipeline-manager';
import { PromptCallback } from './git-prompt-server';
import { PackageDelegate } from './github-package';
import { fileExists } from './helpers';
import GitHubLoginModel from './models/github-login-model';
import Repository from './models/repository';
import type { GitMethodOptions } from './models/repository-states/state';
import StyleCalculator from './models/style-calculator';
import TrustedRepositoryStore from './models/trusted-repository-store';
import WorkdirCache from './models/workdir-cache';
import WorkdirContext from './models/workdir-context';
import WorkdirContextPool from './models/workdir-context-pool';
import { commandName, PACKAGE_NAME } from './package-config';
import Switchboard from './switchboard';
import Console from './utils/console';
import Yardstick from './yardstick';

export type ConfirmOptions = {
  message: string;
  detailedMessage?: string | undefined;
  buttons?: readonly string[] | undefined;
};

export type Confirm = (options: ConfirmOptions) => number | boolean;

const DEBUG = false;
const CONSOLE = new Console('[App]', { enabled: DEBUG });

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 20,
      retry(failureCount: number, error: any) {
        // Don't retry on 404s or auth errors
        if (error?.status === 404 || error?.status === 401) {
          return false;
        }
        return failureCount < 3;
      }
    }
  }
});

/** What a mounted {@link App} exposes through its {@link PackageDelegate}. */
export interface AppApi {
  getActiveContext(): WorkdirContext | null;
  getLockedContext(): WorkdirContext | null;
  getContextPool(): WorkdirContextPool;
  getWorkdirCache(): WorkdirCache;
  getSwitchboard(): Switchboard;
  getStartOpen(): boolean;
  getStartRevealed(): boolean;
  scheduleActiveContextUpdate(options?: {
    usePath?: string | null;
    lock?: boolean | null;
  }): Promise<void>;
  initialize(
    projectPath: string,
    signal?: AbortSignal,
    options?: GitMethodOptions['init']
  ): Promise<void>;
  clone(
    remoteUrl: string,
    projectPath: string,
    sourceRemoteName?: string,
    signal?: AbortSignal
  ): Promise<void>;
}

interface AppProps {
  configDirPath: ReturnType<typeof atom.getConfigDirPath>;
  getLoadSettings: typeof atom.getLoadSettings;

  loginModel?: GitHubLoginModel;
  delegate: PackageDelegate;
}

type SerializedPackageState = Partial<{
  newProject: boolean;
  activeRepositoryPath: string | null;
  contextLocked: boolean;
  firstRun: boolean;
}>;

const DEFAULT_STATE = {
  newProject: true,
  activeRepositoryPath: null,
  contextLocked: false
};

export default function App(props: AppProps) {
  const { confirm, config, notifications, project, styles, workspace } =
    useAtom();

  // A one-time guess at startup; later path changes go through the context
  // queue. (Below `useAtom()`, since it reads `project`.)
  const criteria = untrack(() => ({
    projectPathCount: project.getPaths().length,
    initPathCount: (props.getLoadSettings().initialProjectRoots ?? []).length
  }));

  const pipelineManager = getRepoPipelineManager({
    confirm,
    notifications,
    workspace
  });

  const configDirPath = () => props.configDirPath;
  const configPath = () => path.join(configDirPath(), `${PACKAGE_NAME}.cson`);

  const activeContextQueue = new AsyncQueue();

  // Where the user's trust in repositories is recorded. It lives in its own
  // file under the config directory; see `TrustedRepositoryStore`.
  const trustStore = new TrustedRepositoryStore(untrack(configDirPath));

  let guessedContext: WorkdirContext | null = WorkdirContext.guess(
    criteria,
    pipelineManager
  );

  const [lockedContext, setLockedContext] = createSignal<WorkdirContext | null>(
    null
  );
  const [activeContext, _setActiveContext] =
    createSignal<WorkdirContext | null>(guessedContext);

  createEffect(() => {
    CONSOLE.warn(
      'Active context is now',
      activeContext(),
      'at',
      performance.now()
    );
  });

  const [statusBar, setStatusBar] = createSignal<StatusBar | undefined>(
    undefined
  );

  const [state, setState] = createSignal<SerializedPackageState>({});
  const [startOpen, setStartOpen] = createSignal(false);
  const [startRevealed, setStartRevealed] = createSignal(false);
  // Set once activation has decided the two above.
  const [startupDecided, setStartupDecided] = createSignal(false);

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
  const setActiveContext = (next: WorkdirContext, lock?: boolean | null) => {
    const current = untrack(activeContext);
    if (next !== current) {
      if (current && current === guessedContext) {
        guessedContext.destroy();
        guessedContext = null;
      }
      _setActiveContext(next);
    }
    // `true` locks to `next`, `false` unlocks, `null`/`undefined` leave it
    // alone.
    if (lock === true) setLockedContext(next);
    else if (lock === false) setLockedContext(null);

    switchboard.didFinishContextChangeRender();
    switchboard.didFinishActiveContextUpdate();
  };

  const onActivate = async (savedState: SerializedPackageState) => {
    setState({ ...DEFAULT_STATE, ...savedState });
    const firstRun = !(await fileExists(configPath()));
    let isNewProject = state().firstRun ?? state().newProject;

    setStartOpen(!!(firstRun || isNewProject));
    // Only a first run reveals the dock (unless the welcome page will show).
    setStartRevealed(firstRun && !config.get('welcome.showOnStartup'));
    setStartupDecided(true);

    if (firstRun) {
      await fs.writeFile(
        configPath(),
        '# Store non-visible GitHub package state.\n',
        { encoding: 'utf8' }
      );
    }

    subs.add(
      workspace
        .getCenter()
        .onDidChangeActivePaneItem(handleActivePaneItemChange),
      project.onDidChangePaths(handleProjectPathsChange),
      styleCalculator.startWatching(
        'github-package-styles',
        [
          'editor.fontSize',
          'editor.fontFamily',
          'editor.lineHeight',
          'editor.tabLength'
        ],
        (config) => `
        .github-HunkView-line {
          font-family: ${config.get('editor.fontFamily')};
          line-height: ${config.get('editor.lineHeight')};
          tab-size: ${config.get('editor.tabLength')}
        }
        `
      ),
      atom.contextMenu.add({
        '.github-UnstagedChanges .github-FilePatchListView': [
          {
            label: 'Stage',
            command: 'core:confirm',
            shouldDisplay: hasSelectedFiles
          },
          {
            type: 'separator',
            shouldDisplay: hasSelectedFiles
          },
          {
            label: 'Discard Changes',
            command: commandName('discard-changes-in-selected-files'),
            shouldDisplay: hasSelectedFiles
          }
        ],
        '.github-StagedChanges .github-FilePatchListView': [
          {
            label: 'Unstage',
            command: 'core:confirm',
            shouldDisplay: hasSelectedFiles
          }
        ],
        '.github-MergeConflictPaths .github-FilePatchListView': [
          {
            label: 'Stage',
            command: 'core:confirm',
            shouldDisplay: hasSelectedFiles
          },
          {
            type: 'separator',
            shouldDisplay: hasSelectedFiles
          },
          {
            label: 'Resolve File As Ours',
            command: commandName('resolve-file-as-ours'),
            shouldDisplay: hasSelectedFiles
          },
          {
            label: 'Resolve File As Theirs',
            command: commandName('resolve-file-as-theirs'),
            shouldDisplay: hasSelectedFiles
          }
        ]
      })
    );

    scheduleActiveContextUpdate({
      usePath: state().activeRepositoryPath,
      lock: state().contextLocked
    });
  };

  const onDeactivate = async () => {
    subs.dispose();
    contextPool.clear();
    guessedContext?.destroy();
    guessedContext &&= null;
    await Yardstick.flush();
  };

  const onConsumeStatusBar = (newStatusBar: StatusBar) =>
    setStatusBar(newStatusBar);

  const subs = new CompositeDisposable();
  onCleanup(() => subs.dispose());

  createEffect(() => {
    if (!props.delegate) return;
    subs.add(
      // @ts-ignore Investigate.
      props.delegate.onWillActivate(onActivate),
      props.delegate.onWillConsumeStatusBar(onConsumeStatusBar),
      props.delegate.onWillDeactivate(onDeactivate)
    );
  });

  const workdirCache = new WorkdirCache();
  const contextPool = new WorkdirContextPool({
    window,
    workspace,
    promptCallback: (query) => {
      return (
        openCredentialsDialog?.(query) ??
        Promise.reject(new Error('Credentials dialog not available'))
      );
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

  const switchboard = new Switchboard();
  const styleCalculator = new StyleCalculator(styles, config);

  const loginModel = () => props.loginModel ?? new GitHubLoginModel();

  const setupYardstick = () => {
    const stagingSeries = [
      'stageLine',
      'stageHunk',
      'unstageLine',
      'unstageHunk'
    ];

    subs.add(
      // Staging and unstaging operations
      // @ts-ignore TODO: Revisit
      switchboard.onDidBeginStageOperation((payload) => {
        if (payload.stage && payload.line) {
          Yardstick.begin('stageLine');
        } else if (payload.stage && payload.hunk) {
          Yardstick.begin('stageHunk');
        } else if (payload.stage && payload.file) {
          Yardstick.begin('stageFile');
        } else if (payload.stage && payload.mode) {
          Yardstick.begin('stageMode');
        } else if (payload.stage && payload.symlink) {
          Yardstick.begin('stageSymlink');
        } else if (payload.unstage && payload.line) {
          Yardstick.begin('unstageLine');
        } else if (payload.unstage && payload.hunk) {
          Yardstick.begin('unstageHunk');
        } else if (payload.unstage && payload.file) {
          Yardstick.begin('unstageFile');
        } else if (payload.unstage && payload.mode) {
          Yardstick.begin('unstageMode');
        } else if (payload.unstage && payload.symlink) {
          Yardstick.begin('unstageSymlink');
        }
      }),
      // @ts-ignore TODO: Revisit
      switchboard.onDidUpdateRepository(() => {
        Yardstick.mark(stagingSeries, 'update-repository');
      }),
      // @ts-ignore TODO: Revisit
      switchboard.onDidFinishRender((context) => {
        if (context === 'RootController.showFilePatchForPath') {
          Yardstick.finish(stagingSeries);
        }
      }),

      // Active context changes
      // @ts-ignore TODO: Revisit
      switchboard.onDidScheduleActiveContextUpdate(() => {
        Yardstick.begin('activeContextChange');
      }),
      // @ts-ignore TODO: Revisit
      switchboard.onDidBeginActiveContextUpdate(() => {
        Yardstick.mark('activeContextChange', 'queue-wait');
      }),
      // @ts-ignore TODO: Revisit
      switchboard.onDidFinishContextChangeRender(() => {
        Yardstick.mark('activeContextChange', 'render');
      }),
      // @ts-ignore TODO: Revisit
      switchboard.onDidFinishActiveContextUpdate(() => {
        Yardstick.finish('activeContextChange');
      })
    );
  };

  const [serializedWorkdir, setSerializedWorkdir] = createSignal<
    string | undefined
  >();

  createEffect(
    on(activeContext, (current) => {
      if (!current) {
        setSerializedWorkdir(undefined);
        return;
      }
      setSerializedWorkdir(current.getWorkingDirectory() ?? undefined);
    })
  );

  // Whenever any state changes that affects our serialization, push a new
  // serialization to the delegate.
  //
  // TODO: Pushing serialization (rather than waiting for the package to ask)
  // is probably too paranoid, but it'll do for now.
  createEffect(() => {
    let serialization = {
      activeRepositoryPath: serializedWorkdir(),
      contextLocked: !!lockedContext(),
      newProject: false
    };
    props.delegate.didSetSerialization(serialization);
  });

  subs.add(
    contextPool.onDidChangeWorkdirOrHead((context) => {
      let workdir = context.getWorkingDirectory();
      if (workdir) refreshAtomGitRepository(workdir);
    }),
    contextPool.onDidUpdateRepository((context) => {
      // @ts-ignore Dynamic API.
      switchboard.didUpdateRepository(context.getRepository());
    }),
    contextPool.onDidDestroyRepository((context) => {
      if (context !== untrack(activeContext)) return;
      setActiveContext(WorkdirContext.absent({ pipelineManager }));
    })
  );

  setupYardstick();

  const refreshAtomGitRepository = async (workdir: string) => {
    let directory = project.getDirectoryForProjectPath(workdir);
    if (!directory) return;

    const atomGitRepo = await project.repositoryForDirectory(directory);
    if (!atomGitRepo) return;

    await atomGitRepo.refreshStatus();
  };

  const hasSelectedFiles = (event: Event) => {
    let { target } = event;
    if (!target || !(target instanceof HTMLElement)) return false;
    return !!target
      .closest('.github-FilePatchListView')
      ?.querySelector('.is-selected');
  };

  // Internal utility function to normalize paths not contained within a git
  // working tree.
  const workdirForNonGitPath = async (sourcePath: string) => {
    const containingRoot = project
      .getDirectories()
      .find((root) => root.contains(sourcePath));
    if (containingRoot) {
      return containingRoot.getPath();
      /* istanbul ignore else */
    } else if (!(await fs.stat(sourcePath)).isDirectory()) {
      return path.dirname(sourcePath);
    } else {
      return sourcePath;
    }
  };

  // Internal utility function to identify the working directory to use for
  // an arbitrary (file or directory) path.
  const workdirForPath = async (sourcePath: string): Promise<string | null> => {
    return (
      (
        await Promise.all([
          workdirCache.find(sourcePath),
          workdirForNonGitPath(sourcePath)
        ])
      ).find(Boolean) ?? null
    );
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
  const getNextContext = async (usePath: string | undefined | null = null) => {
    // Identify paths that *could* contribute a git working directory to the
    // pool. This is drawn from the roots of open projects, the currently
    // locked context if one is present, and the path of the open workspace
    // item.
    const candidatePaths = new Set(project.getPaths());
    if (lockedContext()) {
      const lockedRepo = lockedContext()!.getRepository();
      if (lockedRepo) {
        let workdirPath = lockedRepo.getWorkingDirectoryPath();
        if (workdirPath) {
          candidatePaths.add(workdirPath);
        }
      }
    }
    const activeItemPath = pathForPaneItem(
      workspace.getCenter().getActivePaneItem() as AbstractPaneItem
    );
    if (activeItemPath) {
      candidatePaths.add(activeItemPath);
    }

    let activeItemWorkdir: string | null = null;
    let firstProjectWorkdir: string | null = null;

    // Convert the candidate paths into the set of viable git working
    // directories, by means of a cached `git rev-parse` call. Candidate paths
    // that are not contained within a git working directory will be preserved
    // as-is within the pool, to allow users to initialize them.
    let candidatePathList = Array.from(candidatePaths);

    // Convert all these paths to their workdir equivalents. (Might be the same
    // directory; might be an ancestor directory; might be no directory at
    // all.)
    const workdirPromises = candidatePathList.map((candidatePath) => {
      return workdirForPath(candidatePath);
    });

    let prelminaryWorkdirs = await Promise.all(workdirPromises);

    // Filter out all the `null` values from the list.
    let workdirs = new Set<string>(
      prelminaryWorkdirs.filter((workdir, index) => {
        let candidatePath = candidatePathList[index];
        // Note the workdirs associated with the active pane item and the first
        // open project so we can prefer them later.
        if (candidatePath === activeItemPath) {
          activeItemWorkdir = workdir;
        } else if (candidatePath === project.getPaths()[0]) {
          firstProjectWorkdir = workdir;
        }
        return typeof workdir === 'string';
      })
    );

    // Update our pool with the identified workdirs.
    contextPool.set(workdirs);

    // 1 - Explicitly requested workdir. This is either selected by the user from a context tile or
    //     deserialized from package state. Choose this context only if it still exists in the pool.
    if (usePath) {
      // Normalize `usePath` similarly to how we normalize `activeItemPath`.
      let useWorkdir: string | null = usePath;
      if (usePath === activeItemPath && typeof activeItemWorkdir === 'string') {
        useWorkdir = activeItemWorkdir;
      } else if (
        usePath === project.getPaths()[0] &&
        typeof firstProjectWorkdir === 'string'
      ) {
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
    if (
      project.getPaths().length === 0 &&
      !activeContext()?.getRepository().isUndetermined()
    ) {
      return WorkdirContext.absent({ pipelineManager: pipelineManager });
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
  }: {
    usePath?: string | null | undefined;
    lock?: boolean | null | undefined;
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
  const scheduleActiveContextUpdate = async (
    options: {
      usePath?: string | null | undefined;
      lock?: boolean | null | undefined;
    } = {}
  ) => {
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
      workspace.getCenter().getActivePaneItem() as AbstractPaneItem
    );
    scheduleActiveContextUpdate({ usePath: itemPath, lock: false });
  };

  const handleProjectPathsChange = () => {
    return scheduleActiveContextUpdate();
  };

  const activeWorkdir = () => activeContext()?.getWorkingDirectory();
  const activeRepository = () => activeContext()?.getRepository();
  const activeResolutionProgress = () =>
    activeContext()?.getResolutionProgress();

  const changeWorkingDirectory = (workingDirectory: string) => {
    return scheduleActiveContextUpdate({ usePath: workingDirectory });
  };

  const setContextLock = (
    workingDirectory: string,
    lock: boolean | null | undefined
  ) => {
    return scheduleActiveContextUpdate({ usePath: workingDirectory, lock });
  };

  /**
   * Initialize a new repository at a path on disk specified by the user.
   *
   * Also adds the path to the current project.
   */
  const initialize = async (
    projectPath: string,
    signal?: AbortSignal,
    options: GitMethodOptions['init'] = {}
  ) => {
    await fs.ensureDir(projectPath);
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
  const clone = async (
    remoteUrl: string,
    projectPath: string,
    sourceRemoteName: string = 'origin',
    signal?: AbortSignal
  ) => {
    let context = contextPool.getContext(projectPath);
    let repository;
    if (context.isPresent()) {
      repository = context.getRepository();
      await repository.clone(remoteUrl, sourceRemoteName, signal);
      // A fresh context loads the clone; destroying only the repository would
      // leave its context (with a dead repository) in the pool.
      contextPool.replace(projectPath);
    } else {
      repository = new Repository(projectPath, undefined, {
        pipelineManager,
        trustStore
      });
      await repository.clone(remoteUrl, sourceRemoteName, signal);
    }

    workdirCache.invalidate();
    project.addPath(projectPath);

    await scheduleActiveContextUpdate();
  };

  let delegate = untrack(() => props.delegate);

  // What the package can tell others about this app; mostly for specs. (The
  // original's `GithubPackage` had these as methods.)
  delegate?.didMountApp({
    getActiveContext: () => untrack(activeContext),
    getLockedContext: () => untrack(lockedContext),
    getContextPool: () => contextPool,
    getWorkdirCache: () => workdirCache,
    getSwitchboard: () => switchboard,
    getStartOpen: () => untrack(startOpen),
    getStartRevealed: () => untrack(startRevealed),
    scheduleActiveContextUpdate,
    initialize,
    clone
  });
  onCleanup(() => delegate?.didMountApp(null));

  let openCredentialsDialog: PromptCallback | undefined;

  return (
    <QueryClientProvider client={queryClient}>
      <RootController
        registerCredentialsDialog={(open) => (openCredentialsDialog = open)}
        workdirContextPool={contextPool}
        loginModel={loginModel()}
        repository={activeRepository()!}
        resolutionProgress={activeResolutionProgress()!}
        statusBar={statusBar()}
        initialize={initialize}
        clone={clone}
        switchboard={switchboard}
        startOpen={startOpen()}
        startRevealed={startRevealed()}
        startupDecided={startupDecided()}
        currentWorkDir={activeWorkdir()!}
        contextLocked={lockedContext() !== null}
        changeWorkingDirectory={changeWorkingDirectory}
        setContextLock={setContextLock}
        pipelineManager={pipelineManager}
      />
    </QueryClientProvider>
  );
}

function paneItemHasGetWorkingDirectory(
  item: any
): item is { getWorkingDirectory(): string } {
  return typeof item.getWorkingDirectory === 'function';
}

function pathForPaneItem(paneItem: AbstractPaneItem) {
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
