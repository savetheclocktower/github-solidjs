import { FilesystemChangeEvent, PathWatcher, TextBuffer, TextEditor, Workspace } from 'atom';
import { CompositeDisposable, Disposable, Emitter } from 'event-kit';
import EventLogger from './event-logger';
import Repository from './repository';
export declare const FOCUS: unique symbol;
export default class WorkspaceChangeObserver {
    window: Window;
    repository: Repository;
    workspace: Workspace;
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    observedBuffers: WeakSet<TextBuffer>;
    disposables: CompositeDisposable;
    logger: EventLogger;
    started: boolean;
    currentFileWatcher: PathWatcher | null;
    constructor(window: Window, workspace: Workspace, repository: Repository);
    start(): Promise<this>;
    destroy(): Promise<void>;
    isStarted(): boolean;
    didChange(payload: unknown): void;
    didChangeWorkdirOrHead(): void;
    onDidChange(callback: (event: FilesystemChangeEvent) => unknown): Disposable;
    onDidChangeWorkdirOrHead(callback: () => unknown): Disposable;
    getRepository(): Repository;
    watchActiveRepositoryGitDirectory(): Promise<void>;
    stopCurrentFileWatcher(): Promise<void>;
    activeRepositoryContainsPath(filePath: string | undefined): boolean;
    observeTextEditor(editor: TextEditor): void;
}
