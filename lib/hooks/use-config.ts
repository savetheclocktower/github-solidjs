import { useAtom } from "../atom-environment";

import { useModelValue } from "./use-model-value";

export function useConfig<T>(keyPath: string) {
  const { config } = useAtom();
  return useModelValue(
    () => config,
    (c) => c.get(keyPath) as T,
    (c, callback) => c.onDidChange(keyPath, callback)
  );
}
