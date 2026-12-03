import {
  CommandRegistry,
  CompositeDisposable,
  Config,
  DeserializerManager,
  Disposable,
  GrammarRegistry,
  KeymapManager,
  NotificationManager,
  Project,
  StyleManager,
  TooltipManager,
  Workspace
} from 'atom';
import { StatusBar } from 'atom/status-bar';
import { Emitter } from 'event-kit';
import * as path from 'path';
import { render } from 'solid-js/web';

import ActionPipelineManager from './action-pipeline';
import App, { AppApi } from './app';
import AsyncQueue from './async-queue';
import { AtomServicesProvider } from './atom-environment';
import getRepoPipelineManager from './get-repo-pipeline-manager';
import GitWorker from './git-worker';
import { autobind, EMPTY_FUNCTION } from './helpers';
import ChangedFileItem from './items/changed-file-item';
import CommitDetailItem from './items/commit-detail-item';
import CommitPreviewItem from './items/commit-preview-item';
import GitTabItem from './items/git-tab-item';
import GithubTabItem from './items/github-tab-item';
import IssueishDetailItem, { SubTab } from './items/issueish-detail-item';
import ReviewsItem from './items/reviews-item';
import GitHubLoginModel from './models/github-login-model';
import GithubLoginModel from './models/github-login-model';
import StyleCalculator from './models/style-calculator';
import WorkdirCache from './models/workdir-cache';
import WorkdirContext from './models/workdir-context';
import WorkdirContextPool from './models/workdir-context-pool';
import { PACKAGE_NAME } from './package-config';
import Switchboard from './switchboard';

export class PackageDelegate {
  emitter = new Emitter();

  activated: boolean = false;
  savedState: Record<string, unknown> | null = null;

  /** The mounted app, if any. */
  app: AppApi | null = null;

