import WorkdirContextPool from '../models/workdir-context-pool';

import { useModelValue } from './use-model-value';

/**
 * The repository for a working directory, kept current as the pool gains or
 * loses contexts. Restored pane items mount before the package has populated
 * the pool, so a one-time lookup would be stuck on the absent repository.
 */
export function useWorkdirRepository(
  pool: () => WorkdirContextPool,
  workdir: () => string
) {
  return useModelValue(
    pool,
    (p) => p.getContext(workdir()).getRepository(),
    (p, onChange) => p.onDidChangePoolContexts(onChange)
  );
}
