import { FilesystemChange, FilesystemChangeEvent } from 'atom';
export default class EventLogger {
    kind: string;
    directory: string;
    shortDirectory: string;
    constructor(kind: string);
    showStarted(directory: string, implementation: string): void;
    showEvents(events: FilesystemChangeEvent | FilesystemChange[]): void;
    showFocusEvent(): void;
    showWorkdirOrHeadEvents(): void;
    showStopped(): void;
    isEnabled(): any;
    getShortName(): string;
    shortLog(line: string): void;
}
