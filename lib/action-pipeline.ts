import Repository from './models/repository';

function partial<T = unknown, P extends unknown[] = unknown[]>(
  fn: (...args: P) => T,
  ...args: P
) {
  return function wrapped() {
    return fn(...args);
  };
}

export type NextFn<T = unknown, P extends unknown[] = unknown[]> = (
  next: NextFn<T, P> | null,
  ...args: P
) => T;

// type LastFn<T = unknown, P extends unknown[] = unknown[]> = (
//   next: null,
//   ...args: P
// ) => T;

class ActionPipeline {
  actionKey: symbol;
  middleware: Array<{
    name: string;
    fn: (next: NextFn | null, ...args: unknown[]) => unknown;
  }>;

  constructor(actionKey: symbol) {
    this.actionKey = actionKey;
    this.middleware = [];
  }

  run<T = unknown, P extends unknown[] = unknown[]>(
    fn: (...args: P) => T,
    repository: Repository,
    ...args: P
  ): T {
    let pipelineFn = this.middleware
      .map((m) => m.fn)
      .reduceRight((acc, earlierFn) => {
        partial(earlierFn, acc, repository, ...args);
        return partial<T, P>(fn, ...args);
      });
    // @ts-ignore
    return pipelineFn(...args) as T;
  }

  addMiddleware<T = unknown, P extends unknown[] = unknown[]>(
    name: string,
    fn: (next: NextFn<T, P>, ...args: P) => T
  ) {
    if (!name) {
      throw new Error(
        'Middleware must be registered with a unique middleware name'
      );
    }
    if (this.middleware.find((m) => m.name === name)) {
      throw new Error(
        `A middleware with the name ${name} is already registered`
      );
    }

    // I GIVE UP
    this.middleware.push({ name, fn: fn as any });
  }
}

export default class ActionPipelineManager {
  pipelines = new Map<symbol, ActionPipeline>();
  actionKeys: Record<string, symbol> = {};

  constructor({ actionNames = [] }: { actionNames?: string[] } = {}) {
    for (let actionName of actionNames) {
      let actionKey = Symbol(actionName);
      this.actionKeys[actionName] = actionKey;
      this.pipelines.set(actionKey, new ActionPipeline(actionKey));
    }
  }

  getPipeline(actionKey: symbol): ActionPipeline {
    let pipeline = this.pipelines.get(actionKey);
    if (actionKey && pipeline) {
      return pipeline;
    } else {
      throw new Error(`${String(actionKey)} is not a known action`);
    }
  }
}

class NullActionPipeline extends ActionPipeline {
  run<T = unknown, P extends unknown[] = unknown[]>(
    fn: (...args: P) => T,
    _repository: Repository,
    ...args: P
  ): T {
    return fn(...args);
  }

  addMiddleware() {
    throw new Error('Cannot add middleware to a null pipeline');
  }
}

const NULL_PIPELINE = new NullActionPipeline(Symbol('null_pipeline'));

class NullActionPipelineManager extends ActionPipelineManager {
  getPipeline() {
    return NULL_PIPELINE;
  }
}

const NULL_ACTION_PIPELINE_MANAGER = new NullActionPipelineManager();

export function getNullActionPipelineManager() {
  return NULL_ACTION_PIPELINE_MANAGER;
}
