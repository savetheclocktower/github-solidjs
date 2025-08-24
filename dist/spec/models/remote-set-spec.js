'use strict';

var lib_models_remote = require('../../lib/models/remote.js');
var lib_models_remoteSet = require('../../lib/models/remote-set.js');
var spec_helpers = require('../helpers.js');
require('../../lib/models/endpoint.js');
require('../../helpers-DimZuspN.js');
require('atom');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../solid-z-Hc6QoT.js');
require('../../lib/atom/pane-item.js');
require('../../web-A_fTijwr.js');
require('../../event-kit-C8-2dERA.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../../lib/views/loading-view.js');
require('../../lib/models/author.js');
require('../../index-Br9Te2i6.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/octicon.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/atom/keystroke.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/containers/commit-detail-container.js');
require('../../lib/views/observe-model.js');
require('../../lib/models/model-observer.js');
require('../../lib/controllers/commit-detail-controller.js');
require('../../lib/views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../git-shell-out-strategy-Chrx3bGS.js');
require('../../index-CIp3_uWr.js');
require('electron');
require('child_process');
require('dugite');
require('what-the-status');
require('../../lib/async-queue.js');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/worker-manager.js');
require('querystring');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../lib/models/discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../utils.js');

describe('RemoteSet', function () {
  const remotes = [new lib_models_remote.default('origin', 'git@github.com:origin/repo.git'), new lib_models_remote.default('upstream', 'git@github.com:upstream/repo.git')];
  it('creates an empty set', function () {
    const set = new lib_models_remoteSet();
    spec_helpers.assert.isTrue(set.isEmpty());
    spec_helpers.assert.strictEqual(set.size(), 0);
  });
  it('creates a set containing one or more Remotes', function () {
    const set = new lib_models_remoteSet(remotes);
    spec_helpers.assert.isFalse(set.isEmpty());
    spec_helpers.assert.strictEqual(set.size(), 2);
  });
  it('retrieves a Remote from the set by name', function () {
    const set = new lib_models_remoteSet(remotes);
    const remote = set.withName('upstream');
    spec_helpers.assert.strictEqual(remote, remotes[1]);
  });
  it('returns a nullRemote for unknown remote names', function () {
    const set = new lib_models_remoteSet(remotes);
    const remote = set.withName('unknown');
    spec_helpers.assert.isFalse(remote.isPresent());
  });
  it('iterates over the Remotes', function () {
    const set = new lib_models_remoteSet(remotes);
    spec_helpers.assert.deepEqual(Array.from(set), remotes);
  });
  it('filters remotes by a predicate', function () {
    const set0 = new lib_models_remoteSet(remotes);
    const set1 = set0.filter(remote => remote.getName() === 'upstream');
    spec_helpers.assert.notStrictEqual(set0, set1);
    spec_helpers.assert.isTrue(set1.withName('upstream').isPresent());
    spec_helpers.assert.isFalse(set1.withName('origin1').isPresent());
  });
  it('identifies all remotes that correspond to a GitHub repository', function () {
    const set = new lib_models_remoteSet([new lib_models_remote.default('no0', 'git@github.com:aaa/bbb.git'), new lib_models_remote.default('yes1', 'git@github.com:xxx/yyy.git'), new lib_models_remote.default('yes2', 'https://github.com/xxx/yyy.git'), new lib_models_remote.default('no3', 'git@github.com:aaa/yyy.git'), new lib_models_remote.default('no4', 'git@elsewhere.com:nnn/qqq.git')]);
    const chosen = set.matchingGitHubRepository('xxx', 'yyy');
    spec_helpers.assert.sameMembers(chosen.map(remote => remote.getName()), ['yes1', 'yes2']);
    spec_helpers.assert.lengthOf(set.matchingGitHubRepository('no', 'no'), 0);
  });
  describe('the most-used protocol', function () {
    it('defaults to the first option if no remotes are present', function () {
      spec_helpers.assert.strictEqual(new lib_models_remoteSet().mostUsedProtocol(['https', 'ssh']), 'https');
      spec_helpers.assert.strictEqual(new lib_models_remoteSet().mostUsedProtocol(['ssh', 'https']), 'ssh');
    });
    it('returns the most frequently occurring protocol', function () {
      const set = new lib_models_remoteSet([new lib_models_remote.default('one', 'https://github.com/aaa/bbb.git'), new lib_models_remote.default('two', 'https://github.com/aaa/ccc.git'), new lib_models_remote.default('four', 'git@github.com:aaa/bbb.git'), new lib_models_remote.default('five', 'git@github.com:ddd/zzz.git'), new lib_models_remote.default('six', 'ssh://git@github.com:aaa/bbb.git')]);
      spec_helpers.assert.strictEqual(set.mostUsedProtocol(['https', 'ssh']), 'ssh');
    });
    it('ignores protocols not in the provided set', function () {
      const set = new lib_models_remoteSet([new lib_models_remote.default('one', 'http://github.com/aaa/bbb.git'), new lib_models_remote.default('two', 'http://github.com/aaa/ccc.git'), new lib_models_remote.default('three', 'git@github.com:aaa/bbb.git'), new lib_models_remote.default('four', 'git://github.com:aaa/bbb.git'), new lib_models_remote.default('five', 'git://github.com:ccc/ddd.git')]);
      spec_helpers.assert.strictEqual(set.mostUsedProtocol(['https', 'ssh']), 'ssh');
    });
  });
});
