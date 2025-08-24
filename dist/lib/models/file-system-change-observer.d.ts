import { FilesystemChangeEvent, PathWatcher } from 'atom';
import { Emitter } from 'event-kit';
import EventLogger from './event-logger';
import Repository from './repository';
export default class FileSystemChangeObserver {
    repository: Repository;
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    logger: EventLogger;
    started: boolean;
    currentFileWatcher?: PathWatcher;
    constructor(repository: Repository);
    start(): Promise<this>;
    destroy(): Promise<void>;
    isStarted(): boolean;
    didChange(payload: FilesystemChangeEvent): void;
    didChangeWorkdirOrHead(): void;
    onDidChange(callback: (events: FilesystemChangeEvent) => unknown): import("event-kit").Disposable;
    onDidChangeWorkdirOrHead(callback: () => unknown): import("event-kit").Disposable;
    getRepository(): Repository;
    watchRepository(): Promise<void>;
    stopCurrentFileWatcher(): Promise<void>;
}
