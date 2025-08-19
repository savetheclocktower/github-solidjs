// Commit or pull request build status, unified from those derived from the
// Checks API and the Status API.

interface BuildStatus {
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
  classSuffix: 'neutral',
} satisfies BuildStatus;

const STATUS_CONTEXT_MAP: Record<StatusContextName, BuildStatus> = {
  EXPECTED: PENDING,
  PENDING,
  SUCCESS,
  ERROR,
  FAILURE
};

type StatusContextName = 'EXPECTED' | 'PENDING' | 'SUCCESS' | 'ERROR' | 'FAILURE';

export function buildStatusFromStatusContext(
  { state }: { state: StatusContextName }
) {
  return STATUS_CONTEXT_MAP[state] || DEFAULT;
}

type PendingCheckName = 'QUEUED' | 'IN_PROGRESS' | 'REQUESTED';

const PENDING_CHECK_STATUSES = new Set<string>(
  ['QUEUED', 'IN_PROGRESS', 'REQUESTED']
);

// function isPendingCheckName (name: string): name is PendingCheckName {
//   return PENDING_CHECK_STATUSES.has(name);
// }

type CompletedCheckName = 'SUCCESS' | 'FAILURE' | 'TIMED_OUT' | 'CANCELLED' |
  'ACTION_REQUIRED' | 'NEUTRAL';

const COMPLETED_CHECK_CONCLUSION_MAP: Record<CompletedCheckName, BuildStatus> = {
  SUCCESS,
  FAILURE,
  TIMED_OUT: ERROR,
  CANCELLED: ERROR,
  ACTION_REQUIRED,
  NEUTRAL
};

export function buildStatusFromCheckResult(
  { status, conclusion }: {
    status: PendingCheckName | 'COMPLETED',
    conclusion: CompletedCheckName
  }
) {
  if (PENDING_CHECK_STATUSES.has(status)) {
    return PENDING;
  } else if (status === 'COMPLETED') {
    return COMPLETED_CHECK_CONCLUSION_MAP[conclusion] || DEFAULT;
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
