import {
  BuildStatus,
  buildStatusFromCheckResult,
  buildStatusFromStatusContext,
  combineBuildStatuses
} from '../../lib/models/build-status';

import { assert } from '../helpers';

// The functions are typed against GraphQL results; specs pass bare objects,
// including deliberately unexpected values.
function fromContext(state: string) {
  return buildStatusFromStatusContext({ state } as never);
}

function fromCheck(status: string, conclusion?: string) {
  return buildStatusFromCheckResult({ status, conclusion } as never);
}

const PENDING = { icon: 'primitive-dot', classSuffix: 'pending' };
const SUCCESS = { icon: 'check', classSuffix: 'success' };
const FAILURE = { icon: 'x', classSuffix: 'failure' };
const ERROR = { icon: 'alert', classSuffix: 'failure' };
const ACTION_REQUIRED = { icon: 'bell', classSuffix: 'failure' };
const NEUTRAL = { icon: 'dash', classSuffix: 'neutral' };
const UNKNOWN = { icon: 'unverified', classSuffix: 'pending' };

describe('BuildStatus', () => {
  describe('from a status context', () => {
    for (let [state, expected] of [
      ['EXPECTED', PENDING],
      ['PENDING', PENDING],
      ['SUCCESS', SUCCESS],
      ['ERROR', ERROR],
      ['FAILURE', FAILURE],
      ['UNEXPECTED', UNKNOWN]
    ] as const) {
      it(`interprets ${state}`, () => {
        assert.deepEqual(fromContext(state), expected);
      });
    }
  });

  describe('from a check result', () => {
    for (let status of ['QUEUED', 'REQUESTED', 'IN_PROGRESS']) {
      it(`interprets a ${status} status`, () => {
        assert.deepEqual(fromCheck(status), PENDING);
      });
    }

    for (let [conclusion, expected] of [
      ['SUCCESS', SUCCESS],
      ['FAILURE', FAILURE],
      ['TIMED_OUT', ERROR],
      ['CANCELLED', ERROR],
      ['ACTION_REQUIRED', ACTION_REQUIRED],
      ['NEUTRAL', NEUTRAL],
      // Not in the original package; GitHub added these conclusions later.
      ['SKIPPED', NEUTRAL],
      ['STALE', UNKNOWN],
      ['STARTUP_FAILURE', ERROR]
    ] as const) {
      it(`interprets a ${conclusion} conclusion`, () => {
        assert.deepEqual(fromCheck('COMPLETED', conclusion), expected);
      });
    }

    it('interprets an unexpected status', () => {
      assert.deepEqual(fromCheck('WAT'), UNKNOWN);
    });

    it('interprets an unexpected conclusion', () => {
      assert.deepEqual(fromCheck('COMPLETED', 'HUH'), UNKNOWN);
    });
  });

  describe('combine', () => {
    let actionRequireds = [fromCheck('COMPLETED', 'ACTION_REQUIRED')];
    let pendings = [
      fromCheck('QUEUED'),
      fromCheck('IN_PROGRESS'),
      fromCheck('REQUESTED'),
      fromContext('EXPECTED'),
      fromContext('PENDING')
    ];
    let errors = [
      fromCheck('COMPLETED', 'TIMED_OUT'),
      fromCheck('COMPLETED', 'CANCELLED'),
      fromCheck('COMPLETED', 'STARTUP_FAILURE'),
      fromContext('ERROR')
    ];
    let failures = [fromCheck('COMPLETED', 'FAILURE'), fromContext('FAILURE')];
    let successes = [fromCheck('COMPLETED', 'SUCCESS'), fromContext('SUCCESS')];
    let neutrals = [
      fromCheck('COMPLETED', 'NEUTRAL'),
      fromCheck('COMPLETED', 'SKIPPED')
    ];
    let all = [
      ...actionRequireds,
      ...pendings,
      ...errors,
      ...failures,
      ...successes,
      ...neutrals
    ];

    // Asserts that `winner` beats each of `others`, in either order.
    function assertDominates(
      winners: BuildStatus[],
      others: BuildStatus[],
      expected: BuildStatus
    ) {
      for (let winner of winners) {
        for (let other of others) {
          assert.deepEqual(combineBuildStatuses(other, winner), expected);
          assert.deepEqual(combineBuildStatuses(winner, other), expected);
        }
      }
    }

    it('combines nothing into NEUTRAL', () => {
      assert.deepEqual(combineBuildStatuses(), NEUTRAL);
    });

    it('combines anything and ACTION_REQUIRED into ACTION_REQUIRED', () => {
      assertDominates(actionRequireds, all, ACTION_REQUIRED);
    });

    it('combines anything but ACTION_REQUIRED and ERROR into ERROR', () => {
      assertDominates(
        errors,
        [...errors, ...pendings, ...failures, ...successes, ...neutrals],
        ERROR
      );
    });

    it('combines anything but ACTION_REQUIRED or ERROR and FAILURE into FAILURE', () => {
      assertDominates(
        failures,
        [...pendings, ...failures, ...successes, ...neutrals],
        FAILURE
      );
    });

    it('combines anything but ACTION_REQUIRED, ERROR, or FAILURE and PENDING into PENDING', () => {
      assertDominates(pendings, [...pendings, ...successes, ...neutrals], PENDING);
    });

    it('combines SUCCESSes into SUCCESS', () => {
      assertDominates(successes, [...successes, ...neutrals], SUCCESS);
    });

    it('ignores NEUTRAL', () => {
      for (let neutral of neutrals) {
        for (let other of all) {
          assert.deepEqual(combineBuildStatuses(other, neutral), other);
          assert.deepEqual(combineBuildStatuses(neutral, other), other);
        }
      }
    });

    it('combines NEUTRALs into NEUTRAL', () => {
      assert.deepEqual(combineBuildStatuses(neutrals[0], neutrals[0]), NEUTRAL);
    });
  });
});
