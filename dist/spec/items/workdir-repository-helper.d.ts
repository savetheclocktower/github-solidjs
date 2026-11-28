import { Accessor } from 'solid-js';
import Repository from '../../lib/models/repository';
import WorkdirContextPool from '../../lib/models/workdir-context-pool';
/**
 * Renders the lookup that each item's view uses to find its repository
 * (`useWorkdirRepository` with the item's working directory), and returns it.
 */
export declare function lookUpRepository(pool: WorkdirContextPool, workdir: string): Accessor<Repository>;
