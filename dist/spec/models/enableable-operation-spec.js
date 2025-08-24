'use strict';

var lib_models_enableableOperation = require('../../lib/models/enableable-operation.js');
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
require('../../event-kit-C8-2dERA.js');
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

function isSetterFunctionValue(item) {
  return typeof item === 'function' && item.length === 1;
}
function createFakeSignal(initialValue) {
  let value = initialValue;
  let asyncBehavior = false;
  let getter = () => value;
  let promise = null;
  let resolve = null;
  let setter = async newValue => {
    if (asyncBehavior) {
      promise = new Promise(r => resolve = r);
      await promise;
    }
    if (isSetterFunctionValue(newValue)) {
      value = newValue(value);
    } else {
      value = newValue;
    }
  };
  let waitForPromise = async () => {
    if (!resolve) return;
    resolve();
  };
  let toggleAsyncBehavior = enabled => {
    asyncBehavior = enabled;
  };
  return [getter, setter, {
    toggleAsyncBehavior,
    waitForPromise
  }];
}
//
//
// class ComponentLike {
//   state: boolean;
//   beforeRenderPromise: Promise<void> | null = null;
//   resolveBeforeRenderPromise: (() => void) | null = null;
//   constructor() {
//     this.state = false;
//     this.beforeRenderPromise = null;
//   }
//
//   simulateAsyncRender() {
//     this.beforeRenderPromise = new Promise<void>((resolve) => {
//       this.resolveBeforeRenderPromise = resolve;
//     });
//   }
//
//   async setState(
//     changeCb: (state: ComponentLike['state']) => ComponentLike['state'],
//     afterCb: () => () => unknown
//   ) {
//     // Simulate an asynchronous render.
//     if (this.beforeRenderPromise) {
//       await this.beforeRenderPromise;
//     }
//     const after = changeCb(this.state);
//     this.state = after !== undefined ? after : this.state;
//     if (afterCb) {
//       afterCb();
//     }
//   }
// }
describe('EnableableOperation', () => {
  let callback;
  let op;
  const REASON = Symbol('reason');
  beforeEach(() => {
    callback = jasmine.createSpy();
    op = new lib_models_enableableOperation(callback);
  });
  it('defaults to being enabled', async () => {
    callback.andReturn(123);
    expect(op.isEnabled()).toBe(true);
    expect(await op.run()).toBe(123);
  });
  it('may be disabled with a message', async () => {
    const disabled = op.disable(REASON, "I don't want to");
    expect(disabled).not.toBe(op);
    expect(disabled.isEnabled()).toBe(false);
    expect(disabled.why()).toBe(REASON);
    expect(disabled.getMessage()).toBe("I don't want to");
    // TODO: Async "did throw" helper.
    await spec_helpers.assertIsRejected(disabled.run());
  });
  it('may be disabled with a different message', () => {
    const disabled0 = op.disable(REASON, 'one');
    expect(disabled0).not.toEqual(op);
    expect(disabled0.why()).toEqual(REASON);
    expect(disabled0.getMessage()).toEqual('one');
    const disabled1 = disabled0.disable(REASON, 'two');
    expect(disabled1).not.toEqual(disabled0);
    expect(disabled1.why()).toEqual(REASON);
    expect(disabled1.getMessage()).toEqual('two');
  });
  it('provides a default disablement message if omitted', async () => {
    const disabled = op.disable();
    expect(disabled).not.toBe(op);
    expect(disabled.isEnabled()).toBe(false);
    expect(disabled.getMessage()).toBe('disabled');
    await spec_helpers.assertIsRejected(disabled.run(), /disabled/);
  });
  it('may be re-enabled', async () => {
    callback.andReturn(123);
    const reenabled = op.disable().enable();
    expect(reenabled).not.toBe(op);
    expect(op.isEnabled()).toBe(true);
    expect(await op.run()).toBe(123);
  });
  it('returns itself when transitioning to the same state', () => {
    expect(op).toBe(op.enable());
    const disabled = op.disable();
    expect(disabled).toBe(disabled.disable());
  });
  it('can be wired to toggle component state before and after its action', async () => {
    let [enabled, setEnabled] = createFakeSignal(false);
    op.toggleState(setEnabled);
    expect(enabled()).toBe(false);
    const promise = op.run();
    expect(enabled()).toBe(true);
    await promise;
    expect(enabled()).toBe(false);
  });
  it('restores the progress tracking state even if the operation fails', async () => {
    let [pending, setPending] = createFakeSignal(false);
    op.toggleState(setPending);
    callback.andCallFake(async () => {
      throw new Error('boom');
    });
    expect(pending()).toBe(false);
    const promise = op.run();
    expect(pending()).toBe(true);
    await spec_helpers.assertIsRejected(promise, /boom/);
    expect(pending()).toBe(false);
  });
  it('does not toggle state if the state has been redundantly toggled', async () => {
    // @ts-ignore
    jasmine.useRealClock();
    let [pending, setPending, {
      toggleAsyncBehavior,
      waitForPromise
    }] = createFakeSignal(false);
    toggleAsyncBehavior(true);
    let resolveCbPromise = () => {};
    const cbPromise = new Promise(resolve => {
      resolveCbPromise = resolve;
    });
    callback.andReturn(resolveCbPromise);
    op.toggleState(setPending);
    expect(pending()).toBe(false);
    const opPromise = op.run();
    expect(pending()).toBe(false);
    setPending(true);
    await waitForPromise();
    toggleAsyncBehavior(false);
    expect(pending()).toBe(true);
    setPending(false);
    resolveCbPromise();
    await Promise.all([cbPromise, opPromise]);
    expect(pending()).toBe(false);
  });
});
