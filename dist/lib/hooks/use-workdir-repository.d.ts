import WorkdirContextPool from '../models/workdir-context-pool';
/**
 * The repository for a working directory, kept current as the pool gains or
 * loses contexts. Restored pane items mount before the package has populated
 * the pool, so a one-time lookup would be stuck on the absent repository.
 */
export declare function useWorkdirRepository(pool: () => WorkdirContextPool, workdir: () => string): import("solid-js").Accessor<import("../models/repository").default>;
