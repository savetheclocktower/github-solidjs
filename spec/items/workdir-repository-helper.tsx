import { Accessor } from 'solid-js';

import { useWorkdirRepository } from '../../lib/hooks/use-workdir-repository';
import Repository from '../../lib/models/repository';
import WorkdirContextPool from '../../lib/models/workdir-context-pool';

import { renderWithPulsar } from '../render';

/**
 * Renders the lookup that each item's view uses to find its repository
 * (`useWorkdirRepository` with the item's working directory), and returns it.
 */
export function lookUpRepository(pool: WorkdirContextPool, workdir: string) {
  let repository!: Accessor<Repository>;
  renderWithPulsar(() => {
    repository = useWorkdirRepository(() => pool, () => workdir);
    return null;
  });
  return repository;
}
