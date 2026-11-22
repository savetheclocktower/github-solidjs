type ConsoleOptions = {
    alwaysLogErrors?: boolean;
    enabled?: boolean;
    color?: boolean | ConsoleTagColor;
};
type ConsoleTagColor = 'green' | 'yellow' | 'blue' | 'magenta' | 'red' | 'cyan';
declare class Console {
    #private;
    constructor(tag?: string, { color, enabled, alwaysLogErrors }?: ConsoleOptions);
    setEnabled(shouldEnable: boolean): void;
    inlineLog(...args: unknown[]): true;
    time(rawLabel: string): void;
    timeEnd(rawLabel: string): void;
    warn(...args: unknown[]): void;
    log(...args: unknown[]): void;
    debug(...args: unknown[]): void;
    error(...args: unknown[]): void;
    trace(...args: unknown[]): void;
    _formatArgs(originalArgs: unknown[]): unknown[];
}
export default Console;
