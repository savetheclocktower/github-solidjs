interface PeriodicRefresherOptions {
    interval(): number;
    getCurrentId(): string;
    minimumIntervalPerId: number;
    refresh(): void;
}
export default class PeriodicRefresher<T extends object = object> {
    uniqueId: T;
    options: PeriodicRefresherOptions;
    _refreshesPerId: Map<string, number>;
    _timer?: NodeJS.Timeout;
    static getRefreshMap(uniqueId: object): Map<string, number>;
    constructor(uniqueId: T, options: PeriodicRefresherOptions);
    start(): void;
    _clearTimer(): void;
    _scheduleNext(): void;
    refreshNow(force?: boolean): void;
    destroy(): void;
}
export {};
