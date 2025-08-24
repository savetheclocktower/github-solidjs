'use strict';

var eventKit = require('../../event-kit-C8-2dERA.js');
var lib_atom_atomTextEditor = require('../../helpers-DimZuspN.js');
var lib_models_conflicts_resolutionProgress = require('./conflicts/resolution-progress.js');
var lib_models_fileSystemChangeObserver = require('./file-system-change-observer.js');
var lib_models_repository = require('./repository.js');
var lib_models_workspaceChangeObserver = require('./workspace-change-observer.js');
require('atom');
require('../../_commonjsHelpers-Cfy8GtE8.js');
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
require('./event-logger.js');
require('../../index-CIp3_uWr.js');
require('electron');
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
require('./repository-states/too-large.js');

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
    lib_atom_atomTextEditor.autobind(this, 'repositoryChangedState');
    this.directory = directory;
    const {
      window: theWindow,
      workspace,
      promptCallback,
      pipelineManager
    } = options;
    this.repository = options[createRepoSym]?.() ?? new lib_models_repository(directory, undefined, {
      pipelineManager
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
