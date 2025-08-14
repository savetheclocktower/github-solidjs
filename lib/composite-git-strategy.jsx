import * as os from 'os';
import { firstImplementer } from './helpers';
import AsyncQueue from './async-queue';
import GitShellOutStrategy from './git-shell-out-strategy';

function withStrategies (strategies) {
  return function createForStrategies(workingDir, options = {}) {
    const parallelism = options.parallelism || Math.max(3, os.cpus().length);
    const strategyOptions = {
      ...options,
      queue: new AsyncQueue({ parallelism })
    };

    const strategyInstances = strategies.map(
      Strategy => new Strategy(workingDir, strategyOptions)
    );

    return firstImplementer(...strategyInstances);
  }
}

const CompositeGitStrategy =  {
  create (workingDir, options = {}) {
    let composite = withStrategies([GitShellOutStrategy]);
    return composite(workingDir, options);
  }
};

export default CompositeGitStrategy;