  /** Called by the app as it mounts (with its API) and unmounts (`null`). */
  didMountApp(app: AppApi | null) {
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
  onWillActivate(
    callback: (
      savedState: Record<string, unknown> | null
    ) => unknown | Promise<unknown>
  ) {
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
  onWillDeactivate(callback: () => unknown) {
    return this.emitter.on('will-deactivate', callback);
  }

  /**
   * Register a callback to be notified when this package is matched up with a
   * `status-bar` provider.
   *
   * The callback receives the provider's {@link StatusBar} implementation.
   */
  onWillConsumeStatusBar(callback: (statusBar: StatusBar) => unknown) {
    return this.emitter.on('will-consume-status-bar', callback);
  }

  /** Emitted at the beginning of this package's activation phase. */
  willActivate(state: Record<string, unknown> | null) {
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
  willConsumeStatusBar(statusBar: StatusBar) {
    return this.emitter.emit('will-consume-status-bar', statusBar);
  }

  /**
   * Register a callback to be notified when the app updates its serialization
   * state.
   */
  onDidSetSerialization(
    callback: (serialized: Record<string, unknown> | null) => unknown
  ) {
    return this.emitter.on('did-set-serialization', callback);
  }

  /** Emitted when this package updates its serialization state. */
  didSetSerialization(serialized: Record<string, unknown> | null) {
    this.emitter.emit('did-set-serialization', serialized);
  }

  /**
   * Register a callback to be notified when a pane item was created via
   * deserialization.
   */
  onDidDeserializeItem(callback: () => unknown) {
    return this.emitter.on('did-deserialize-item', callback);
  }

  /** Emitted when this package deserializes a new stub item. */
  // TODO: Can this be batched? Maybe it should be debounced a little bit?
  didDeserializeItem() {
    this.emitter.emit('did-deserialize-item');
  }
}

type GithubPackageConstructorOptions = {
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
  confirm: any; // TEMP
  // confirm: typeof atom.confirm;
  getLoadSettings: typeof atom.getLoadSettings;
  currentWindow: ReturnType<typeof atom.getCurrentWindow>;
  configDirPath: string;
  loginModel?: GithubLoginModel;
};

export default class GithubPackage {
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
  confirm: typeof atom.confirm;
  getLoadSettings: typeof atom.getLoadSettings;
  currentWindow: ReturnType<typeof atom.getCurrentWindow>;
  configDirPath: string;
  loginModel?: GithubLoginModel;

  delegate = new PackageDelegate();
  activeContextQueue = new AsyncQueue();
  workdirCache = new WorkdirCache();
  switchboard = new Switchboard();
  subscriptions = new CompositeDisposable();

  configPath: string;
  styleCalculator: StyleCalculator;
  pipelineManager: ActionPipelineManager;
  guessedContext: WorkdirContext | null;
  activeContext: WorkdirContext;
  lockedContext: WorkdirContext | null;
  contextPool: WorkdirContextPool;

  element?: HTMLDivElement;
  statusBar?: StatusBar;

  gitTabItem?: GitTabItem | null;
  githubTabItem?: GithubTabItem | null;

  /** Whether to start with the Git and GitHub pane items already open. */
  startOpen = false;
  activated = false;
  rendered = false;

  /** The serialization state of the package. */
  serialized: Record<string, unknown> | null = null;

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
  }: GithubPackageConstructorOptions) {
    autobind(
      this,
      'consumeStatusBar',
      'createDockItemStub',
      'createPaneItem',
      'destroyGitTabItem',
      'destroyGithubTabItem'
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
    this.configPath = path.join(configDirPath, `${PACKAGE_NAME}.cson`);
    this.currentWindow = currentWindow;

    this.styleCalculator = new StyleCalculator(this.styles, this.config);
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

    this.pipelineManager = getRepoPipelineManager({
      confirm,
      notifications,
      workspace
    });

    this.guessedContext = WorkdirContext.guess(criteria, this.pipelineManager);
    this.activeContext = this.guessedContext;
    this.lockedContext = null;
    this.contextPool = new WorkdirContextPool({
      window,
      workspace,
      // TODO: Remove this?
      promptCallback: (_query) => {
        return Promise.reject(new Error('Not connected'));
        // TODO: We can't call into `RootController` like this; figure out what
        // we can do instead.
        // this.controller.openCredentialsDialog(query)
      },
      pipelineManager: this.pipelineManager
    });

    this.loginModel = loginModel ?? new GitHubLoginModel();
    this.subscriptions.add(
      this.delegate.onDidSetSerialization((serialized) => {
        this.serialized = serialized;
      })
    );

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
      this.subscriptions.add(
        new Disposable(() => {
          this.element?.remove();
          delete this.element;
        })
      );
    }

    render(
      () => (
        <AtomServicesProvider environment={atom}>
          <App
            getLoadSettings={this.getLoadSettings}
            configDirPath={this.configDirPath}
            loginModel={this.loginModel}
            delegate={this.delegate}
            // TODO: This doesn't exist. Was it a bug?
            // removeFilePatchItem={this.removeFilePatchItem}
          />
        </AtomServicesProvider>
      ),
      this.element
    );

    this.rendered = true;
  }

  rerender(callback = EMPTY_FUNCTION) {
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
    GitWorker.reset();
    // this.guessedContext?.destroy();
    // this.guessedContext = null;
    // await Yardstick.flush();
  }

  /** Service consumer method. */
  consumeStatusBar(statusBar: StatusBar) {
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
  createDockItemStub({ uri }: { uri: string }) {
    // Only remember the first item of each type.
    if (GitTabItem.matches(uri)) {
      const item = new GitTabItem(uri);
      this.gitTabItem ??= item;
      return item;
    }

    if (GithubTabItem.matches(uri)) {
      const item = new GithubTabItem(uri);
      this.githubTabItem ??= item;
      return item;
    }

    throw new Error(`Invalid dock item URI: ${uri}`);
  }

  createPaneItem({ uri, selectedTab }: { uri: string; selectedTab?: SubTab }) {
    // These two may close themselves once they have no changes to show (see
    // `useAutoCloseWhenEmpty`), and treat a restored item differently from
    // one the user just opened.
    if (ChangedFileItem.matches(uri)) {
      return Object.assign(new ChangedFileItem(uri), { wasRestored: true });
    }
    if (CommitPreviewItem.matches(uri)) {
      return Object.assign(new CommitPreviewItem(uri), { wasRestored: true });
    }
    if (CommitDetailItem.matches(uri)) return new CommitDetailItem(uri);
    if (IssueishDetailItem.matches(uri))
      return new IssueishDetailItem(uri, selectedTab);
    if (ReviewsItem.matches(uri)) return new ReviewsItem(uri);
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

  // initialize = async (projectPath: string) => {
  //   await fs.mkdir(projectPath);
  //
  //   const repository = this.contextPool.add(projectPath).getRepository();
  //   await repository.init();
  //   this.workdirCache.invalidate();
  //
  //   if (!this.project.contains(projectPath)) {
  //     this.project.addPath(projectPath);
  //   }
  //
  //   await this.refreshAtomGitRepository(projectPath);
  //   await this.scheduleActiveContextUpdate();
  // };

  // clone = async (
  //   remoteUrl: string,
  //   projectPath: string,
  //   sourceRemoteName: string = 'origin'
  // ) => {
  //   let context = this.contextPool.getContext(projectPath);
  //   let repository;
  //   if (context.isPresent()) {
  //     repository = context.getRepository();
  //     await repository.clone(remoteUrl, sourceRemoteName);
  //     repository.destroy();
  //   } else {
  //     repository = new Repository(projectPath, undefined, {
  //       pipelineManager: this.pipelineManager
  //     });
  //     // @ts-ignore
  //     await repository.clone(remoteUrl, sourceRemoteName);
  //   }
  //
  //   this.workdirCache.invalidate();
  //   this.project.addPath(projectPath);
  //
  //   await this.scheduleActiveContextUpdate();
  // };

  // TODO: Never used anywhere. Candidate for deletion.
  // getRepositoryForWorkdir(projectPath: string) {
  //   let loadingGuessRepo = Repository.loadingGuess({
  //     pipelineManager: this.pipelineManager
  //   });
  //   return this.guessedContext
  //     ? loadingGuessRepo
  //     : this.contextPool.getContext(projectPath).getRepository();
  // }

  // getActiveWorkdir() {
  //   return this.activeContext.getWorkingDirectory();
  // }
  //
  // getActiveRepository() {
  //   return this.activeContext.getRepository();
  // }
  //
  // getActiveResolutionProgress() {
  //   return this.activeContext.getResolutionProgress();
  // }
  //
  // getContextPool() {
  //   return this.contextPool;
  // }
  //
  // getSwitchboard() {
  //   return this.switchboard;
  // }

  // /**
  //  * Enqueue a request to modify the active context.
  //  *
  //  * options:
  //  *   usePath - Path of the context to use as the next context, if it is present in the pool.
  //  *   lock - True or false to lock the ultimately chosen context. Omit to preserve the current lock state.
  //  *
  //  * This method returns a Promise that resolves when the requested context update has completed. Note that it's
  //  * *possible* for the active context after resolution to differ from a requested `usePath`, if the workdir
  //  * containing `usePath` is no longer a viable option, such as if it belongs to a project that is no longer present.
  //  */
  // async scheduleActiveContextUpdate(
  //   options: { usePath?: string | undefined | null; lock?: boolean | null } = {}
  // ) {
  //   // @ts-ignore
  //   this.switchboard.didScheduleActiveContextUpdate();
  //   await this.activeContextQueue.push(
  //     this.updateActiveContext.bind(this, options),
  //     { parallel: false }
  //   );
  // }

  // /**
  //  * Derive the git working directory context that should be used for the package's git operations based on the current
  //  * state of the Atom workspace. In priority, this prefers:
  //  *
  //  * - When activating: the working directory that was active when the package was last serialized, if it still a viable
  //  *   option. (usePath)
  //  * - The working directory chosen by the user from the context tile on the git or GitHub tabs. (usePath)
  //  * - The working directory containing the path of the active pane item.
  //  * - A git working directory corresponding to "first" project, if any projects are open.
  //  * - The current context, unchanged, which may be a `NullWorkdirContext`.
  //  *
  //  * First updates the pool of resident contexts to match all git working directories that correspond to open
  //  * projects and pane items.
  //  */
  // async getNextContext(usePath: string | null | undefined = null) {
  //   // Internal utility function to normalize paths not contained within a git
  //   // working tree.
  //   const workdirForNonGitPath = async (sourcePath: string) => {
  //     const containingRoot = this.project
  //       .getDirectories()
  //       .find((root) => root.contains(sourcePath));
  //     if (containingRoot) {
  //       return containingRoot.getPath();
  //       /* istanbul ignore else */
  //     } else if (!(await fs.stat(sourcePath)).isDirectory()) {
  //       return path.dirname(sourcePath);
  //     } else {
  //       return sourcePath;
  //     }
  //   };
  //
  //   // Internal utility function to identify the working directory to use for
  //   // an arbitrary (file or directory) path.
  //   const workdirForPath = async (sourcePath: string) => {
  //     return (
  //       await Promise.all([
  //         this.workdirCache.find(sourcePath),
  //         workdirForNonGitPath(sourcePath)
  //       ])
  //     ).find(Boolean);
  //   };
  //
  //   // Identify paths that *could* contribute a git working directory to the pool. This is drawn from
  //   // the roots of open projects, the currently locked context if one is present, and the path of the
  //   // open workspace item.
  //   const candidatePaths = new Set<string>(this.project.getPaths());
  //   if (this.lockedContext) {
  //     const lockedRepo = this.lockedContext.getRepository();
  //     let lockedRepoWorkdirPath = lockedRepo?.getWorkingDirectoryPath();
  //     if (lockedRepo && lockedRepoWorkdirPath) {
  //       candidatePaths.add(lockedRepoWorkdirPath);
  //     }
  //   }
  //   const activeItemPath = pathForPaneItem(
  //     this.workspace.getCenter().getActivePaneItem()
  //   );
  //   if (activeItemPath) {
  //     candidatePaths.add(activeItemPath);
  //   }
  //
  //   let activeItemWorkdir: string | null = null;
  //   let firstProjectWorkdir: string | null = null;
  //
  //   // Convert the candidate paths into the set of viable git working directories, by means of a cached
  //   // `git rev-parse` call. Candidate paths that are not contained within a git working directory will
  //   // be preserved as-is within the pool, to allow users to initialize them.
  //   const workdirs = new Set<string>(
  //     await Promise.all(
  //       Array.from(candidatePaths, async (candidatePath: string) => {
  //         const workdir = await workdirForPath(candidatePath);
  //
  //         // Note the workdirs associated with the active pane item and the first open project so we can
  //         // prefer them later.
  //         if (candidatePath === activeItemPath && typeof workdir === 'string') {
  //           activeItemWorkdir = workdir;
  //         } else if (
  //           candidatePath === this.project.getPaths()[0] &&
  //           typeof workdir === 'string'
  //         ) {
  //           firstProjectWorkdir = workdir;
  //         }
  //
  //         return workdir;
  //       }).filter((workdir) => typeof workdir === 'string')
  //     )
  //   );
  //
  //   // Update pool with the identified projects.
  //   this.contextPool.set(workdirs);
  //
  //   // 1 - Explicitly requested workdir. This is either selected by the user from a context tile or
  //   //     deserialized from package state. Choose this context only if it still exists in the pool.
  //   if (usePath) {
  //     // Normalize usePath in a similar fashion to the way we do activeItemPath.
  //     let useWorkdir: string | undefined | null = usePath;
  //     if (usePath === activeItemPath) {
  //       useWorkdir = activeItemWorkdir;
  //     } else if (usePath === this.project.getPaths()[0]) {
  //       useWorkdir = firstProjectWorkdir;
  //     } else {
  //       useWorkdir = await workdirForPath(usePath);
  //     }
  //
  //     const stateContext = this.contextPool.getContext(useWorkdir);
  //     if (stateContext.isPresent()) {
  //       return stateContext;
  //     }
  //   }
  //
  //   // 2 - Use the currently locked context, if one is present.
  //   if (this.lockedContext) {
  //     return this.lockedContext;
  //   }
  //
  //   // 3 - Follow the active workspace pane item.
  //   if (activeItemWorkdir) {
  //     return this.contextPool.getContext(activeItemWorkdir);
  //   }
  //
  //   // 4 - The first open project.
  //   if (firstProjectWorkdir) {
  //     return this.contextPool.getContext(firstProjectWorkdir);
  //   }
  //
  //   // No projects. Revert to the absent context unless we've guessed that more projects are on the way.
  //   if (
  //     this.project.getPaths().length === 0 &&
  //     !this.activeContext.getRepository().isUndetermined()
  //   ) {
  //     return WorkdirContext.absent({ pipelineManager: this.pipelineManager });
  //   }
  //
  //   // It is only possible to reach here if there there was no preferred
  //   // directory, there are no project paths, and the the active context's
  //   // repository is not undetermined. Preserve the existing active context.
  //   return this.activeContext;
  // }
  //
  // /**
  //  * Modify the active context and re-render. Should only be done as part of
  //  * the context update queue; use {@link scheduleActiveContextUpdate} to do
  //  * this.
  //  *
  //  * @param nextActiveContext The context to make active next, as derived from
  //  *   the current workspace.
  //  * @param lock When `true`, will also set this context as the “locked” one
  //  *   and engage the context lock if it isn’t already engaged. When `false`,
  //  *   will clear any existing context lock. When `null` or `undefined`, will
  //  *   leave the lock in its existing state.
  //  */
  // setActiveContext(
  //   nextActiveContext: WorkdirContext,
  //   lock: boolean | null | undefined = undefined
  // ) {
  //   if (nextActiveContext !== this.activeContext) {
  //     if (this.activeContext === this.guessedContext) {
  //       this.guessedContext.destroy();
  //       this.guessedContext = null;
  //     }
  //     this.activeContext = nextActiveContext;
  //     if (lock === true) {
  //       this.lockedContext = this.activeContext;
  //     } else if (lock === false) {
  //       this.lockedContext = null;
  //     }
  //
  //     this.rerender(() => {
  //       // @ts-ignore
  //       this.switchboard.didFinishContextChangeRender();
  //       // @ts-ignore
  //       this.switchboard.didFinishActiveContextUpdate();
  //     });
  //   } else if (
  //     (lock === true || lock === false) &&
  //     lock !== (this.lockedContext !== null)
  //   ) {
  //     if (lock) {
  //       this.lockedContext = this.activeContext;
  //     } else {
  //       this.lockedContext = null;
  //     }
  //
  //     this.rerender(() => {
  //       // @ts-ignore
  //       this.switchboard.didFinishContextChangeRender();
  //       // @ts-ignore
  //       this.switchboard.didFinishActiveContextUpdate();
  //     });
  //   } else {
  //     // @ts-ignore
  //     this.switchboard.didFinishActiveContextUpdate();
  //   }
  // }

  // /**
  //  * Derive the next active context with {@link getNextContext}, then enact the
  //  * context change with {@link setActiveContext}.
  //  *
  //  * Options:
  //  *
  //  * * `usePath` - Path of the context to use as the next context, if it is
  //  *   present in the pool.
  //  * * `lock` - Whether to lock the ultimately chosen context. Omit to preserve
  //  *   the current lock state.
  //  */
  // async updateActiveContext({
  //   usePath,
  //   lock
  // }: { usePath?: string | null | undefined; lock?: boolean | null } = {}) {
  //   // @ts-ignore TODO: Fix types
  //   if (this.workspace.isDestroyed()) {
  //     return;
  //   }
  //
  //   // @ts-ignore
  //   this.switchboard.didBeginActiveContextUpdate();
  //
  //   const nextActiveContext = await this.getNextContext(usePath);
  //   this.setActiveContext(nextActiveContext, lock);
  // }

  // async refreshAtomGitRepository(workdir) {
  //   const directory = this.project.getDirectoryForProjectPath(workdir);
  //   if (!directory) {
  //     return;
  //   }
  //
  //   const atomGitRepo = await this.project.repositoryForDirectory(directory);
  //   if (atomGitRepo) {
  //     await atomGitRepo.refreshStatus();
  //   }
  // }
}
