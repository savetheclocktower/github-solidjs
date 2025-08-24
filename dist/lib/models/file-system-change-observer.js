'use strict';

var atom = require('atom');
var eventKit = require('../../event-kit-C8-2dERA.js');
var path = require('path');
var lib_models_eventLogger = require('./event-logger.js');
require('../../index-CIp3_uWr.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('electron');

class FileSystemChangeObserver {
  constructor(repository) {
    this.emitter = new eventKit.eventKitExports.Emitter();
    this.logger = new lib_models_eventLogger('fs watcher');
    this.started = false;
    this.repository = repository;
  }
  async start() {
    await this.watchRepository();
    this.started = true;
    return this;
  }
  async destroy() {
    this.started = false;
    this.emitter.dispose();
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
  // TODO: Fix because of recursion ban on `core.ignoredNames` items (like
  // `.git`).
  async watchRepository() {
    const allPaths = event => {
      const ps = [event.path];
      if (isRenameChange(event)) {
        ps.push(event.oldPath);
      }
      return ps;
    };
    const isNonGitFile = event => allPaths(event).some(eventPath => !eventPath.split(path.sep).includes('.git'));
    const isWatchedGitFile = event => allPaths(event).some(eventPath => {
      return ['config', 'index', 'HEAD', 'MERGE_HEAD'].includes(path.basename(eventPath)) || path.dirname(eventPath).includes(path.join('.git', 'refs'));
    });
    const handleEvents = events => {
      const filteredEvents = events.filter(e => isNonGitFile(e) || isWatchedGitFile(e));
      if (filteredEvents.length) {
        this.logger.showEvents(filteredEvents);
        this.didChange(filteredEvents);
        const workdirOrHeadEvent = filteredEvents.find(event => {
          return allPaths(event).every(eventPath => !['config', 'index'].includes(path.basename(eventPath)));
        });
        if (workdirOrHeadEvent) {
          this.logger.showWorkdirOrHeadEvents();
          this.didChangeWorkdirOrHead();
        }
      }
    };
    let workdir = this.repository.getWorkingDirectoryPath();
    if (!workdir) {
      throw new Error('No working directory for repository');
    }
    this.currentFileWatcher = await atom.watchPath(workdir, {}, handleEvents);
    this.logger.showStarted(workdir, 'Atom watchPath');
  }
  stopCurrentFileWatcher() {
    if (this.currentFileWatcher) {
      this.currentFileWatcher.dispose();
      this.logger.showStopped();
    }
    return Promise.resolve();
  }
}
function isRenameChange(change) {
  return 'oldPath' in change && typeof change.oldPath === 'string';
}

module.exports = FileSystemChangeObserver;
