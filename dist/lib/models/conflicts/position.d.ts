export type ConflictPosition = 'top' | 'middle' | 'bottom';
type ConflictPositionFullCallbacks<T = unknown> = Record<ConflictPosition, () => T> & {
    default?: () => T;
};
type ConflictPositionPartialCallbacks<T = unknown> = Partial<Record<ConflictPosition, () => T>> & {
    default: () => T;
};
/**
 * The parameters that may be passed to {@link Position#when}. You must _either_
 * ensure that all positions are present in the object _or_ specify a
 * `default` property as a fallback.
 */
type ConflictPositionCallbacks<T = unknown> = ConflictPositionFullCallbacks<T> | ConflictPositionPartialCallbacks<T>;
export declare class Position {
    name: ConflictPosition;
    cssClass: string;
    constructor(name: string, cssClass: string);
    getName(): ConflictPosition;
    when<T>(actions: ConflictPositionCallbacks<T>): T;
    getBlockCSSClass(): string;
    toString(): string;
}
export declare const TOP: Position;
export declare const MIDDLE: Position;
export declare const BOTTOM: Position;
export {};
