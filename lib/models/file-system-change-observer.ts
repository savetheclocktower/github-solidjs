import {
  FilesystemChange,
  FilesystemChangeEvent,
  FilesystemChangeRename,
  PathWatcher,
  watchPath
} from 'atom';
import { Emitter } from 'event-kit';
import path from 'path';

import EventLogger from './event-logger';
import Repository from './repository';

export default class FileSystemChangeObserver {
  repository: Repository;

  emitter = new Emitter();
  logger = new EventLogger('fs watcher');
  started: boolean = false;

  currentFileWatcher?: PathWatcher;

  constructor(repository: Repository) {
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

  didChange(payload: FilesystemChangeEvent) {
    this.emitter.emit('did-change', payload);
  }

  didChangeWorkdirOrHead() {
    this.emitter.emit('did-change-workdir-or-head');
  }

  onDidChange(callback: (events: FilesystemChangeEvent) => unknown) {
    return this.emitter.on('did-change', callback);
  }

  onDidChangeWorkdirOrHead(callback: () => unknown) {
    return this.emitter.on('did-change-workdir-or-head', callback);
  }

  getRepository() {
    return this.repository;
  }

  // TODO: Fix because of recursion ban on `core.ignoredNames` items (like
  // `.git`).
  async watchRepository() {
    const allPaths = (event: FilesystemChange) => {
      const ps = [event.path];
      if (isRenameChange(event)) {
        ps.push(event.oldPath);
      }
      return ps;
    };

    const isNonGitFile = (event: FilesystemChange) =>
      allPaths(event).some(
        (eventPath) => !eventPath.split(path.sep).includes('.git')
      );

    const isWatchedGitFile = (event: FilesystemChange) =>
      allPaths(event).some((eventPath) => {
        return (
          ['config', 'index', 'HEAD', 'MERGE_HEAD'].includes(
            path.basename(eventPath)
          ) || path.dirname(eventPath).includes(path.join('.git', 'refs'))
        );
      });

    const handleEvents = (events: FilesystemChangeEvent) => {
      const filteredEvents = events.filter(
        (e) => isNonGitFile(e) || isWatchedGitFile(e)
      );
      if (filteredEvents.length) {
        this.logger.showEvents(filteredEvents);
        this.didChange(filteredEvents);
        const workdirOrHeadEvent = filteredEvents.find((event) => {
          return allPaths(event).every(
            (eventPath) =>
              !['config', 'index'].includes(path.basename(eventPath))
          );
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

    this.currentFileWatcher = await watchPath(workdir, {}, handleEvents);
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

function isRenameChange(change: any): change is FilesystemChangeRename {
  return 'oldPath' in change && typeof change.oldPath === 'string';
}
