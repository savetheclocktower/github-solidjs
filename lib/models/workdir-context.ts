import { Workspace } from 'atom';
import { CompositeDisposable, Emitter } from 'event-kit';

import ActionPipelineManager from '../action-pipeline';
import { PromptCallback } from '../git-prompt-server';
import { autobind } from '../helpers';

import ResolutionProgress from './conflicts/resolution-progress';
import FileSystemChangeObserver from './file-system-change-observer';
import Repository from './repository';
import RepositoryState from './repository-states/state';
import type TrustedRepositoryStore from './trusted-repository-store';
import WorkspaceChangeObserver from './workspace-change-observer';

const createRepoSym = Symbol('createRepo');

let absentWorkdirContext: AbsentWorkdirContext | null = null;

export type WorkdirContextOptions = Partial<{
  window: Window;
  workspace: Workspace;
  pipelineManager: ActionPipelineManager;
  trustStore: TrustedRepositoryStore;
  promptCallback: PromptCallback;
  [createRepoSym]: () => Repository;
}>;

/**
 * Bundle of model objects associated with a git working directory.
 *
 * Provides synchronous access to each model in the form of a getter method
 * that returns the model or `null` if it has not yet been initialized, and
 * asynchronous access in the form of a promise generation method that will
 * resolve once the model is available. Initializes the platform-appropriate
 * change observer and proxies select filesystem change events.
 */
export default class WorkdirContext {
  directory: string | null;
  repository: Repository;
  destroyed = false;
  emitter = new Emitter();
  subs: CompositeDisposable;

  observer: WorkspaceChangeObserver | FileSystemChangeObserver;
  resolutionProgress: ResolutionProgress;

  /**
   * Available options:
   *
   * * `window`: Browser window global, used on Linux by the
   *   `WorkspaceChangeObserver`.
   * * `workspace`: Atom's workspace singleton, used on Linux by the
   *   `WorkspaceChangeObserver`.
   * * `promptCallback`: Callback used to collect information interactively
   *   through Atom.
   */
  constructor(directory: string | null, options: WorkdirContextOptions = {}) {
    console.warn('[WorkdirContext] new', directory, options);
    autobind(this, 'repositoryChangedState');

    this.directory = directory;

    const {
      window: theWindow,
      workspace,
      promptCallback,
      pipelineManager,
      trustStore
    } = options;

    this.repository =
      options[createRepoSym]?.() ??
      new Repository(directory, undefined, { pipelineManager, trustStore });

    this.subs = new CompositeDisposable();

    this.observer =
      this.useWorkspaceChangeObserver() && theWindow && workspace
        ? new WorkspaceChangeObserver(theWindow, workspace, this.repository)
        : new FileSystemChangeObserver(this.repository);

    this.resolutionProgress = new ResolutionProgress();

    if (promptCallback) {
      this.repository.setPromptCallback(promptCallback);
    }

    // Wire up event forwarding among models.
    this.subs.add(
      this.repository.onDidChangeState(this.repositoryChangedState),

      this.observer.onDidChange((events) => {
        this.repository.observeFilesystemChange(events);
      }),

      this.observer.onDidChangeWorkdirOrHead(() =>
        this.emitter.emit('did-change-workdir-or-head')
      )
    );

    // If a pre-loaded Repository was provided, broadcast an initial state
    // change event.
    this.repositoryChangedState({
      from: null,
      to: this.repository.state ?? null
    });
  }

  static absent(options: WorkdirContextOptions = {}) {
    if (!absentWorkdirContext) {
      absentWorkdirContext = new AbsentWorkdirContext(options);
    }
    return absentWorkdirContext;
  }

  static destroyAbsent() {
    if (absentWorkdirContext) {
      absentWorkdirContext.destroy();
      absentWorkdirContext = null;
    }
  }

