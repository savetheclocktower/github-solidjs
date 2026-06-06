import { ResolvedCheckRun } from '../views/check-run-view';
import { ResolvedCheckSuite } from '../views/check-suite-view';
export interface BuildStatus {
    icon: string;
    classSuffix: string;
}
export type StatusContextName = 'EXPECTED' | 'PENDING' | 'SUCCESS' | 'ERROR' | 'FAILURE';
export declare function buildStatusFromStatusContext({ state }: {
    state?: StatusContextName;
}): BuildStatus;
export type PendingCheckStatusName = 'QUEUED' | 'IN_PROGRESS' | 'REQUESTED';
export type CheckStatusName = PendingCheckStatusName | 'COMPLETED';
export declare function buildStatusFromCheckResult(checkSuiteOrRun: ResolvedCheckSuite | ResolvedCheckRun): BuildStatus;
export declare function combineBuildStatuses(...statuses: BuildStatus[]): {
    icon: string;
    classSuffix: string;
};
