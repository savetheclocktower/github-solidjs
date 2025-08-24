import {
  FilesystemChange,
  FilesystemChangeEvent,
  FilesystemChangeRename,
  PathWatcher,
  TextBuffer,
  TextEditor,
  Workspace,
  watchPath
} from 'atom';
import { CompositeDisposable, Disposable, Emitter } from 'event-kit';
import path from 'path';

import { autobind } from '../helpers';

import EventLogger from './event-logger';
import Repository from './repository';

export const FOCUS = Symbol('focus');

export default class WorkspaceChangeObserver {
  window: Window;
  repository: Repository;
  workspace: Workspace;

  emitter = new Emitter();
  observedBuffers = new WeakSet<TextBuffer>();

  disposables = new CompositeDisposable();

  logger = new EventLogger('workspace watcher');

  started: boolean = false;

  currentFileWatcher: PathWatcher | null = null;

  constructor(window: Window, workspace: Workspace, repository: Repository) {
    autobind(this, 'observeTextEditor');

    this.window = window;
    this.repository = repository;
    this.workspace = workspace;
  }

  async start() {
    const focusHandler = (_event: FocusEvent) => {
      if (this.repository) {
        this.logger.showFocusEvent();
        this.didChange([{ special: FOCUS }]);
      }
    };
    this.window.addEventListener('focus', focusHandler);
    this.disposables.add(
      this.workspace.observeTextEditors(this.observeTextEditor),
      new Disposable(() =>
        this.window.removeEventListener('focus', focusHandler)
      )
    );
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

  didChange(payload: unknown) {
    this.emitter.emit('did-change', payload);
  }

  didChangeWorkdirOrHead() {
    this.emitter.emit('did-change-workdir-or-head');
  }

  onDidChange(callback: (event: FilesystemChangeEvent) => unknown) {
    return this.emitter.on('did-change', callback);
  }

  onDidChangeWorkdirOrHead(callback: () => unknown) {
    return this.emitter.on('did-change-workdir-or-head', callback);
  }

  getRepository() {
    return this.repository;
  }

  async watchActiveRepositoryGitDirectory() {
    const repository = this.getRepository();
    const gitDirectoryPath = repository.getGitDirectoryPath();

    if (!gitDirectoryPath) {
      console.error(
        '[github] Could not retrieve a directory for the active repository; exiting'
      );
      return;
    }

    const basenamesOfInterest = ['config', 'index', 'HEAD', 'MERGE_HEAD'];
    const workdirOrHeadBasenames = ['config', 'index'];

    const eventPaths = (change: FilesystemChange) => {
      const ps = [change.path];
      if (isRenameChange(change)) {
        ps.push(change.oldPath);
      }
      return ps;
    };

    const acceptEvent = (event: FilesystemChange) => {
      return eventPaths(event).some((eventPath) => {
        return (
          basenamesOfInterest.includes(path.basename(eventPath)) ||
          path.dirname(eventPath).includes(path.join('.git', 'refs'))
        );
      });
    };

    const isWorkdirOrHeadEvent = (event: FilesystemChange) => {
      return eventPaths(event).some((eventPath) =>
        workdirOrHeadBasenames.includes(path.basename(eventPath))
      );
    };

    this.currentFileWatcher = await watchPath(
      gitDirectoryPath,
      {},
      (events: FilesystemChangeEvent) => {
        const filteredEvents = events.filter(acceptEvent);

        if (filteredEvents.length) {
          this.logger.showEvents(filteredEvents);
          this.didChange(filteredEvents);
          if (filteredEvents.some(isWorkdirOrHeadEvent)) {
            this.logger.showWorkdirOrHeadEvents();
            this.didChangeWorkdirOrHead();
          }
        }
      }
    );

    this.currentFileWatcher.onDidError((error) => {
      const workingDirectory = repository.getWorkingDirectoryPath();
      // eslint-disable-next-line no-console
      console.warn(
        `Error in WorkspaceChangeObserver in ${workingDirectory}:`,
        error
      );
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

  activeRepositoryContainsPath(filePath: string | undefined) {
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

  observeTextEditor(editor: TextEditor) {
    const buffer = editor.getBuffer();
    if (!this.observedBuffers.has(buffer)) {
      let lastPath = buffer.getPath();
      const didChange = () => {
        const currentPath = buffer.getPath();
        const events =
          currentPath === lastPath
            ? [{ action: 'modified', path: currentPath }]
            : [{ action: 'renamed', path: currentPath, oldPath: lastPath! }];
        lastPath = currentPath;
        // TODO: Fix.
        this.logger.showEvents(events as FilesystemChangeEvent);
        this.didChange(events);
      };

      this.observedBuffers.add(buffer);
      const disposables = new CompositeDisposable(
        buffer.onDidSave(() => {
          if (this.activeRepositoryContainsPath(buffer.getPath())) {
            didChange();
          }
        }),
        buffer.onDidReload(() => {
          if (this.activeRepositoryContainsPath(buffer.getPath())) {
            didChange();
          }
        }),
        buffer.onDidDestroy(() => {
          if (this.activeRepositoryContainsPath(buffer.getPath())) {
            didChange();
          }
          disposables.dispose();
        })
      );
      this.disposables.add(disposables);
    }
  }
}

function isRenameChange(change: any): change is FilesystemChangeRename {
  return 'oldPath' in change && typeof change.oldPath === 'string';
}
