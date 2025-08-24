'use strict';

var compareSets = require('../../compare-sets-DSk7FK18.js');
var eventKit = require('../../event-kit-C8-2dERA.js');
var lib_models_workdirContext = require('./workdir-context.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../helpers-DimZuspN.js');
require('atom');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../solid-z-Hc6QoT.js');
require('../atom/pane-item.js');
require('../../web-A_fTijwr.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../views/loading-view.js');
require('./author.js');
require('../../index-Br9Te2i6.js');
require('../atom/commands.js');
require('../atom/octicon.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../items/commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('../views/observe-model.js');
require('./model-observer.js');
require('../controllers/commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../items/issueish-detail-item.js');
require('./patch/file.js');
require('./patch/patch-buffer.js');
require('./conflicts/resolution-progress.js');
require('./file-system-change-observer.js');
require('./event-logger.js');
require('../../index-CIp3_uWr.js');
require('electron');
require('./repository.js');
require('../action-pipeline.js');
require('../../git-shell-out-strategy-Chrx3bGS.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../views/git-timings-view.js');
require('../worker-manager.js');
require('querystring');
require('./branch-set.js');
require('./branch.js');
require('./commit.js');
require('./patch/builder.js');
require('./patch/file-patch.js');
require('./patch/patch.js');
require('./patch/hunk.js');
require('./patch/region.js');
require('./patch/multi-file-patch.js');
require('./operation-states.js');
require('./remote-set.js');
require('./remote.js');
require('./endpoint.js');
require('./repository-states/cache/keys.js');
require('./repository-states/loading.js');
require('./repository-states/loading-guess.js');
require('./repository-states/absent.js');
require('./repository-states/absent-guess.js');
require('./repository-states/cloning.js');
require('./repository-states/destroyed.js');
require('./repository-states/empty.js');
require('./repository-states/initializing.js');
require('./repository-states/present.js');
require('./discard-history.js');
require('./discard-history-stores.js');
require('./workspace-change-observer.js');
require('./repository-states/too-large.js');

/**
 * Manage a `WorkdirContext` for each open directory.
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
    const filtered = matches.filter(Boolean);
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
