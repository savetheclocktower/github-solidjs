export default class OperationStates {
    didUpdate: () => unknown;
    pushInProgress: boolean;
    pullInProgress: boolean;
    fetchInProgress: boolean;
    commitInProgress: boolean;
    checkoutInProgress: boolean;
    constructor(options?: {
        didUpdate?: () => unknown;
    });
    isPushInProgress(): boolean;
    isPullInProgress(): boolean;
    isFetchInProgress(): boolean;
    isCommitInProgress(): boolean;
    isCheckoutInProgress(): boolean;
    setPushInProgress(value: boolean): void;
    setPullInProgress(value: boolean): void;
    setFetchInProgress(value: boolean): void;
    setCommitInProgress(value: boolean): void;
    setCheckoutInProgress(value: boolean): void;
}
declare class NullOperationStates extends OperationStates {
    setPushInProgress(): void;
    setPullInProgress(): void;
    setFetchInProgress(): void;
    setCommitInProgress(): void;
    setCheckoutInProgress(): void;
}
export declare const NULL_OPERATION_STATES: NullOperationStates;
export {};
