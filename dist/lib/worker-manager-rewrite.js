'use strict';

var tslib_es6 = require('../tslib.es6.js');
var atom = require('atom');
require('crypto');

var _Pool_instances, _a, _Pool_all, _Pool_available, _Pool_maximumSize, _Pool_queuedResolvers, _Pool_creatorFn, _Pool_take, _Pool_getFirstAvailable, _Pool_return, _Operation_instances, _b, _Operation_normalizeState, _Operation_awaitState;
function withResolvers() {
  let resolve;
  let reject;
  let promise = new Promise((_resolve, _reject) => {
    resolve = _resolve;
    reject = _reject;
  });
  return {
    promise,
    resolve: resolve,
    reject: reject
  };
}
class AbortedError extends Error {
  constructor() {
    super(...arguments);
    this.name = 'AbortedError';
  }
  static is(item) {
    return item instanceof AbortedError;
  }
}
/**
 * Maintain a "pool" of a given resource.
 *
 * The pool may have a fixed maximum size. Consumers can "check out" items from
 * the pool for a while; when they're done, they return them to the pool.
 *
 * If, at a given moment of need, there are no available items in the pool, a
 * new item will be created… unless the pool is already at its maximum size, in
 * which case the eager consumer will have to wait. Tasks waiting for free
 * items will queue up in the order they were called and will receive each item
 * when it becomes ready.
 */
