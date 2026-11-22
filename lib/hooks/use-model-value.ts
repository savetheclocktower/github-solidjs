import { Disposable } from 'atom';
import {
  Accessor,
  createEffect,
  createSignal,
  on,
  onCleanup,
  untrack
} from 'solid-js';

export function useModelValue<M, T>(
  source: () => M,
  get: (model: M) => T,
  subscribe: (model: M, onChange: () => void) => Disposable
): Accessor<T> {
  const [value, setValue] = createSignal(untrack(() => get(source())));
  createEffect(
    on(source, (model) => {
      setValue(() => get(model));
      const sub = subscribe(model, () => setValue(() => get(model)));
      onCleanup(() => sub.dispose());
    })
  );
  return value;
}
