'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

function partial(fn, ...args) {
  return function wrapped() {
    return fn(...args);
  };
}
// type LastFn<T = unknown, P extends unknown[] = unknown[]> = (
//   next: null,
//   ...args: P
// ) => T;
class ActionPipeline {
  constructor(actionKey) {
    this.actionKey = actionKey;
    this.middleware = [];
  }
  run(fn, repository, ...args) {
    let pipelineFn = this.middleware.map(m => m.fn).reduceRight((acc, earlierFn) => {
      partial(earlierFn, acc, repository, ...args);
      return partial(fn, ...args);
    });
    // @ts-ignore
    return pipelineFn(...args);
  }
  addMiddleware(name, fn) {
    if (!name) {
      throw new Error('Middleware must be registered with a unique middleware name');
    }
    if (this.middleware.find(m => m.name === name)) {
      throw new Error(`A middleware with the name ${name} is already registered`);
    }
    // I GIVE UP
    this.middleware.push({
      name,
      fn: fn
    });
  }
}
class ActionPipelineManager {
  constructor({
    actionNames = []
  } = {}) {
    this.pipelines = new Map();
    this.actionKeys = {};
    for (let actionName of actionNames) {
      let actionKey = Symbol(actionName);
      this.actionKeys[actionName] = actionKey;
      this.pipelines.set(actionKey, new ActionPipeline(actionKey));
    }
  }
  getPipeline(actionKey) {
    let pipeline = this.pipelines.get(actionKey);
    if (actionKey && pipeline) {
      return pipeline;
    } else {
      throw new Error(`${String(actionKey)} is not a known action`);
    }
  }
}
class NullActionPipeline extends ActionPipeline {
  run(fn, _repository, ...args) {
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
function getNullActionPipelineManager() {
  return NULL_ACTION_PIPELINE_MANAGER;
}

exports.default = ActionPipelineManager;
exports.getNullActionPipelineManager = getNullActionPipelineManager;