class Pool {
  /**
   * Construct a `Pool`.
   *
   * @param creatorFn A function that will create a copy of a resource. May go
   *   async if necessary.
   * @param options.maximumSize The maximum number of items allowed in the
   *   pool.
   */
  constructor(creatorFn, {
    maximumSize = 8
  } = {}) {
    _Pool_instances.add(this);
    _Pool_all.set(this, new Set());
    _Pool_available.set(this, new Set());
    _Pool_maximumSize.set(this, void 0);
    _Pool_queuedResolvers.set(this, []);
    _Pool_creatorFn.set(this, void 0);
    tslib_es6.__classPrivateFieldSet(this, _Pool_creatorFn, creatorFn, "f");
    tslib_es6.__classPrivateFieldSet(this, _Pool_maximumSize, maximumSize, "f");
  }
  /**
   * Use an item from the pool.
   *
   * Accepts one asynchronous function. The given function should have one
   * argument (the item in the pool it will be using) and its return value will
   * be the return value of this function.
   *
   * If all pool items are currently in use, this method will try to create a
   * new item. If it can't, it will wait until the next item becomes available.
   *
   * There is no timeout behavior; if you want timeout functionality, please
   * compose this function via {@link Promise.race}.
   *
   * You may, however, pass in an {@link AbortSignal} if you want the ability
   * to cancel the operation. The signal will also be available to you as the
   * second parameter of your handler just in case you're able to interrupt the
   * work you're doing when the signal aborts.
   *
   * Keep in mind, though, that aborting will generate an exception that you
   * should catch or otherwise handle.
   */
  async use(fn, {
    signal
  } = {}) {
    const item = await tslib_es6.__classPrivateFieldGet(this, _Pool_instances, "m", _Pool_take).call(this, signal);
    if (signal?.aborted) {
      throw new _a.AbortedError('Task cancelled before item could be used');
    }
    const result = await fn(item, signal);
    tslib_es6.__classPrivateFieldGet(this, _Pool_instances, "m", _Pool_return).call(this, item);
    return result;
  }
}
_a = Pool, _Pool_all = new WeakMap(), _Pool_available = new WeakMap(), _Pool_maximumSize = new WeakMap(), _Pool_queuedResolvers = new WeakMap(), _Pool_creatorFn = new WeakMap(), _Pool_instances = new WeakSet(), _Pool_take = async function _Pool_take(signal) {
  if (tslib_es6.__classPrivateFieldGet(this, _Pool_available, "f").size > 0) {
    const item = tslib_es6.__classPrivateFieldGet(this, _Pool_instances, "m", _Pool_getFirstAvailable).call(this);
    if (!item) {
      throw new Error('Should be impossible!');
    }
    tslib_es6.__classPrivateFieldGet(this, _Pool_available, "f").delete(item);
    return item;
  }
  // None available to use. Can we create one?
  if (tslib_es6.__classPrivateFieldGet(this, _Pool_all, "f").size < tslib_es6.__classPrivateFieldGet(this, _Pool_maximumSize, "f")) {
    const item = await tslib_es6.__classPrivateFieldGet(this, _Pool_creatorFn, "f").call(this);
    tslib_es6.__classPrivateFieldGet(this, _Pool_all, "f").add(item);
    return item;
  }
  // Otherwise we've just got to wait!
  const {
    promise,
    resolve,
    reject
  } = withResolvers();
  const tuple = [promise, resolve, reject];
  signal?.addEventListener('abort', () => {
    reject(new _a.AbortedError('Pool activity was cancelled while waiting for free item'));
  });
  tslib_es6.__classPrivateFieldGet(this, _Pool_queuedResolvers, "f").push(tuple);
  return await promise;
}, _Pool_getFirstAvailable = function _Pool_getFirstAvailable() {
  for (const item of tslib_es6.__classPrivateFieldGet(this, _Pool_available, "f")) return item;
  return null;
}, _Pool_return = function _Pool_return(item) {
  if (tslib_es6.__classPrivateFieldGet(this, _Pool_queuedResolvers, "f").length > 0) {
    // Don't return the item to the “available” set; find the first thing
    // waiting for an item and give it straight to them. Like shopping carts
    // at the grocery store.
    const [_, resolve] = tslib_es6.__classPrivateFieldGet(this, _Pool_queuedResolvers, "f").pop();
    resolve(item);
    return;
  }
  // Otherwise put it back in the queue.
  tslib_es6.__classPrivateFieldGet(this, _Pool_available, "f").add(item);
};
Pool.AbortedError = AbortedError;
const somePath = 'foo';
new atom.Task(somePath);
const NODE_PROCESS_TASK_STATES = {
  PENDING: 0,
  INPROGRESS: 1,
  COMPLETE: 2,
  CANCELLING: 3,
  CANCELLED: 4
};
class Operation {
  constructor(data) {
    _Operation_instances.add(this);
    this.emitter = new atom.Emitter();
    this.id = _b.id++;
    this.data = data;
    this.state = _b.state.PENDING;
  }
  setState(state) {
    state = tslib_es6.__classPrivateFieldGet(this, _Operation_instances, "m", _Operation_normalizeState).call(this, state);
    this.state = state;
    this.emitter.emit('did-change-state', {
      task: this,
      state
    });
  }
  onDidChangeState(callback) {
    return this.emitter.on('did-change-state', callback);
  }
  async getPromise() {
    await tslib_es6.__classPrivateFieldGet(this, _Operation_instances, "m", _Operation_awaitState).call(this, 'COMPLETE');
    return this.result;
  }
  async start(startFunction) {
    this.setState('INPROGRESS');
    startFunction();
    return await tslib_es6.__classPrivateFieldGet(this, _Operation_instances, "m", _Operation_awaitState).call(this, 'COMPLETE');
  }
  handleCancellation() {
    this.setState('CANCELLED');
  }
  async cancel() {
    this.setState('CANCELLING');
    return await tslib_es6.__classPrivateFieldGet(this, _Operation_instances, "m", _Operation_awaitState).call(this, 'CANCELLED');
  }
}
_b = Operation, _Operation_instances = new WeakSet(), _Operation_normalizeState = function _Operation_normalizeState(state) {
  if (typeof state === 'string') {
    return _b.state[state];
  }
  return state;
}, _Operation_awaitState = function _Operation_awaitState(targetState) {
  targetState = tslib_es6.__classPrivateFieldGet(this, _Operation_instances, "m", _Operation_normalizeState).call(this, targetState);
  let currentState = this.state;
  if (currentState >= targetState && currentState < _b.state.CANCELLING) {
    return Promise.resolve();
  }
  if (targetState < _b.state.CANCELLING && currentState >= _b.state.CANCELLING) {
    // We're trying to await a success state, but it won't ever happen
    // because we've already switched to a cancellation path.
    return Promise.reject(new Error('Task is cancelling or cancelled'));
  }
  return new Promise((resolve, reject) => {
    let disposable = this.onDidChangeState(({
      state
    }) => {
      // let stateValue = NodeProcessTask.state[state];
      if (state < targetState) return;
      disposable.dispose();
      if (state >= _b.state.CANCELLING) {
        // We're in a cancellation state. If that's what we wanted, great!
        if (targetState >= _b.state.CANCELLING) {
          return resolve();
        } else {
          // Otherwise we won't ever reach the desired state, so we should
          // reject.
          return reject();
        }
      }
      // If we get this far, it means that (a) both the current state and the
      // target state are along the happy path, and (b) the current state is
      // equal to or greater than the target state. That means we should
      // fulfill the promise!
      return resolve();
    });
  });
};
Operation.state = NODE_PROCESS_TASK_STATES;
Operation.id = 0;

module.exports = Pool;
