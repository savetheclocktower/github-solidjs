import { Disposable, Emitter } from 'event-kit';
import OperationStates from './operation-states';
import Repository from './repository';
interface Operation {
    getter(os: OperationStates): boolean;
}
export declare const PUSH: {
    getter(o: OperationStates): boolean;
};
export declare const PULL: {
    getter(o: OperationStates): boolean;
};
export declare const FETCH: {
    getter(o: OperationStates): boolean;
};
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
export default class OperationStateObserver implements AbstractOperationStateObserver {
    repository: Repository;
    operations: Set<Operation>;
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    lastStates: Map<unknown, unknown>;
    sub: Disposable;
    constructor(repository: Repository, ...operations: Operation[]);
    onDidComplete(handler: () => unknown): Disposable;
    handleUpdate(): void;
    dispose(): void;
}
export declare const NULL_OPERATION_STATE_OBSERVER: {
    onDidComplete(): Disposable;
    dispose(): void;
};
export {};
