import { Config, Disposable } from "atom";
import { createEffect, createSignal, on, onCleanup } from "solid-js";


export function useConfig<T>(config: Config, keyPath: string) {
  let [currentValue, setCurrentValue] = createSignal<T>(config.get(keyPath));
  let sub = new Disposable();

  createEffect(
    on(
      () => keyPath,
      (keyPath) => {
        sub.dispose();
        setCurrentValue(config.get(keyPath));
        sub = config.onDidChange(({ newValue }) => setCurrentValue(newValue))
      }
    )
  );

  onCleanup(() => sub.dispose());

  return currentValue;
}
