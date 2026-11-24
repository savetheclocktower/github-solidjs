import compareSets from 'compare-sets';
import { Emitter } from 'event-kit';

import WorkdirContext, { WorkdirContextOptions } from './workdir-context';

export type DidChangeContextEvent = {
  added?: Set<string>;
  altered?: Set<string>;
  removed?: Set<string>;
};

export type DidChangeContextsEvent = {
  added?: Set<string>;
  removed?: Set<string>;
  altered?: Set<string>;
};

/**
 * Manage a `WorkdirContext` for each open directory.
 *
 * This is needed because a Pulsar project can have multiple roots, each of
 * which may have its own Git repository. For each such root, we find the
 * local repository and its corresponding remote (if one exists).
 */
export default class WorkdirContextPool {
  options: WorkdirContextOptions;
  emitter = new Emitter();
  contexts = new Map<string, WorkdirContext>();

  /**
   * Options will be passed to each `WorkdirContext` as it is created.
   */
  constructor(options: WorkdirContextOptions) {
    this.options = options;
  }

  size() {
    return this.contexts.size;
  }

  /**
   * Access the context mapped to a known directory.
   */
  getContext(directory: string | null) {
    const { pipelineManager } = this.options;
    if (directory === null) return WorkdirContext.absent({ pipelineManager });
    return (
      this.contexts.get(directory) || WorkdirContext.absent({ pipelineManager })
    );
  }

  /**
   * Return a `WorkdirContext` whose `Repository` has at least one remote
   * configured to push to the named GitHub repository.
   *
   * Returns a null context if zero or more than one contexts match.
   */
  async getMatchingContext(host: string, owner: string, repo: string) {
    const matches = await Promise.all(
      this.withResidentContexts(async (_workdir, context) => {
        const match = await context
          .getRepository()
          .hasGitHubRemote(host, owner, repo);
        return match ? context : null;
      })
    );
    const filtered = matches.filter(Boolean);

    return filtered.length === 1
      ? filtered[0]
      : WorkdirContext.absent({ ...this.options });
  }

  add(
    directory: string,
    options: WorkdirContextOptions = {},
    silenceEmitter = false
  ) {
    console.log(
      '[WorkdirContextPool] add:',
      directory,
      options,
      silenceEmitter
    );
    if (this.contexts.has(directory)) {
      return this.getContext(directory);
    }

    const context = new WorkdirContext(directory, {
      ...this.options,
      ...options
    });
    this.contexts.set(directory, context);

    const disposable = context.subs;

    // Observe the context for these events and relay them to the
    // `WorkdirContextPool`.
    context.subs.add(
      context.onDidStartObserver(() =>
        this.emitter.emit('did-start-observer', context)
      ),
      context.onDidChangeWorkdirOrHead(() =>
        this.emitter.emit('did-change-workdir-or-head', context)
      ),
      context.onDidChangeRepositoryState(() =>
        this.emitter.emit('did-change-repository-state', context)
      ),
      context.onDidUpdateRepository(() =>
        this.emitter.emit('did-update-repository', context)
      ),
      context.onDidDestroyRepository(() =>
        this.emitter.emit('did-destroy-repository', context)
      )
    );

    // Propagate global cache invalidations across all resident contexts.
    disposable.add(
      context.getRepository().onDidGloballyInvalidate((spec) => {
        this.withResidentContexts((_workdir, eachContext) => {
          if (eachContext !== context) {
            eachContext.getRepository().acceptInvalidation(spec);
          }
        });
      })
    );

    if (!silenceEmitter) {
      this.emitter.emit('did-change-contexts', { added: new Set([directory]) });
    }

    return context;
  }

  replace(
    directory: string,
    options: WorkdirContextOptions = {},
    silenceEmitter: boolean = false
  ) {
    this.remove(directory, true);
    this.add(directory, options, true);

    if (!silenceEmitter) {
      this.emitter.emit('did-change-contexts', {
        altered: new Set([directory])
      });
    }
  }

  remove(directory: string, silenceEmitter = false) {
    const existing = this.contexts.get(directory);
    this.contexts.delete(directory);

    if (existing) {
      existing.destroy();

      if (!silenceEmitter) {
        this.emitter.emit('did-change-contexts', {
          removed: new Set([directory])
        });
      }
    }
  }

  set(directories: Set<string>, options = {}) {
    const previous = new Set(this.contexts.keys());
    const { added, removed } = compareSets(previous, directories);

    for (const directory of added) {
      this.add(directory, options, true);
    }
    for (const directory of removed) {
      this.remove(directory, true);
    }

    if (added.size !== 0 || removed.size !== 0) {
      this.emitter.emit('did-change-contexts', { added, removed });
    }
  }

  getCurrentWorkDirs() {
    return Array.from(this.contexts.keys());
  }

  withResidentContexts<TReturnValue>(
    callback: (workdir: string, context: WorkdirContext) => TReturnValue
  ): TReturnValue[] {
    const results = [];
    for (const [workdir, context] of this.contexts) {
      results.push(callback(workdir, context));
    }
    return results;
  }

  onDidChangePoolContexts(
    callback: (event: DidChangeContextsEvent) => unknown
  ) {
    return this.emitter.on('did-change-contexts', callback);
  }

  onDidStartObserver(callback: (context: WorkdirContext) => unknown) {
    return this.emitter.on('did-start-observer', callback);
  }

  onDidChangeWorkdirOrHead(callback: (context: WorkdirContext) => unknown) {
    return this.emitter.on('did-change-workdir-or-head', callback);
  }

  onDidChangeRepositoryState(callback: (context: WorkdirContext) => unknown) {
    return this.emitter.on('did-change-repository-state', callback);
  }

  onDidUpdateRepository(callback: (context: WorkdirContext) => unknown) {
    return this.emitter.on('did-update-repository', callback);
  }

  onDidDestroyRepository(callback: (context: WorkdirContext) => unknown) {
    return this.emitter.on('did-destroy-repository', callback);
  }

  clear() {
    const workdirs = new Set();

    this.withResidentContexts((workdir) => {
      this.remove(workdir, true);
      workdirs.add(workdir);
    });

    WorkdirContext.destroyAbsent();

    if (workdirs.size !== 0) {
      this.emitter.emit('did-change-contexts', { removed: workdirs });
    }
  }
}
