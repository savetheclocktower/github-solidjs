import { CheckRun } from "../views/check-run-view";
interface BuildStatus {
    icon: string;
    classSuffix: string;
}
export type StatusContextName = 'EXPECTED' | 'PENDING' | 'SUCCESS' | 'ERROR' | 'FAILURE';
export declare function buildStatusFromStatusContext({ state }: {
    state: StatusContextName;
}): BuildStatus;
export type PendingCheckStatusName = 'QUEUED' | 'IN_PROGRESS' | 'REQUESTED';
export type CheckStatusName = PendingCheckStatusName | 'COMPLETED';
export type CheckConclusion = 'SUCCESS' | 'FAILURE' | 'TIMED_OUT' | 'CANCELLED' | 'ACTION_REQUIRED' | 'NEUTRAL';
export declare function buildStatusFromCheckResult(checkRun: CheckRun): BuildStatus;
export declare function combineBuildStatuses(...statuses: BuildStatus[]): {
    icon: string;
    classSuffix: string;
};
export {};
