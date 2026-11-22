import { QueryClient, QueryClientProvider } from '@tanstack/solid-query';
import {
  AbstractPaneItem,
  CommandRegistry,
  Config,
  DeserializerManager,
  GrammarRegistry,
  KeymapManager,
  NotificationManager,
  Project,
  StyleManager,
  TooltipManager,
  Workspace
} from 'atom';
import { StatusBar } from 'atom/status-bar';
import { CompositeDisposable } from 'event-kit';
import * as fs from 'fs-extra';
import * as path from 'path';
import { createEffect, createSignal, on, onCleanup } from 'solid-js';

import AsyncQueue from './async-queue';
import RootController from './controllers/root-controller';
import getRepoPipelineManager from './get-repo-pipeline-manager';
import { PackageDelegate } from './github-package';
import { fileExists } from './helpers';
import GitHubLoginModel from './models/github-login-model';
import Repository from './models/repository';
import StyleCalculator from './models/style-calculator';
import WorkdirCache from './models/workdir-cache';
import WorkdirContext from './models/workdir-context';
import WorkdirContextPool from './models/workdir-context-pool';
import { PACKAGE_NAME } from './package-config';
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

type OpenCredentialsDialog = { open: (query: string) => void };

interface AppProps {
  commands: CommandRegistry;
  config: Config;
  deserializers: DeserializerManager;
  grammars: GrammarRegistry;
  keymaps: KeymapManager;
  notifications: NotificationManager;
  project: Project;
  styles: StyleManager;
  tooltips: TooltipManager;
  workspace: Workspace;

  configDirPath: ReturnType<typeof atom.getConfigDirPath>;
  confirm: typeof atom.confirm;
  currentWindow: ReturnType<typeof atom.getCurrentWindow>;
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
  contextLocked: false,
  firstRun: true
};

