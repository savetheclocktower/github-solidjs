export default class EventLogger {
    kind: string;
    directory: string;
    shortDirectory: string;
    constructor(kind: string);
    showStarted(directory: string, implementation: string): void;
    showEvents(events: any): void;
    showFocusEvent(): void;
    showWorkdirOrHeadEvents(): void;
    showStopped(): void;
    isEnabled(): any;
    getShortName(): string;
    shortLog(line: any): void;
}
