import { Disposable } from 'atom';
import {
  Accessor,
  createEffect,
  createResource,
  createSignal,
  on,
  onCleanup,
  untrack
} from 'solid-js';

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
export function useModelValue<M, T, F = undefined>(
  source: () => M,
  get: (model: NonNullable<M>) => T,
  subscribe: (model: NonNullable<M>, onChange: () => void) => Disposable,
  fallback?: F
): Accessor<T | (M extends null | undefined ? F : never)> {
  type Value = T | (M extends null | undefined ? F : never);

  const read = (model: M): Value =>
    (model == null ? fallback : get(model as NonNullable<M>)) as Value;

  const [value, setValue] = createSignal(untrack(() => read(source())));
  createEffect(
    on(source, (model) => {
      // The function form, so a `T` that is itself a function is stored rather
      // than called.
      setValue(() => read(model));

      const sub = subscribe(model as NonNullable<M>, () =>
        setValue(() => read(model))
      );
      onCleanup(() => sub.dispose());
    })
  );

  return value;
}

/**
 * Subscribes to a non-reactive Pulsar model for as long as the owning scope
 * lives. When `source` changes, the old subscription is disposed and the new
 * model is subscribed; while it's missing, nothing is subscribed.
 */
export function useModelSubscription<M>(
  source: () => M,
  subscribe: (model: NonNullable<M>) => Disposable | undefined
) {
  createEffect(
    on(source, (model) => {
      if (model == null) return;
      const sub = subscribe(model as NonNullable<M>);
      if (sub) onCleanup(() => sub.dispose());
    })
  );
}

type Updatable = { onDidUpdate(callback: () => void): Disposable };

/**
 * Like `createResource`, but refetches whenever the model reports an update,
 * coalescing bursts: an update during an in-flight fetch schedules exactly one
 * more fetch after it.
 *
 * Returns `[resource, { refetch }]`, like `createResource`. `refetch` is
 * coalesced the same way, so calling it during a load folds into that load.
 */
export function useModelResource<TModel extends Updatable, TData>(
  source: () => TModel | null | undefined,
  load: (model: TModel) => Promise<TData>,
  subscribe: (model: TModel, onChange: () => void) => Disposable = (
    model,
    onChange
  ) => model.onDidUpdate(onChange)
) {
  // The load currently in progress. `stale` means "the model changed since
  // this load started; go around once more before resolving."
  let running: { stale: boolean } | null = null;

  const fetcher = async (
    model: TModel,
    info: { value: TData | undefined }
  ): Promise<TData | undefined> => {
    let run = { stale: false };
    running = run;
    try {
      let result: TData;
      do {
        run.stale = false;
        result = await load(model);
        // Stop looping if a newer load (e.g., for a different model) took over
        // because `createResource` will just discard this run anyway.
      } while (run.stale && running === run);
      return result;
    } catch (error) {
      // A background reload failing shouldn't tear down the UI; keep showing
      // the last good data, as `ModelObserver` used to.
      console.error('[useModelResource] Load failed:', error);
      return info.value;
    } finally {
      if (running === run) running = null;
    }
  };

  const [resource, { refetch }] = createResource<TData | undefined, TModel>(
    source,
    fetcher
  );

  const onChange = () => {
    if (running) {
      // Fold into the load already in progress.
      running.stale = true;
    } else {
      refetch();
    }
  };

  useModelSubscription(source, (model) => subscribe(model, onChange));

  return [resource, { refetch: onChange }] as const;
}
