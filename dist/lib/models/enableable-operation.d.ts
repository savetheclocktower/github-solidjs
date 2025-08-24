import { Setter } from 'solid-js';
declare const DISABLEMENT: unique symbol;
declare const ENABLED: unique symbol;
declare const NO_REASON: unique symbol;
type Enabled = typeof ENABLED;
type NoReason = typeof NO_REASON;
type Reason = NoReason | string | unknown;
type DisabledWithMessage = {
    message: string;
    reason: Reason;
};
type Disablement = Enabled | DisabledWithMessage;
type EnableableOperationOptions = {
    [DISABLEMENT]?: Disablement;
};
/**
 * Track an operation that may be either enabled or disabled with a message and
 * a reason.
 *
 * `EnableableOperation` instances are immutable to aid passing them as React
 * component props; call `.enable()` or `.disable()` to derive a new operation
 * instance with the same callback.
 */
export default class EnableableOperation {
    beforeOp?: (() => void | Promise<void>) | null;
    afterOp?: (() => void | Promise<void>) | null;
    op: () => unknown | Promise<unknown>;
    disablement: Disablement;
    constructor(operation: EnableableOperation['op'], options?: EnableableOperationOptions);
    toggleState(setter: Setter<boolean>): void;
    isEnabled(): boolean;
    run(): Promise<unknown>;
    getMessage(): string;
    why(): unknown;
    disable(reason?: Reason, message?: string): EnableableOperation;
    enable(): EnableableOperation;
}
export {};
