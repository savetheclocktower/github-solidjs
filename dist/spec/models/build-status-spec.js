'use strict';

var lib_models_buildStatus = require('../../lib/models/build-status.js');
var spec_helpers = require('../helpers.js');
require('../../lib/solid-setup.js');
require('../../web.js');
require('../../solid.js');
require('@electron/remote');
require('atom');
require('../../dedent.js');
require('electron');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../event-kit.js');
require('../../helpers.js');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../utils.js');

// The functions are typed against GraphQL results; specs pass bare objects,
// including deliberately unexpected values.
function fromContext(state) {
  return lib_models_buildStatus.buildStatusFromStatusContext({
    state
  });
}
function fromCheck(status, conclusion) {
  return lib_models_buildStatus.buildStatusFromCheckResult({
    status,
    conclusion
  });
}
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
const UNKNOWN = {
  icon: 'unverified',
  classSuffix: 'pending'
};
describe('BuildStatus', () => {
  describe('from a status context', () => {
    for (let [state, expected] of [['EXPECTED', PENDING], ['PENDING', PENDING], ['SUCCESS', SUCCESS], ['ERROR', ERROR], ['FAILURE', FAILURE], ['UNEXPECTED', UNKNOWN]]) {
      it(`interprets ${state}`, () => {
        spec_helpers.assert.deepEqual(fromContext(state), expected);
      });
    }
  });
  describe('from a check result', () => {
    for (let status of ['QUEUED', 'REQUESTED', 'IN_PROGRESS']) {
      it(`interprets a ${status} status`, () => {
        spec_helpers.assert.deepEqual(fromCheck(status), PENDING);
      });
    }
    for (let [conclusion, expected] of [['SUCCESS', SUCCESS], ['FAILURE', FAILURE], ['TIMED_OUT', ERROR], ['CANCELLED', ERROR], ['ACTION_REQUIRED', ACTION_REQUIRED], ['NEUTRAL', NEUTRAL],
    // Not in the original package; GitHub added these conclusions later.
    ['SKIPPED', NEUTRAL], ['STALE', UNKNOWN], ['STARTUP_FAILURE', ERROR]]) {
      it(`interprets a ${conclusion} conclusion`, () => {
        spec_helpers.assert.deepEqual(fromCheck('COMPLETED', conclusion), expected);
      });
    }
    it('interprets an unexpected status', () => {
      spec_helpers.assert.deepEqual(fromCheck('WAT'), UNKNOWN);
    });
    it('interprets an unexpected conclusion', () => {
      spec_helpers.assert.deepEqual(fromCheck('COMPLETED', 'HUH'), UNKNOWN);
    });
  });
  describe('combine', () => {
    let actionRequireds = [fromCheck('COMPLETED', 'ACTION_REQUIRED')];
    let pendings = [fromCheck('QUEUED'), fromCheck('IN_PROGRESS'), fromCheck('REQUESTED'), fromContext('EXPECTED'), fromContext('PENDING')];
    let errors = [fromCheck('COMPLETED', 'TIMED_OUT'), fromCheck('COMPLETED', 'CANCELLED'), fromCheck('COMPLETED', 'STARTUP_FAILURE'), fromContext('ERROR')];
    let failures = [fromCheck('COMPLETED', 'FAILURE'), fromContext('FAILURE')];
    let successes = [fromCheck('COMPLETED', 'SUCCESS'), fromContext('SUCCESS')];
    let neutrals = [fromCheck('COMPLETED', 'NEUTRAL'), fromCheck('COMPLETED', 'SKIPPED')];
    let all = [...actionRequireds, ...pendings, ...errors, ...failures, ...successes, ...neutrals];
    // Asserts that `winner` beats each of `others`, in either order.
    function assertDominates(winners, others, expected) {
      for (let winner of winners) {
        for (let other of others) {
          spec_helpers.assert.deepEqual(lib_models_buildStatus.combineBuildStatuses(other, winner), expected);
          spec_helpers.assert.deepEqual(lib_models_buildStatus.combineBuildStatuses(winner, other), expected);
        }
      }
    }
    it('combines nothing into NEUTRAL', () => {
      spec_helpers.assert.deepEqual(lib_models_buildStatus.combineBuildStatuses(), NEUTRAL);
    });
    it('combines anything and ACTION_REQUIRED into ACTION_REQUIRED', () => {
      assertDominates(actionRequireds, all, ACTION_REQUIRED);
    });
    it('combines anything but ACTION_REQUIRED and ERROR into ERROR', () => {
      assertDominates(errors, [...errors, ...pendings, ...failures, ...successes, ...neutrals], ERROR);
    });
    it('combines anything but ACTION_REQUIRED or ERROR and FAILURE into FAILURE', () => {
      assertDominates(failures, [...pendings, ...failures, ...successes, ...neutrals], FAILURE);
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
          spec_helpers.assert.deepEqual(lib_models_buildStatus.combineBuildStatuses(other, neutral), other);
          spec_helpers.assert.deepEqual(lib_models_buildStatus.combineBuildStatuses(neutral, other), other);
        }
      }
    });
    it('combines NEUTRALs into NEUTRAL', () => {
      spec_helpers.assert.deepEqual(lib_models_buildStatus.combineBuildStatuses(neutrals[0], neutrals[0]), NEUTRAL);
    });
  });
});
