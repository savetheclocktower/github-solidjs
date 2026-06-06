// Commit or pull request build status, unified from those derived from the
// Checks API and the Status API.
import {
  CheckConclusionState // CheckRun,
  // CheckSuite
} from '@octokit/graphql-schema';

import { CheckRun, ResolvedCheckRun } from '../views/check-run-view';
import { CheckSuite, ResolvedCheckSuite } from '../views/check-suite-view';

// import { CheckRun } from '../views/check-run-view';

export interface BuildStatus {
  icon: string;
  classSuffix: string;
}

const DEFAULT = {
  icon: 'unverified',
  classSuffix: 'pending'
} satisfies BuildStatus;

const PENDING = {
  icon: 'primitive-dot',
  classSuffix: 'pending'
} satisfies BuildStatus;

const SUCCESS = {
  icon: 'check',
  classSuffix: 'success'
} satisfies BuildStatus;

const FAILURE = {
  icon: 'x',
  classSuffix: 'failure'
} satisfies BuildStatus;

const ERROR = {
  icon: 'alert',
  classSuffix: 'failure'
} satisfies BuildStatus;

const ACTION_REQUIRED = {
  icon: 'bell',
  classSuffix: 'failure'
} satisfies BuildStatus;

const NEUTRAL = {
  icon: 'dash',
  classSuffix: 'neutral'
} satisfies BuildStatus;

const SKIPPED = {
  icon: 'dash',
  classSuffix: 'neutral'
} satisfies BuildStatus;

const STALE = {
  icon: 'unverified',
  classSuffix: 'pending'
} satisfies BuildStatus;

const STARTUP_FAILURE = {
  icon: 'alert',
  classSuffix: 'failure'
} satisfies BuildStatus;

const STATUS_CONTEXT_MAP: Record<StatusContextName, BuildStatus> = {
  EXPECTED: PENDING,
  PENDING,
  SUCCESS,
  ERROR,
  FAILURE
};

export type StatusContextName =
  | 'EXPECTED'
  | 'PENDING'
  | 'SUCCESS'
  | 'ERROR'
  | 'FAILURE';

export function buildStatusFromStatusContext({
  state
}: {
  state?: StatusContextName;
}) {
  if (!state) return DEFAULT;
  return STATUS_CONTEXT_MAP[state] || DEFAULT;
}

export type PendingCheckStatusName = 'QUEUED' | 'IN_PROGRESS' | 'REQUESTED';
export type CheckStatusName = PendingCheckStatusName | 'COMPLETED';

const PENDING_CHECK_STATUSES = new Set<PendingCheckStatusName>([
  'QUEUED',
  'IN_PROGRESS',
  'REQUESTED'
]);

function isPendingCheckName(name: any): name is PendingCheckStatusName {
  return PENDING_CHECK_STATUSES.has(name);
}

const COMPLETED_CHECK_CONCLUSION_MAP: Record<
  CheckConclusionState,
  BuildStatus
> = {
  SUCCESS,
  FAILURE,
  TIMED_OUT: ERROR,
  CANCELLED: ERROR,
  ACTION_REQUIRED,
  NEUTRAL,
  SKIPPED,
  STALE,
  STARTUP_FAILURE
};

export function buildStatusFromCheckResult(
  checkSuiteOrRun: ResolvedCheckSuite | ResolvedCheckRun
) {
  if (isPendingCheckName(checkSuiteOrRun.status)) {
    return PENDING;
  } else if (
    checkSuiteOrRun.status === 'COMPLETED' &&
    checkSuiteOrRun.conclusion
  ) {
    return (
      COMPLETED_CHECK_CONCLUSION_MAP[checkSuiteOrRun.conclusion] || DEFAULT
    );
  } else {
    return DEFAULT;
  }
}

const STATUS_PRIORITY: BuildStatus[] = [
  DEFAULT,
  NEUTRAL,
  SUCCESS,
  PENDING,
  FAILURE,
  ERROR,
  ACTION_REQUIRED
];

export function combineBuildStatuses(...statuses: BuildStatus[]) {
  let highestPriority = 0;
  let highestPriorityStatus = NEUTRAL;
  for (const status of statuses) {
    const priority = STATUS_PRIORITY.indexOf(status);
    if (priority > highestPriority) {
      highestPriority = priority;
      highestPriorityStatus = status;
    }
  }
  return highestPriorityStatus;
}
