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
