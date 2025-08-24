'use strict';

var eventKit = require('../../event-kit-C8-2dERA.js');
var lib_getRepoPipelineManager = require('../../lib/get-repo-pipeline-manager.js');
var lib_models_operationStateObserver = require('../../lib/models/operation-state-observer.js');
var lib_models_repository = require('../../lib/models/repository.js');
var spec_helpers = require('../helpers.js');
require('../../index-Bd1Ept0Z.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../lib/action-pipeline.js');
require('../../git-shell-out-strategy-Chrx3bGS.js');
require('../../index-CIp3_uWr.js');
require('electron');
require('child_process');
require('dugite');
require('os');
require('what-the-status');
require('../../lib/async-queue.js');
require('../../lib/git-prompt-server.js');
require('net');
require('../../helpers-DimZuspN.js');
require('atom');
require('events');
require('../../solid-z-Hc6QoT.js');
require('../../lib/atom/pane-item.js');
require('../../web-A_fTijwr.js');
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
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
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
require('../../lib/models/event-logger.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/file-system-change-observer.js');
require('../utils.js');

// TODO: Revisit when we can externalize the test runner.
xdescribe('OperationStateObserver', () => {
  let atomEnv, repository, observer, subs, handler;
  beforeEach(async () => {
    atomEnv = global.buildAtomEnvironment();
    handler = jasmine.createSpy('spy');
    const {
      localRepoPath
    } = await spec_helpers.setUpLocalAndRemoteRepositories('multiple-commits');
    repository = new lib_models_repository(localRepoPath, null, {
      pipelineManager: lib_getRepoPipelineManager({
        confirm: () => true,
        notifications: atomEnv.notifications,
        workspace: atomEnv.workspace
      })
    });
    await repository.getLoadPromise();
    subs = new eventKit.eventKitExports.CompositeDisposable();
  });
  afterEach(() => {
    observer && observer.dispose();
    subs.dispose();
    // @ts-ignore
    atomEnv.destroy();
  });
  it('triggers an update event when the observed repository completes an operation', async () => {
    observer = new lib_models_operationStateObserver.default(repository, lib_models_operationStateObserver.PUSH);
    subs.add(observer.onDidComplete(handler));
    const operation = repository.push('master');
    spec_helpers.assert.isFalse(handler.called);
    await operation;
    spec_helpers.assert.isTrue(handler.called);
  });
  it('does not trigger an update event when the observed repository is unchanged', async () => {
    observer = new lib_models_operationStateObserver.default(repository, lib_models_operationStateObserver.FETCH);
    subs.add(observer.onDidComplete(handler));
    await repository.push('master');
    spec_helpers.assert.isFalse(handler.called);
  });
  it('subscribes to multiple events', async () => {
    observer = new lib_models_operationStateObserver.default(repository, lib_models_operationStateObserver.FETCH, lib_models_operationStateObserver.PUSH);
    subs.add(observer.onDidComplete(handler));
    await repository.push('master');
    spec_helpers.assert.strictEqual(handler.callCount, 1);
    await repository.fetch('master');
    spec_helpers.assert.strictEqual(handler.callCount, 2);
    await repository.pull('master', {
      remoteName: 'origin'
    });
    spec_helpers.assert.strictEqual(handler.callCount, 2);
  });
});
