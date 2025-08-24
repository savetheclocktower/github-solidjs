export default class ResolutionProgress {
    emitter: any;
    markerCountByPath: Map<string, number>;
    didUpdate(): void;
    onDidUpdate(cb: () => unknown): any;
    reportMarkerCount(filePath: string, count: number): void;
    getRemaining(filePath: string): number | undefined;
    isEmpty(): boolean;
}
