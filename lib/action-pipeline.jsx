/** @param {unknown[]} args */
function partial(fn, ...args) {
  return function wrapped() {
    return fn(...args);
  };
}

class ActionPipeline {
  constructor(actionKey) {
    this.actionKey = actionKey;
    this.middleware = [];
  }

  /** @param {unknown[]} args */
  run (fn, repository, ...args) {
    let pipelineFn = this.middleware
      .map(m => m.fn)
      .reduceRight((acc, nextFn) => (
        partial(nextFn, acc, repository, ...args),
        partial(fn, ...args)
      ));
    return pipelineFn(...args);
  }

  addMiddleware (name, fn) {
    if (!name) {
      throw new Error('Middleware must be registered with a unique middleware name');
    }
    if (this.middleware.find(m => m.name === name)) {
      throw new Error(`A middleware with the name ${name} is already registered`);
    }

    this.middleware.push({ name, fn });
  }
}

export default class ActionPipelineManager {
  pipelines = new Map();
  actionKeys = {};
  constructor({ actionNames = [] } = {}) {
    for (let actionName of actionNames) {
      let actionKey = Symbol(actionName);
      this.actionKeys[actionName] = actionKey;
      this.pipelines.set(actionKey, new ActionPipeline(actionKey));
    }
  }

  getPipeline (actionKey) {
    let pipeline = this.pipelines.get(actionKey);
    if (actionKey && pipeline) {
      return pipeline;
    } else {
      throw new Error(`${actionKey} is not a known action`);
    }
  }
}

class NullActionPipeline extends ActionPipeline {
  /**
   * @override
   * @param {unknown[]} args
   */
  run(fn, _repository, ...args) {
    return fn(...args);
  }

  /** @override */
  addMiddleware() {
    throw new Error('Cannot add middleware to a null pipeline');
  }
}

const NULL_PIPELINE = new NullActionPipeline();

class NullActionPipelineManager extends ActionPipelineManager {
  /** @override */
  getPipeline() {
    return NULL_PIPELINE;
  }
}

const NULL_ACTION_PIPELINE_MANAGER = new NullActionPipelineManager();

export function getNullActionPipelineManager() {
  return NULL_ACTION_PIPELINE_MANAGER;
}
