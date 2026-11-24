import { Disposable } from 'atom';
import { Accessor } from 'solid-js';
/**
 * Mirrors a value from a non-reactive Pulsar model into a signal.
 *
 * `source` may change (the old subscription is disposed and the new model is
 * read and subscribed to) and may be `null`/`undefined` (like an editor ref
 * that isn't set yet). While it's missing, nothing is subscribed, and the
 * return value is whatever was specified as `fallback`, if anything.
 *
 * The `get` and `subscribe` parameters may therefore assume that the source
 * exists, since they won't be invoked when the source is missing.
 *
 * @example
 * ```ts
 * const text = useModelValue(
 *   () => buffer,
 *   (b) => b.getText(),
 *   (b, onChange) => b.onDidChange(onChange)
 * );
 *
 * const isCursorOnFirstRow = useModelValue(
 *   refEditor,
 *   (e) => e.getCursorBufferPosition().row === 0,
 *   (e, onChange) => e.onDidChangeCursorPosition(onChange),
 *   true
 * );
 * ```
 */
export declare function useModelValue<M, T, F = undefined>(source: () => M, get: (model: NonNullable<M>) => T, subscribe: (model: NonNullable<M>, onChange: () => void) => Disposable, fallback?: F): Accessor<T | (M extends null | undefined ? F : never)>;
/**
 * Subscribes to a non-reactive Pulsar model for as long as the owning scope
 * lives. When `source` changes, the old subscription is disposed and the new
 * model is subscribed; while it's missing, nothing is subscribed.
 */
export declare function useModelSubscription<M>(source: () => M, subscribe: (model: NonNullable<M>) => Disposable | undefined): void;
type Updatable = {
    onDidUpdate(callback: () => void): Disposable;
};
/**
 * Like `createResource`, but refetches whenever the model reports an update,
 * coalescing bursts: an update during an in-flight fetch schedules exactly one
 * more fetch after it.
 *
 * Returns `[resource, { refetch }]`, like `createResource`. `refetch` is
 * coalesced the same way, so calling it during a load folds into that load.
 */
export declare function useModelResource<TModel extends Updatable, TData>(source: () => TModel | null | undefined, load: (model: TModel) => Promise<TData>, subscribe?: (model: TModel, onChange: () => void) => Disposable): readonly [import("solid-js").Resource<TData | undefined>, {
    readonly refetch: () => void;
}];
export {};
