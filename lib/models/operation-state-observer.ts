import { Disposable, Emitter } from 'event-kit';

import OperationStates from './operation-states';
import Repository from './repository';

interface Operation {
  getter(os: OperationStates): boolean;
}

export const PUSH = {
  getter(o) {
    return o.isPushInProgress();
  }
} satisfies Operation;

export const PULL = {
  getter(o) {
    return o.isPullInProgress();
  }
} satisfies Operation;

export const FETCH = {
  getter(o) {
    return o.isFetchInProgress();
  }
} satisfies Operation;

interface AbstractOperationStateObserver {
  onDidComplete(cb: () => unknown): Disposable;
  dispose(): void;
}

/**
 * Notify subscibers when a repository completes one or more operations of
 * interest, as observed by its `OperationState` transitioning from `true` to
 * `false`.
 *
 * For example, use this to perform actions when a push completes.
 */
export default class OperationStateObserver
  implements AbstractOperationStateObserver
{
  repository: Repository;
  operations: Set<Operation>;

  emitter = new Emitter();
  lastStates = new Map<unknown, unknown>();

  sub: Disposable;

  constructor(repository: Repository, ...operations: Operation[]) {
    this.repository = repository;
    this.operations = new Set(operations);
    this.emitter = new Emitter();

    this.lastStates = new Map();
    for (const operation of this.operations) {
      this.lastStates.set(
        operation,
        operation.getter(this.repository.getOperationStates())
      );
    }

    this.sub = this.repository.onDidUpdate(this.handleUpdate.bind(this));
  }

  onDidComplete(handler: () => unknown) {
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

export const NULL_OPERATION_STATE_OBSERVER = {
  onDidComplete() {
    return new Disposable();
  },
  dispose() {}
} satisfies AbstractOperationStateObserver;