export default function App(props: AppProps) {
  console.warn('[App] ENTRY!');
  const criteria = () => {
    return {
      projectPathCount: props.project.getPaths().length,
      initPathCount: (props.getLoadSettings().initialProjectRoots ?? []).length
    };
  };

  const pipelineManager = getRepoPipelineManager({
    confirm: props.confirm,
    notifications: props.notifications,
    workspace: props.workspace
  });

  const configDirPath = () => props.configDirPath;
  const configPath = () => path.join(configDirPath(), `${PACKAGE_NAME}.cson`);

  const activeContextQueue = new AsyncQueue();

  const guessedContext = WorkdirContext.guess(criteria(), pipelineManager);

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
  const [startOpen, setStartOpen] = createSignal(true);
  const [startRevealed, setStartRevealed] = createSignal(false);

  const [activated, setActivated] = createSignal(false);

  createEffect(() => console.log('[App] Activated:', activated()));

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
  const setActiveContext = (
    nextActiveContext: WorkdirContext,
    lock: boolean | null | undefined = false
  ) => {
    console.warn('[App] setActiveContext:', nextActiveContext, lock);
    _setActiveContext(nextActiveContext);
    if (lock) {
      setLockedContext(nextActiveContext);
    }
  };

  const onActivate = async (savedState: SerializedPackageState) => {
    setState({ ...DEFAULT_STATE, ...savedState });
    const firstRun = !(await fileExists(configPath()));
    let isNewProject = state().firstRun ?? state().newProject;

    setStartOpen(!!(firstRun || isNewProject));
    setStartRevealed(startOpen() && !props.config.get('welcome.showOnStartup'));

    if (firstRun) {
      await fs.writeFile(
        configPath(),
        '# Store non-visible GitHub package state.\n',
        { encoding: 'utf8' }
      );
    }

    subs.add(
      props.workspace
        .getCenter()
        .onDidChangeActivePaneItem(handleActivePaneItemChange),
      props.project.onDidChangePaths(handleProjectPathsChange),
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
            command: 'github:discard-changes-in-selected-files',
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
            command: 'github:resolve-file-as-ours',
            shouldDisplay: hasSelectedFiles
          },
          {
            label: 'Resolve File As Theirs',
            command: 'github:resolve-file-as-theirs',
            shouldDisplay: hasSelectedFiles
          }
        ]
      })
    );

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
    await Yardstick.flush();
  };

  const onConsumeStatusBar = (newStatusBar: StatusBar) =>
    setStatusBar(newStatusBar);

  const subs = new CompositeDisposable();
  onCleanup(() => subs.dispose());

  createEffect(() => {
    if (!props.delegate) return;
    subs.add(
      // @ts-ignore
      props.delegate.onWillActivate(onActivate),
      props.delegate.onWillConsumeStatusBar(onConsumeStatusBar),
      props.delegate.onWillDeactivate(onDeactivate)
    );
  });

  const workdirCache = new WorkdirCache();
  const contextPool = new WorkdirContextPool({
    window,
    workspace: props.workspace,
    promptCallback(query: string) {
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
  const styleCalculator = new StyleCalculator(props.styles, props.config);

  const loginModel = props.loginModel ?? new GitHubLoginModel();

  const setupYardstick = () => {
    const stagingSeries = [
      'stageLine',
      'stageHunk',
      'unstageLine',
      'unstageHunk'
    ];

    subs.add(
      // Staging and unstaging operations
      // @ts-ignore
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
      // @ts-ignore
      switchboard.onDidUpdateRepository(() => {
        Yardstick.mark(stagingSeries, 'update-repository');
      }),
      // @ts-ignore
      switchboard.onDidFinishRender((context) => {
        if (context === 'RootController.showFilePatchForPath') {
          Yardstick.finish(stagingSeries);
        }
      }),

      // Active context changes
      // @ts-ignore
      switchboard.onDidScheduleActiveContextUpdate(() => {
        Yardstick.begin('activeContextChange');
      }),
      // @ts-ignore
      switchboard.onDidBeginActiveContextUpdate(() => {
        Yardstick.mark('activeContextChange', 'queue-wait');
      }),
      // @ts-ignore
      switchboard.onDidFinishContextChangeRender(() => {
        Yardstick.mark('activeContextChange', 'render');
      }),
      // @ts-ignore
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
      setSerializedWorkdir(workdir ?? undefined);
      if (workdir) refreshAtomGitRepository(workdir);
    }),
    contextPool.onDidUpdateRepository((context) => {
      // @ts-ignore Dynamic API.
      switchboard.didUpdateRepository(context.getRepository());
    }),
    contextPool.onDidDestroyRepository((context) => {
      if (context !== activeContext()) return;
      setActiveContext(WorkdirContext.absent({ pipelineManager }));
    })
  );

  setupYardstick();

  const refreshAtomGitRepository = async (workdir: string) => {
    // @ts-ignore
    let directory = props.project.getDirectoryForProjectPath(workdir);
    if (!directory) return;

    const atomGitRepo = await props.project.repositoryForDirectory(directory);
    if (!atomGitRepo) return;

    // @ts-ignore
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
    const containingRoot = props.project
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
      props.workspace.getCenter().getActivePaneItem() as AbstractPaneItem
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
        } else if (candidatePath === props.project.getPaths()[0]) {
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
        usePath === props.project.getPaths()[0] &&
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
      props.project.getPaths().length === 0 &&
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
  const scheduleActiveContextUpdate = async (
    options: {
      usePath?: string | null | undefined;
      lock?: boolean | null | undefined;
    } = {}
  ) => {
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
      props.workspace.getCenter().getActivePaneItem() as AbstractPaneItem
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
  const initialize = async (projectPath: string) => {
    await fs.mkdir(projectPath);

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
  const clone = async (
    remoteUrl: string,
    projectPath: string,
    sourceRemoteName: string = 'origin'
  ) => {
    let context = contextPool.getContext(projectPath);
    let repository;
    if (context.isPresent()) {
      repository = context.getRepository();
      await repository.clone(remoteUrl, sourceRemoteName);
      repository.destroy();
    } else {
      repository = new Repository(projectPath, undefined, { pipelineManager });
      // @ts-ignore
      await repository.clone(remoteUrl, sourceRemoteName);
    }

    workdirCache.invalidate();
    props.project.addPath(projectPath);

    await scheduleActiveContextUpdate();
  };

  const [openCredentialsDialog, setOpenCredentialsDialog] =
    createSignal<OpenCredentialsDialog>();

  let refOpenCredentialsDialog = (dialog: OpenCredentialsDialog['open']) => {
    setOpenCredentialsDialog({ open: dialog });
  };

  return (
    <QueryClientProvider client={queryClient}>
      <RootController
        registerCredentialsDialog={refOpenCredentialsDialog}
        workspace={props.workspace}
        deserializers={props.deserializers}
        commands={props.commands}
        notifications={props.notifications}
        tooltips={props.tooltips}
        grammars={props.grammars}
        config={props.config}
        project={props.project}
        confirm={props.confirm}
        keymaps={props.keymaps}
        styles={props.styles}
        currentWindow={props.currentWindow}
        workdirContextPool={contextPool}
        loginModel={loginModel}
        repository={activeRepository()!}
        resolutionProgress={activeResolutionProgress()!}
        statusBar={statusBar()!}
        initialize={initialize}
        clone={clone}
        switchboard={switchboard}
        startOpen={startOpen()}
        startRevealed={startRevealed()}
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
