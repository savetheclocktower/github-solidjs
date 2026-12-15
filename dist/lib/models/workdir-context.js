'use strict';

var eventKit = require('../../event-kit.js');
var lib_helpers = require('../../helpers.js');
var lib_models_conflicts_resolutionProgress = require('./conflicts/resolution-progress.js');
var lib_models_fileSystemChangeObserver = require('./file-system-change-observer.js');
var lib_models_repository = require('./repository.js');
var lib_models_workspaceChangeObserver = require('./workspace-change-observer.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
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
require('./event-logger.js');
require('@electron/remote');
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
require('./repository-states/too-large.js');
require('./repository-states/untrusted-config.js');
require('./repository-states/untrusted.js');
require('./repository-states/untrusted-owner.js');

const createRepoSym = Symbol('createRepo');
let absentWorkdirContext = null;
/**
 * Bundle of model objects associated with a git working directory.
 *
 * Provides synchronous access to each model in the form of a getter method
 * that returns the model or `null` if it has not yet been initialized, and
 * asynchronous access in the form of a promise generation method that will
 * resolve once the model is available. Initializes the platform-appropriate
 * change observer and proxies select filesystem change events.
 */
class WorkdirContext {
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
  constructor(directory, options = {}) {
    this.destroyed = false;
    this.emitter = new eventKit.eventKitExports.Emitter();
    console.warn('[WorkdirContext] new', directory, options);
    lib_helpers.autobind(this, 'repositoryChangedState');
    this.directory = directory;
    const {
      window: theWindow,
      workspace,
      promptCallback,
      pipelineManager,
      trustStore
    } = options;
    this.repository = options[createRepoSym]?.() ?? new lib_models_repository(directory, undefined, {
      pipelineManager,
      trustStore
    });
    this.subs = new eventKit.eventKitExports.CompositeDisposable();
    this.observer = this.useWorkspaceChangeObserver() && theWindow && workspace ? new lib_models_workspaceChangeObserver.default(theWindow, workspace, this.repository) : new lib_models_fileSystemChangeObserver(this.repository);
    this.resolutionProgress = new lib_models_conflicts_resolutionProgress();
    if (promptCallback) {
      this.repository.setPromptCallback(promptCallback);
    }
    // Wire up event forwarding among models.
    this.subs.add(this.repository.onDidChangeState(this.repositoryChangedState), this.observer.onDidChange(events => {
      this.repository.observeFilesystemChange(events);
    }), this.observer.onDidChangeWorkdirOrHead(() => this.emitter.emit('did-change-workdir-or-head')));
    // If a pre-loaded Repository was provided, broadcast an initial state
    // change event.
    this.repositoryChangedState({
      from: null,
      to: this.repository.state ?? null
    });
  }
  static absent(options = {}) {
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
  static guess(options = {}, pipelineManager) {
    const projectPathCount = options.projectPathCount || 0;
    const initPathCount = options.initPathCount || 0;
    const createRepo = projectPathCount === 1 || projectPathCount === 0 && initPathCount === 1 ? () => lib_models_repository.loadingGuess({
      pipelineManager
    }) : () => lib_models_repository.absentGuess({
      pipelineManager
    });
    return new WorkdirContext(null, {
      [createRepoSym]: createRepo
    });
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
  repositoryChangedState(payload) {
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
    return !!process.env.ATOM_GITHUB_WORKSPACE_OBSERVER || process.platform === 'linux';
  }
  // Event subscriptions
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
  /**
   * Return a `Promise` that will resolve the next time that a `Repository`
   * transitions to the requested state. Most useful for test cases; most
   * callers should prefer subscribing to `onDidChangeRepositoryState`.
   */
  getRepositoryStatePromise(stateName) {
    return new Promise(resolve => {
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
    return new Promise(resolve => {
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
  constructor(options = {}) {
    super(null, {
      [createRepoSym]: () => lib_models_repository.absent(options)
    });
  }
  isPresent() {
    return false;
  }
}

module.exports = WorkdirContext;
