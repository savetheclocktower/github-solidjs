'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var eventKit = require('../../event-kit-C8-2dERA.js');

const PUSH = {
  getter(o) {
    return o.isPushInProgress();
  }
};
const PULL = {
  getter(o) {
    return o.isPullInProgress();
  }
};
const FETCH = {
  getter(o) {
    return o.isFetchInProgress();
  }
};
/**
 * Notify subscibers when a repository completes one or more operations of
 * interest, as observed by its `OperationState` transitioning from `true` to
 * `false`.
 *
 * For example, use this to perform actions when a push completes.
 */
class OperationStateObserver {
  constructor(repository, ...operations) {
    this.emitter = new eventKit.eventKitExports.Emitter();
    this.lastStates = new Map();
    this.repository = repository;
    this.operations = new Set(operations);
    this.emitter = new eventKit.eventKitExports.Emitter();
    this.lastStates = new Map();
    for (const operation of this.operations) {
      this.lastStates.set(operation, operation.getter(this.repository.getOperationStates()));
    }
    this.sub = this.repository.onDidUpdate(this.handleUpdate.bind(this));
  }
  onDidComplete(handler) {
    return this.emitter.on('did-complete', handler);
  }
  handleUpdate() {
    let fire = false;
    for (const operation of this.operations) {
      const last = this.lastStates.get(operation);
      const current = operation.getter(this.repository.getOperationStates());
      if (last && !current) {
        fire = true;
      }
      this.lastStates.set(operation, current);
    }
    if (fire) {
      this.emitter.emit('did-complete');
    }
  }
  dispose() {
    this.emitter.dispose();
    this.sub.dispose();
  }
}
const NULL_OPERATION_STATE_OBSERVER = {
  onDidComplete() {
    return new eventKit.eventKitExports.Disposable();
  },
  dispose() {}
};

exports.FETCH = FETCH;
exports.NULL_OPERATION_STATE_OBSERVER = NULL_OPERATION_STATE_OBSERVER;
exports.PULL = PULL;
exports.PUSH = PUSH;
exports.default = OperationStateObserver;
