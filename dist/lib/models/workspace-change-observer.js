'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var atom = require('atom');
var eventKit = require('../../event-kit.js');
var path = require('path');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_models_eventLogger = require('./event-logger.js');
require('electron');
require('querystring');
require('../../_commonjsHelpers.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../../solid.js');
require('../atom/pane-item.js');
require('../../web.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../views/loading-view.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('net');
require('./author.js');
require('./patch/file.js');
require('./branch.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('./patch/patch.js');
require('./patch/hunk.js');
require('./patch/region.js');
require('./patch/multi-file-patch.js');
require('./patch/patch-buffer.js');
require('./operation-states.js');
require('./remote.js');
require('./endpoint.js');
require('./repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./model-observer.js');

const FOCUS = Symbol('focus');
class WorkspaceChangeObserver {
  constructor(window, workspace, repository) {
    this.emitter = new eventKit.eventKitExports.Emitter();
    this.observedBuffers = new WeakSet();
    this.disposables = new eventKit.eventKitExports.CompositeDisposable();
    this.logger = new lib_models_eventLogger('workspace watcher');
    this.started = false;
    this.currentFileWatcher = null;
    lib_gitPromptServer.autobind(this, 'observeTextEditor');
    this.window = window;
    this.repository = repository;
    this.workspace = workspace;
  }
  async start() {
    const focusHandler = _event => {
      if (this.repository) {
        this.logger.showFocusEvent();
        this.didChange([{
          special: FOCUS
        }]);
      }
    };
    this.window.addEventListener('focus', focusHandler);
    this.disposables.add(this.workspace.observeTextEditors(this.observeTextEditor), new eventKit.eventKitExports.Disposable(() => this.window.removeEventListener('focus', focusHandler)));
    await this.watchActiveRepositoryGitDirectory();
    this.started = true;
    return this;
  }
  async destroy() {
    this.started = false;
    this.observedBuffers = new WeakSet();
    this.emitter.dispose();
    this.disposables.dispose();
    await this.stopCurrentFileWatcher();
  }
  isStarted() {
    return this.started;
  }
  didChange(payload) {
    this.emitter.emit('did-change', payload);
  }
  didChangeWorkdirOrHead() {
    this.emitter.emit('did-change-workdir-or-head');
  }
  onDidChange(callback) {
    return this.emitter.on('did-change', callback);
  }
  onDidChangeWorkdirOrHead(callback) {
    return this.emitter.on('did-change-workdir-or-head', callback);
  }
  getRepository() {
    return this.repository;
  }
  async watchActiveRepositoryGitDirectory() {
    const repository = this.getRepository();
    const gitDirectoryPath = repository.getGitDirectoryPath();
    if (!gitDirectoryPath) {
      console.error('[github] Could not retrieve a directory for the active repository; exiting');
      return;
    }
    const basenamesOfInterest = ['config', 'index', 'HEAD', 'MERGE_HEAD'];
    const workdirOrHeadBasenames = ['config', 'index'];
    const eventPaths = change => {
      const ps = [change.path];
      if (isRenameChange(change)) {
        ps.push(change.oldPath);
      }
      return ps;
    };
    const acceptEvent = event => {
      return eventPaths(event).some(eventPath => {
        return basenamesOfInterest.includes(path.basename(eventPath)) || path.dirname(eventPath).includes(path.join('.git', 'refs'));
      });
    };
    const isWorkdirOrHeadEvent = event => {
      return eventPaths(event).some(eventPath => workdirOrHeadBasenames.includes(path.basename(eventPath)));
    };
    this.currentFileWatcher = await atom.watchPath(gitDirectoryPath, {}, events => {
      const filteredEvents = events.filter(acceptEvent);
      if (filteredEvents.length) {
        this.logger.showEvents(filteredEvents);
        this.didChange(filteredEvents);
        if (filteredEvents.some(isWorkdirOrHeadEvent)) {
          this.logger.showWorkdirOrHeadEvents();
          this.didChangeWorkdirOrHead();
        }
      }
    });
    this.currentFileWatcher.onDidError(error => {
      const workingDirectory = repository.getWorkingDirectoryPath();
      // eslint-disable-next-line no-console
      console.warn(`Error in WorkspaceChangeObserver in ${workingDirectory}:`, error);
      this.stopCurrentFileWatcher();
    });
    this.logger.showStarted(gitDirectoryPath, 'workspace emulated');
  }
  stopCurrentFileWatcher() {
    if (this.currentFileWatcher) {
      this.currentFileWatcher.dispose();
      this.currentFileWatcher = null;
      this.logger.showStopped();
    }
    return Promise.resolve();
  }
  activeRepositoryContainsPath(filePath) {
    if (filePath === undefined) return false;
    const repository = this.getRepository();
    if (filePath && repository) {
      let workdir = repository.getWorkingDirectoryPath();
      if (!workdir) return false;
      return filePath.includes(workdir);
    } else {
      return false;
    }
  }
  observeTextEditor(editor) {
    const buffer = editor.getBuffer();
    if (!this.observedBuffers.has(buffer)) {
      let lastPath = buffer.getPath();
      const didChange = () => {
        const currentPath = buffer.getPath();
        const events = currentPath === lastPath ? [{
          action: 'modified',
          path: currentPath
        }] : [{
          action: 'renamed',
          path: currentPath,
          oldPath: lastPath
        }];
        lastPath = currentPath;
        // TODO: Fix.
        this.logger.showEvents(events);
        this.didChange(events);
      };
      this.observedBuffers.add(buffer);
      const disposables = new eventKit.eventKitExports.CompositeDisposable(buffer.onDidSave(() => {
        if (this.activeRepositoryContainsPath(buffer.getPath())) {
          didChange();
        }
      }), buffer.onDidReload(() => {
        if (this.activeRepositoryContainsPath(buffer.getPath())) {
          didChange();
        }
      }), buffer.onDidDestroy(() => {
        if (this.activeRepositoryContainsPath(buffer.getPath())) {
          didChange();
        }
        disposables.dispose();
      }));
      this.disposables.add(disposables);
    }
  }
}
function isRenameChange(change) {
  return 'oldPath' in change && typeof change.oldPath === 'string';
}

exports.FOCUS = FOCUS;
exports.default = WorkspaceChangeObserver;
