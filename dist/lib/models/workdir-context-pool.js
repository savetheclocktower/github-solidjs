'use strict';

var compareSets = require('../../compare-sets.js');
var eventKit = require('../../event-kit.js');
var lib_models_workdirContext = require('./workdir-context.js');
require('../../_commonjsHelpers.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('./author.js');
require('./conflicts/resolution-progress.js');
require('./file-system-change-observer.js');
require('./event-logger.js');
require('@electron/remote');
require('./repository.js');
require('../../index4.js');
require('../action-pipeline.js');
require('../../composite-git-strategy.js');
require('../async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../git-worker.js');
require('./command-config.js');
require('crypto');
require('./patch/file.js');
require('./branch-set.js');
require('./branch.js');
require('./commit.js');
require('./patch/builder.js');
require('../../console.js');
require('./patch/file-patch.js');
require('./patch/patch.js');
require('./patch/hunk.js');
require('./patch/region.js');
require('./patch/multi-file-patch.js');
require('./patch/patch-buffer.js');
require('./operation-states.js');
require('./remote-set.js');
require('./remote.js');
require('./endpoint.js');
require('./repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../../web.js');
require('../../solid.js');
require('../atom/octicon.js');
require('../../index2.js');
require('./repository-states/absent.js');
require('./repository-states/absent-guess.js');
require('./repository-states/loading.js');
require('./repository-states/loading-guess.js');
require('./repository-states/cloning.js');
require('./repository-states/destroyed.js');
require('./repository-states/empty.js');
require('./repository-states/initializing.js');
require('./repository-states/present.js');
require('../../discard-history.js');
require('./discard-history-stores.js');
require('./workspace-change-observer.js');
require('./repository-states/too-large.js');
require('./repository-states/untrusted-config.js');
require('./repository-states/untrusted.js');
require('./repository-states/untrusted-owner.js');

/**
 * Manage a `WorkdirContext` for each open directory.
 *
 * This is needed because a Pulsar project can have multiple roots, each of
 * which may have its own Git repository. For each such root, we find the
 * local repository and its corresponding remote (if one exists).
 */
class WorkdirContextPool {
  /**
   * Options will be passed to each `WorkdirContext` as it is created.
   */
  constructor(options) {
    this.emitter = new eventKit.eventKitExports.Emitter();
    this.contexts = new Map();
    this.options = options;
  }
  size() {
    return this.contexts.size;
  }
  /**
   * Access the context mapped to a known directory.
   */
  getContext(directory) {
    const {
      pipelineManager
    } = this.options;
    if (directory === null) return lib_models_workdirContext.absent({
      pipelineManager
    });
    return this.contexts.get(directory) || lib_models_workdirContext.absent({
      pipelineManager
    });
  }
  /**
   * Return a `WorkdirContext` whose `Repository` has at least one remote
   * configured to push to the named GitHub repository.
   *
   * Returns a null context if zero or more than one contexts match.
   */
  async getMatchingContext(host, owner, repo) {
    const matches = await Promise.all(this.withResidentContexts(async (_workdir, context) => {
      const match = await context.getRepository().hasGitHubRemote(host, owner, repo);
      return match ? context : null;
    }));
    let filtered = matches.filter(c => c !== null);
    return filtered.length === 1 ? filtered[0] : lib_models_workdirContext.absent({
      ...this.options
    });
  }
  add(directory, options = {}, silenceEmitter = false) {
    if (this.contexts.has(directory)) {
      return this.getContext(directory);
    }
    const context = new lib_models_workdirContext(directory, {
      ...this.options,
      ...options
    });
    this.contexts.set(directory, context);
    const disposable = context.subs;
    // Observe the context for these events and relay them to the
    // `WorkdirContextPool`.
    context.subs.add(context.onDidStartObserver(() => this.emitter.emit('did-start-observer', context)), context.onDidChangeWorkdirOrHead(() => this.emitter.emit('did-change-workdir-or-head', context)), context.onDidChangeRepositoryState(() => this.emitter.emit('did-change-repository-state', context)), context.onDidUpdateRepository(() => this.emitter.emit('did-update-repository', context)), context.onDidDestroyRepository(() => this.emitter.emit('did-destroy-repository', context)));
    // Propagate global cache invalidations across all resident contexts.
    disposable.add(context.getRepository().onDidGloballyInvalidate(spec => {
      this.withResidentContexts((_workdir, eachContext) => {
        if (eachContext !== context) {
          eachContext.getRepository().acceptInvalidation(spec);
        }
      });
    }));
    if (!silenceEmitter) {
      this.emitter.emit('did-change-contexts', {
        added: new Set([directory])
      });
    }
    return context;
  }
  replace(directory, options = {}, silenceEmitter = false) {
    this.remove(directory, true);
    this.add(directory, options, true);
    if (!silenceEmitter) {
      this.emitter.emit('did-change-contexts', {
        altered: new Set([directory])
      });
    }
  }
  remove(directory, silenceEmitter = false) {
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
  set(directories, options = {}) {
    const previous = new Set(this.contexts.keys());
    const {
      added,
      removed
    } = compareSets.compareSets(previous, directories);
    for (const directory of added) {
      this.add(directory, options, true);
    }
    for (const directory of removed) {
      this.remove(directory, true);
    }
    if (added.size !== 0 || removed.size !== 0) {
      this.emitter.emit('did-change-contexts', {
        added,
        removed
      });
    }
  }
  getCurrentWorkDirs() {
    return Array.from(this.contexts.keys());
  }
  withResidentContexts(callback) {
    const results = [];
    for (const [workdir, context] of this.contexts) {
      results.push(callback(workdir, context));
    }
    return results;
  }
  onDidChangePoolContexts(callback) {
    return this.emitter.on('did-change-contexts', callback);
  }
  onDidStartObserver(callback) {
    return this.emitter.on('did-start-observer', callback);
  }
  onDidChangeWorkdirOrHead(callback) {
    return this.emitter.on('did-change-workdir-or-head', callback);
  }
  onDidChangeRepositoryState(callback) {
    return this.emitter.on('did-change-repository-state', callback);
  }
  onDidUpdateRepository(callback) {
    return this.emitter.on('did-update-repository', callback);
  }
  onDidDestroyRepository(callback) {
    return this.emitter.on('did-destroy-repository', callback);
  }
  clear() {
    const workdirs = new Set();
    this.withResidentContexts(workdir => {
      this.remove(workdir, true);
      workdirs.add(workdir);
    });
    lib_models_workdirContext.destroyAbsent();
    if (workdirs.size !== 0) {
      this.emitter.emit('did-change-contexts', {
        removed: workdirs
      });
    }
  }
}

module.exports = WorkdirContextPool;
