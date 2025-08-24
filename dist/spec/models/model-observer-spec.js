'use strict';

var eventKit = require('../../event-kit-C8-2dERA.js');
var lib_models_modelObserver = require('../../lib/models/model-observer.js');
var spec_helpers = require('../helpers.js');
require('atom');
require('../../index-Bd1Ept0Z.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../helpers-DimZuspN.js');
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
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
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

class Model {
  constructor(a, b) {
    this.emitter = new eventKit.eventKitExports.Emitter();
    this.a = a;
    this.b = b;
  }
  fetchA() {
    return new Promise(res => res(this.a));
  }
  fetchB() {
    return new Promise(res => res(this.b));
  }
  onDidUpdate(cb) {
    return this.emitter.on('did-update', cb);
  }
  didUpdate() {
    return this.emitter.emit('did-update');
  }
  destroy() {
    this.emitter.dispose();
  }
}
describe('ModelObserver', function () {
  let model1, model2, observer, fetchDataStub, didUpdateStub;
  beforeEach(function () {
    model1 = new Model('a', 'b');
    model2 = new Model('A', 'B');
    spyOn(model1, 'fetchA').andCallThrough();
    spyOn(model1, 'fetchB').andCallThrough();
    spyOn(model2, 'fetchA').andCallThrough();
    spyOn(model2, 'fetchB').andCallThrough();
    didUpdateStub = jasmine.createSpy('didUpdate');
    fetchDataStub = jasmine.createSpy('fetchData').andCallFake(async model => {
      return {
        a: await model.fetchA(),
        b: await model.fetchB()
      };
    });
    observer = new lib_models_modelObserver({
      fetchData: fetchDataStub,
      didUpdate: didUpdateStub
    });
  });
  afterEach(function () {
    model1.destroy();
    model2.destroy();
  });
  it('fetches data asynchronously when the active model is set', async function () {
    observer.setActiveModel(model1);
    spec_helpers.assert.equal(didUpdateStub.callCount, 1);
    spec_helpers.assert.equal(observer.getActiveModel(), model1);
    expect(didUpdateStub).toHaveBeenCalledWith(model1);
    spec_helpers.assert.isNull(observer.getActiveModelData());
    await observer.lastFetchDataPromise;
    spec_helpers.assert.equal(model1.fetchA.callCount, 1);
    spec_helpers.assert.equal(model1.fetchB.callCount, 1);
    spec_helpers.assert.equal(didUpdateStub.callCount, 2);
    expect(didUpdateStub).toHaveBeenCalledWith(model1);
    spec_helpers.assert.deepEqual(observer.getActiveModelData(), {
      a: 'a',
      b: 'b'
    });
    observer.setActiveModel(model2);
    spec_helpers.assert.equal(observer.getActiveModel(), model2);
    spec_helpers.assert.equal(didUpdateStub.callCount, 3);
    expect(didUpdateStub).toHaveBeenCalledWith(model2);
    spec_helpers.assert.isNull(observer.getActiveModelData());
    await observer.lastFetchDataPromise;
    spec_helpers.assert.equal(model2.fetchA.callCount, 1);
    spec_helpers.assert.equal(model2.fetchB.callCount, 1);
    spec_helpers.assert.equal(didUpdateStub.callCount, 4);
    spec_helpers.assert.deepEqual(observer.getActiveModelData(), {
      a: 'A',
      b: 'B'
    });
    observer.setActiveModel(null);
    spec_helpers.assert.isNull(observer.getActiveModel());
    spec_helpers.assert.isNull(observer.getActiveModelData());
    spec_helpers.assert.equal(didUpdateStub.callCount, 5);
    expect(didUpdateStub).toHaveBeenCalledWith(null);
  });
  it('fetches data asynchronously when the model is updated', async function () {
    observer.setActiveModel(model1);
    await observer.lastFetchDataPromise;
    spec_helpers.assert.equal(model1.fetchA.callCount, 1);
    spec_helpers.assert.equal(model1.fetchB.callCount, 1);
    spec_helpers.assert.equal(didUpdateStub.callCount, 2);
    spec_helpers.assert.deepEqual(observer.getActiveModelData(), {
      a: 'a',
      b: 'b'
    });
    model1.a = 'Ayy';
    model1.b = 'Bee';
    model1.didUpdate();
    await observer.lastFetchDataPromise;
    spec_helpers.assert.equal(model1.fetchA.callCount, 2);
    spec_helpers.assert.equal(model1.fetchB.callCount, 2);
    spec_helpers.assert.equal(didUpdateStub.callCount, 3);
    spec_helpers.assert.deepEqual(observer.getActiveModelData(), {
      a: 'Ayy',
      b: 'Bee'
    });
  });
  it('enqueues a fetch if the model changes during a fetch', async function () {
    observer.setActiveModel(model1);
    await observer.lastFetchDataPromise;
    spec_helpers.assert.equal(model1.fetchA.callCount, 1);
    spec_helpers.assert.equal(model1.fetchB.callCount, 1);
    spec_helpers.assert.equal(didUpdateStub.callCount, 2);
    spec_helpers.assert.deepEqual(observer.getActiveModelData(), {
      a: 'a',
      b: 'b'
    });
    fetchDataStub.reset();
    didUpdateStub.reset();
    // Update once...
    model1.didUpdate();
    // fetchData called immediately
    spec_helpers.assert.equal(fetchDataStub.callCount, 1);
    // Update again on same tick
    model1.didUpdate();
    // second fetchData not yet called
    spec_helpers.assert.equal(fetchDataStub.callCount, 1);
    spec_helpers.assert.equal(didUpdateStub.callCount, 0);
    await observer.lastFetchDataPromise;
    spec_helpers.assert.equal(didUpdateStub.callCount, 1);
    // second fetchData started immediatelay after previous one ends
    spec_helpers.assert.equal(fetchDataStub.callCount, 2);
    await observer.lastFetchDataPromise;
    spec_helpers.assert.equal(didUpdateStub.callCount, 2);
  });
  it('enqueues at most one pending fetch', async function () {
    observer.setActiveModel(model1);
    await observer.lastFetchDataPromise;
    spec_helpers.assert.equal(model1.fetchA.callCount, 1);
    spec_helpers.assert.equal(model1.fetchB.callCount, 1);
    spec_helpers.assert.equal(didUpdateStub.callCount, 2);
    spec_helpers.assert.deepEqual(observer.getActiveModelData(), {
      a: 'a',
      b: 'b'
    });
    fetchDataStub.reset();
    didUpdateStub.reset();
    // Update once...
    model1.didUpdate();
    // fetchData called immediately
    spec_helpers.assert.equal(fetchDataStub.callCount, 1);
    for (let i = 0; i < 10; i++) {
      model1.didUpdate();
    }
    // no updates triggered immediate fetches
    spec_helpers.assert.equal(fetchDataStub.callCount, 1);
    spec_helpers.assert.equal(didUpdateStub.callCount, 0);
    await observer.lastFetchDataPromise;
    spec_helpers.assert.equal(didUpdateStub.callCount, 1);
    // Second fetchData started immediatelay after previous one ends
    spec_helpers.assert.equal(fetchDataStub.callCount, 2);
    await observer.lastFetchDataPromise;
    spec_helpers.assert.equal(didUpdateStub.callCount, 2);
    // None of the other 9 updates trigger, as they were essentially duplicates.
    spec_helpers.assert.equal(fetchDataStub.callCount, 2);
  });
  it('clears any pending update and fetches immediately when the active model is set', async function () {
    observer.setActiveModel(model1);
    await observer.lastFetchDataPromise;
    spec_helpers.assert.equal(model1.fetchA.callCount, 1);
    spec_helpers.assert.equal(model1.fetchB.callCount, 1);
    spec_helpers.assert.equal(didUpdateStub.callCount, 2);
    spec_helpers.assert.deepEqual(observer.getActiveModelData(), {
      a: 'a',
      b: 'b'
    });
    fetchDataStub.reset();
    didUpdateStub.reset();
    // Update once...
    model1.didUpdate();
    // fetchData called immediately
    spec_helpers.assert.equal(fetchDataStub.callCount, 1);
    // Update again ...
    model1.didUpdate();
    const originalFetchPromise = observer.lastFetchDataPromise;
    observer.setActiveModel(model2);
    // Model changed, so we fetch new data immediately
    spec_helpers.assert.equal(fetchDataStub.callCount, 2);
    expect(fetchDataStub).toHaveBeenCalledWith(model2);
    await originalFetchPromise;
    // Original fetch data has been discarded as it is now stale
    spec_helpers.assert.isNull(observer.getActiveModelData());
    await observer.lastFetchDataPromise;
    // The previously pending fetch does not occur
    spec_helpers.assert.equal(fetchDataStub.callCount, 2);
    spec_helpers.assert.deepEqual(observer.getActiveModelData(), {
      a: 'A',
      b: 'B'
    });
  });
});