  static guess(
    options: { projectPathCount?: number; initPathCount?: number } = {},
    pipelineManager?: ActionPipelineManager
  ) {
    const projectPathCount = options.projectPathCount || 0;
    const initPathCount = options.initPathCount || 0;

    const createRepo =
      projectPathCount === 1 || (projectPathCount === 0 && initPathCount === 1)
        ? () => Repository.loadingGuess({ pipelineManager })
        : () => Repository.absentGuess({ pipelineManager });

    return new WorkdirContext(null, { [createRepoSym]: createRepo });
  }

  /**
   * Respond to changes in `Repository` state. Load resolution progress and
   * start the change observer when it becomes present. Stop the change
   * observer when it is destroyed. Re-broadcast the event to context
   * subscribers regardless.
   *
   * The `ResolutionProgress` will be loaded before the change event is
   * re-broadcast, but change observer modifications will not be complete.
   */
  repositoryChangedState(payload: {
    from: RepositoryState | null;
    to: RepositoryState | null;
  }) {
    if (this.destroyed) {
      return;
    }

    if (this.repository.isPresent()) {
      this.observer.start().then(() => this.emitter.emit('did-start-observer'));
    } else if (this.repository.isDestroyed()) {
      this.emitter.emit('did-destroy-repository');

      this.observer.destroy();
    }

    this.emitter.emit('did-change-repository-state', payload);
  }

  isPresent() {
    return true;
  }

  isDestroyed() {
    return this.destroyed;
  }

  useWorkspaceChangeObserver() {
    return (
      !!process.env.ATOM_GITHUB_WORKSPACE_OBSERVER ||
      process.platform === 'linux'
    );
  }

  // Event subscriptions

  onDidStartObserver(callback: () => unknown) {
    return this.emitter.on('did-start-observer', callback);
  }

  onDidChangeWorkdirOrHead(callback: () => unknown) {
    return this.emitter.on('did-change-workdir-or-head', callback);
  }

  onDidChangeRepositoryState(
    callback: (event: { from: RepositoryState; to: RepositoryState }) => unknown
  ) {
    return this.emitter.on('did-change-repository-state', callback);
  }

  onDidUpdateRepository(callback: (context: WorkdirContext) => unknown) {
    return this.emitter.on('did-update-repository', callback);
  }

  onDidDestroyRepository(callback: () => unknown) {
    return this.emitter.on('did-destroy-repository', callback);
  }

  /**
   * Return a `Promise` that will resolve the next time that a `Repository`
   * transitions to the requested state. Most useful for test cases; most
   * callers should prefer subscribing to `onDidChangeRepositoryState`.
   */
  getRepositoryStatePromise(stateName: string) {
    return new Promise<void>((resolve) => {
      const sub = this.onDidChangeRepositoryState(() => {
        if (this.repository.isInState(stateName)) {
          resolve();
          sub.dispose();
        }
      });
    });
  }

  /**
   * Return a `Promise` that will resolve the next time that a `ChangeObserver`
   * successfully starts.
   *
   * Most useful for test cases.
   */
  getObserverStartedPromise() {
    return new Promise<void>((resolve) => {
      const sub = this.onDidStartObserver(() => {
        resolve();
        sub.dispose();
      });
    });
  }

  getWorkingDirectory() {
    return this.directory;
  }

  getRepository() {
    return this.repository;
  }

  getChangeObserver() {
    return this.observer;
  }

  getResolutionProgress() {
    return this.resolutionProgress;
  }

  /**
   * Cleanly destroy any models that need to be cleaned, including stopping the
   * filesystem watcher.
   */
  async destroy() {
    if (this.destroyed) {
      return;
    }
    this.destroyed = true;

    this.subs.dispose();
    this.repository.destroy();
    this.emitter.dispose();

    await this.observer.destroy();
  }
}

class AbsentWorkdirContext extends WorkdirContext {
  constructor(options: WorkdirContextOptions = {}) {
    super(null, {
      [createRepoSym]: () => Repository.absent(options)
    });
  }

  isPresent() {
    return false;
  }
}
