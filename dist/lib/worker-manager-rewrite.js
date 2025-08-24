'use strict';

var atom = require('atom');
require('crypto');

/******************************************************************************
Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
***************************************************************************** */
/* global Reflect, Promise, SuppressedError, Symbol, Iterator */


function __classPrivateFieldGet(receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
}

function __classPrivateFieldSet(receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
}

typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
    var e = new Error(message);
    return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
};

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
    __classPrivateFieldSet(this, _Pool_creatorFn, creatorFn, "f");
    __classPrivateFieldSet(this, _Pool_maximumSize, maximumSize, "f");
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
    const item = await __classPrivateFieldGet(this, _Pool_instances, "m", _Pool_take).call(this, signal);
    if (signal?.aborted) {
      throw new _a.AbortedError('Task cancelled before item could be used');
    }
    const result = await fn(item, signal);
    __classPrivateFieldGet(this, _Pool_instances, "m", _Pool_return).call(this, item);
    return result;
  }
}
_a = Pool, _Pool_all = new WeakMap(), _Pool_available = new WeakMap(), _Pool_maximumSize = new WeakMap(), _Pool_queuedResolvers = new WeakMap(), _Pool_creatorFn = new WeakMap(), _Pool_instances = new WeakSet(), _Pool_take = async function _Pool_take(signal) {
  if (__classPrivateFieldGet(this, _Pool_available, "f").size > 0) {
    const item = __classPrivateFieldGet(this, _Pool_instances, "m", _Pool_getFirstAvailable).call(this);
    if (!item) {
      throw new Error('Should be impossible!');
    }
    __classPrivateFieldGet(this, _Pool_available, "f").delete(item);
    return item;
  }
  // None available to use. Can we create one?
  if (__classPrivateFieldGet(this, _Pool_all, "f").size < __classPrivateFieldGet(this, _Pool_maximumSize, "f")) {
    const item = await __classPrivateFieldGet(this, _Pool_creatorFn, "f").call(this);
    __classPrivateFieldGet(this, _Pool_all, "f").add(item);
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
  __classPrivateFieldGet(this, _Pool_queuedResolvers, "f").push(tuple);
  return await promise;
}, _Pool_getFirstAvailable = function _Pool_getFirstAvailable() {
  for (const item of __classPrivateFieldGet(this, _Pool_available, "f")) return item;
  return null;
}, _Pool_return = function _Pool_return(item) {
  if (__classPrivateFieldGet(this, _Pool_queuedResolvers, "f").length > 0) {
    // Don't return the item to the “available” set; find the first thing
    // waiting for an item and give it straight to them. Like shopping carts
    // at the grocery store.
    const [_, resolve] = __classPrivateFieldGet(this, _Pool_queuedResolvers, "f").pop();
    resolve(item);
    return;
  }
  // Otherwise put it back in the queue.
  __classPrivateFieldGet(this, _Pool_available, "f").add(item);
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
    state = __classPrivateFieldGet(this, _Operation_instances, "m", _Operation_normalizeState).call(this, state);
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
    await __classPrivateFieldGet(this, _Operation_instances, "m", _Operation_awaitState).call(this, 'COMPLETE');
    return this.result;
  }
  async start(startFunction) {
    this.setState('INPROGRESS');
    startFunction();
    return await __classPrivateFieldGet(this, _Operation_instances, "m", _Operation_awaitState).call(this, 'COMPLETE');
  }
  handleCancellation() {
    this.setState('CANCELLED');
  }
  async cancel() {
    this.setState('CANCELLING');
    return await __classPrivateFieldGet(this, _Operation_instances, "m", _Operation_awaitState).call(this, 'CANCELLED');
  }
}
_b = Operation, _Operation_instances = new WeakSet(), _Operation_normalizeState = function _Operation_normalizeState(state) {
  if (typeof state === 'string') {
    return _b.state[state];
  }
  return state;
}, _Operation_awaitState = function _Operation_awaitState(targetState) {
  targetState = __classPrivateFieldGet(this, _Operation_instances, "m", _Operation_normalizeState).call(this, targetState);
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
