import { PathWatcher } from 'atom';
import EventLogger from './event-logger';
import Repository from './repository';
type FileSystemEvent = unknown;
export default class FileSystemChangeObserver {
    repository: Repository;
    emitter: any;
    logger: EventLogger;
    started: boolean;
    currentFileWatcher?: PathWatcher;
    constructor(repository: Repository);
    start(): Promise<this>;
    destroy(): Promise<void>;
    isStarted(): boolean;
    didChange(payload: FileSystemEvent[]): void;
    didChangeWorkdirOrHead(): void;
    onDidChange(callback: (events: FileSystemEvent[]) => unknown): any;
    onDidChangeWorkdirOrHead(callback: () => unknown): any;
    getRepository(): Repository;
    watchRepository(): Promise<void>;
    stopCurrentFileWatcher(): Promise<void>;
}
export {};
