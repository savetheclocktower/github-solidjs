'use strict';

var eventKit = require('../../event-kit-C8-2dERA.js');
var path = require('path');
var lib_models_workdirContext = require('../../lib/models/workdir-context.js');
var spec_helpers = require('../helpers.js');
require('../../helpers-DimZuspN.js');
require('atom');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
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
require('../../lib/models/conflicts/resolution-progress.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../index-CIp3_uWr.js');
require('electron');
require('../../lib/models/repository.js');
require('../../lib/action-pipeline.js');
require('../../git-shell-out-strategy-Chrx3bGS.js');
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
require('../../lib/models/repository-states/too-large.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../utils.js');

describe('WorkdirContext', function () {
  let context;
  let workingDirectory;
  let subs;
  let mockPromptCallback;
  beforeEach(async function () {
    workingDirectory = await spec_helpers.cloneRepository('three-files');
    subs = new eventKit.eventKitExports.CompositeDisposable();
    spyOn(window, 'addEventListener').andCallThrough();
    spyOn(window, 'removeEventListener').andCallThrough();
    spyOn(atom.workspace, 'observeTextEditors').andCallFake(() => new eventKit.eventKitExports.Disposable());
    mockPromptCallback = query => 'reply';
    context = new lib_models_workdirContext(workingDirectory, {
      window,
      workspace: atom.workspace,
      promptCallback: mockPromptCallback
    });
  });
  afterEach(async function () {
    context && (await context.destroy());
    subs.dispose();
  });
  it('returns synchronous models in their initial states', function () {
    spec_helpers.assert.isTrue(context.getRepository().isLoading());
    spec_helpers.assert.isTrue(context.getResolutionProgress().isEmpty());
    spec_helpers.assert.isFalse(context.getChangeObserver().isStarted());
  });
  it('starts the change observer after the repository loads', async function () {
    const observer = context.getChangeObserver();
    await context.getObserverStartedPromise();
    spec_helpers.assert.isTrue(observer.isStarted());
  });
  it('configures the repository with a prompt callback', async function () {
    const repo = context.getRepository();
    await repo.getLoadPromise();
    // @ts-ignore Proxy
    for (const strategy of repo.git.getImplementers()) {
      spec_helpers.assert.strictEqual(strategy.prompt, mockPromptCallback);
    }
  });
  it('notifies the repository on any filesystem change', async function () {
    const repo = context.getRepository();
    await context.getRepositoryStatePromise('Present');
    spyOn(repo, 'observeFilesystemChange').andCallThrough();
    const events = [{
      path: path.join('a', 'b', 'c'),
      action: 'modified'
    }];
    context.getChangeObserver().didChange(events);
    expect(repo.observeFilesystemChange).toHaveBeenCalledWith(events);
  });
  it('re-emits an event on workdir or head change', async function () {
    const listener = jasmine.createSpy('listener');
    subs.add(context.onDidChangeWorkdirOrHead(listener));
    await context.getRepositoryStatePromise('Present');
    context.getChangeObserver().didChangeWorkdirOrHead();
    expect(listener).toHaveBeenCalled();
  });
  it('destroys the repository on destroy()', async function () {
    await context.getRepositoryStatePromise('Present');
    const repo = context.getRepository();
    await context.destroy();
    spec_helpers.assert.isTrue(repo.isDestroyed());
  });
  it('stops the change observer on destroy()', async function () {
    await context.getObserverStartedPromise();
    await context.destroy();
    await spec_helpers.assert.isFalse(context.getChangeObserver().isStarted());
  });
  it('can be destroyed twice', async function () {
    spec_helpers.assert.isFalse(context.isDestroyed());
    await context.destroy();
    spec_helpers.assert.isTrue(context.isDestroyed());
    await context.destroy();
    spec_helpers.assert.isTrue(context.isDestroyed());
  });
  it('exports a singleton containing a Repository in the absent state', function () {
    spec_helpers.assert.isTrue(lib_models_workdirContext.absent().getRepository().isAbsent());
  });
  it('can be constructed containing an undetermined Repository that acts absent', function () {
    const undetermined = lib_models_workdirContext.guess({});
    spec_helpers.assert.isTrue(undetermined.getRepository().isUndetermined());
    spec_helpers.assert.isFalse(undetermined.getRepository().showGitTabLoading());
    spec_helpers.assert.isTrue(undetermined.getRepository().showGitTabInit());
  });
  it("can be constructed containing an undetermined Repository that acts like it's loading", function () {
    const undetermined = lib_models_workdirContext.guess({
      projectPathCount: 1
    });
    spec_helpers.assert.isTrue(undetermined.getRepository().isUndetermined());
    spec_helpers.assert.isTrue(undetermined.getRepository().showGitTabLoading());
    spec_helpers.assert.isFalse(undetermined.getRepository().showGitTabInit());
  });
});
