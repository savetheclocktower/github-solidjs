'use strict';

// Commit or pull request build status, unified from those derived from the
// Checks API and the Status API.
const DEFAULT = {
  icon: 'unverified',
  classSuffix: 'pending'
};
const PENDING = {
  icon: 'primitive-dot',
  classSuffix: 'pending'
};
const SUCCESS = {
  icon: 'check',
  classSuffix: 'success'
};
const FAILURE = {
  icon: 'x',
  classSuffix: 'failure'
};
const ERROR = {
  icon: 'alert',
  classSuffix: 'failure'
};
const ACTION_REQUIRED = {
  icon: 'bell',
  classSuffix: 'failure'
};
const NEUTRAL = {
  icon: 'dash',
  classSuffix: 'neutral'
};
const SKIPPED = {
  icon: 'dash',
  classSuffix: 'neutral'
};
const STALE = {
  icon: 'unverified',
  classSuffix: 'pending'
};
const STARTUP_FAILURE = {
  icon: 'alert',
  classSuffix: 'failure'
};
const STATUS_CONTEXT_MAP = {
  EXPECTED: PENDING,
  PENDING,
  SUCCESS,
  ERROR,
  FAILURE
};
function buildStatusFromStatusContext({
  state
}) {
  if (!state) return DEFAULT;
  return STATUS_CONTEXT_MAP[state] || DEFAULT;
}
const PENDING_CHECK_STATUSES = new Set(['QUEUED', 'IN_PROGRESS', 'REQUESTED']);
function isPendingCheckName(name) {
  return PENDING_CHECK_STATUSES.has(name);
}
const COMPLETED_CHECK_CONCLUSION_MAP = {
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
function buildStatusFromCheckResult(checkSuiteOrRun) {
  if (isPendingCheckName(checkSuiteOrRun.status)) {
    return PENDING;
  } else if (checkSuiteOrRun.status === 'COMPLETED' && checkSuiteOrRun.conclusion) {
    return COMPLETED_CHECK_CONCLUSION_MAP[checkSuiteOrRun.conclusion] || DEFAULT;
  } else {
    return DEFAULT;
  }
}
const STATUS_PRIORITY = [DEFAULT, NEUTRAL, SUCCESS, PENDING, FAILURE, ERROR, ACTION_REQUIRED];
function combineBuildStatuses(...statuses) {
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

exports.buildStatusFromCheckResult = buildStatusFromCheckResult;
exports.buildStatusFromStatusContext = buildStatusFromStatusContext;
exports.combineBuildStatuses = combineBuildStatuses;
