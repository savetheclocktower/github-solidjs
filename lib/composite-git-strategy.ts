import * as os from 'os';
import { firstImplementer } from './helpers';
import AsyncQueue from './async-queue';
import GitShellOutStrategy from './git-shell-out-strategy';

export type GitStrategy = GitShellOutStrategy;

type GitStrategyOptions = {
  parallelism?: number;
  queue?: AsyncQueue;
}

/**
 * In theory, this lets us define a number of strategies for obtaining git
 * metadata.
 *
 * In practice, we have one strategy: shelling out via `dugite`.
 */
function withStrategies (strategies) {
  return function createForStrategies(
    workingDir: string,
    options: GitStrategyOptions = {}
  ) {
    const parallelism = options.parallelism || Math.max(3, os.cpus().length);
    const strategyOptions = {
      ...options,
      queue: new AsyncQueue({ parallelism })
    };

    const strategyInstances = strategies.map(
      Strategy => new Strategy(workingDir, strategyOptions)
    );

    return firstImplementer<GitStrategy>(...strategyInstances);
  }
}

const CompositeGitStrategy = {
  create (workingDir, options = {}) {
    let composite = withStrategies([GitShellOutStrategy]);
    return composite(workingDir, options);
  }
};

export default CompositeGitStrategy;
