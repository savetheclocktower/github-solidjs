import { Setter } from 'solid-js';
declare const DISABLEMENT: unique symbol;
declare const ENABLED: unique symbol;
declare const NO_REASON: unique symbol;
type Enabled = typeof ENABLED;
type NoReason = typeof NO_REASON;
type Reason<TReason = unknown> = NoReason | string | TReason;
type DisabledWithMessage<TReason = unknown> = {
    message: string;
    reason: Reason<TReason>;
};
type Disablement<TReason = unknown> = Enabled | DisabledWithMessage<TReason>;
type EnableableOperationOptions<TReason = unknown> = {
    [DISABLEMENT]?: Disablement<TReason>;
};
/**
 * Track an operation that may be either enabled or disabled with a message and
 * a reason.
 *
 * `EnableableOperation` instances are immutable to aid passing them as React
 * component props; call `.enable()` or `.disable()` to derive a new operation
 * instance with the same callback.
 */
export default class EnableableOperation<TReason = unknown> {
    beforeOp?: (() => void | Promise<void>) | null;
    afterOp?: (() => void | Promise<void>) | null;
    op: () => unknown | Promise<unknown>;
    disablement: Disablement<TReason>;
    constructor(operation: EnableableOperation['op'], options?: EnableableOperationOptions<TReason>);
    toggleState(setter: Setter<boolean>): void;
    isEnabled(): boolean;
    run(): Promise<unknown>;
    getMessage(): string;
    why(): Reason<TReason>;
    disable(reason?: Reason, message?: string): EnableableOperation<unknown>;
    enable(): EnableableOperation<unknown>;
}
export {};
