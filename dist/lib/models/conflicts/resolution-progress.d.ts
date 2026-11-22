import { Emitter } from 'event-kit';
export default class ResolutionProgress {
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    markerCountByPath: Map<string, number>;
    didUpdate(): void;
    onDidUpdate(cb: () => unknown): import("event-kit").Disposable;
    reportMarkerCount(filePath: string, count: number): void;
    getRemaining(filePath: string): number | undefined;
    isEmpty(): boolean;
}
