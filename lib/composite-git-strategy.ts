import * as os from 'os';

import AsyncQueue from './async-queue';
import GitShellOutStrategy, {
  GitShellOutStrategyOptions
} from './git-shell-out-strategy';
import { firstImplementer } from './helpers';

export type GitStrategy = GitShellOutStrategy;

type GitStrategyOptions = GitShellOutStrategyOptions;

interface StrategyConstructor {
  name: string;
  new (
    workingDir: string | null,
    strategyOptions: GitStrategyOptions
  ): GitStrategy;
}

/**
 * In theory, this lets us define a number of strategies for obtaining git
 * metadata.
 *
 * In practice, we have one strategy: shelling out via `dugite`.
 */
function withStrategies(strategies: StrategyConstructor[]) {
  return function createForStrategies(
    workingDir: string | null,
    options: GitStrategyOptions = {}
  ) {
    const parallelism = options.parallelism || Math.max(3, os.cpus().length);
    const strategyOptions = {
      ...options,
      queue: new AsyncQueue({ parallelism })
    };

    const strategyInstances = strategies.map(
      (Strategy) => new Strategy(workingDir, strategyOptions)
    );

    return firstImplementer<GitStrategy>(...strategyInstances);
  };
}

const CompositeGitStrategy = {
  create(
    workingDir: string | null,
    options: GitStrategyOptions = {}
  ): GitStrategy {
    let composite = withStrategies([GitShellOutStrategy]);
    return composite(workingDir, options);
  }
};

export default CompositeGitStrategy;
