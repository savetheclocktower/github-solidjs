'use strict';

var index = require('../../index5.js');
var solid = require('../../solid.js');
var lib_controllers_prCheckoutController = require('../../lib/controllers/pr-checkout-controller.js');
var lib_models_enableableOperation = require('../../lib/models/enableable-operation.js');
var lib_views_checkoutButton = require('../../lib/views/checkout-button.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/models/pull-request-checkout.js');
require('../../composite-git-strategy.js');
require('os');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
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
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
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
require('../../index3.js');
require('../../lib/atom-environment.js');

// Port change: extra class names come as one `class` string.
describe('CheckoutButton', () => {
  let current = () => new lib_models_enableableOperation(() => {}).disable(lib_controllers_prCheckoutController.CHECKOUT_STATES.CURRENT);
  function build(checkoutOperation, props = {}) {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_checkoutButton, {
      checkoutOperation: checkoutOperation,
      get classNamePrefix() {
        return props.classNamePrefix ?? '';
      },
      get ["class"]() {
        return props.class;
      }
    }));
    return () => container.querySelector('.checkoutButton');
  }
  it('renders checkout button with proper class names', () => {
    let button = build(current(), {
      class: 'not necessary',
      classNamePrefix: 'prefix--'
    })();
    spec_helpers.assert.isTrue(button.classList.contains('prefix--current'));
    spec_helpers.assert.isTrue(button.classList.contains('not'));
    spec_helpers.assert.isTrue(button.classList.contains('necessary'));
  });
  it('triggers its operation callback on click', () => {
    let callback = jasmine.createSpy('callback');
    let button = build(new lib_models_enableableOperation(callback))();
    spec_helpers.assert.strictEqual(button.textContent, 'Checkout');
    index.fireEvent.click(button);
    spec_helpers.assert.isTrue(callback.wasCalled);
  });
  it('renders as disabled with hover text set to the disablement message', () => {
    let button = build(new lib_models_enableableOperation(() => {}).disable(lib_controllers_prCheckoutController.CHECKOUT_STATES.DISABLED, 'message'))();
    spec_helpers.assert.isTrue(button.disabled);
    spec_helpers.assert.strictEqual(button.textContent, 'Checkout');
    spec_helpers.assert.strictEqual(button.title, 'message');
  });
  it('changes the button text when disabled because the PR is the current branch', () => {
    let button = build(new lib_models_enableableOperation(() => {}).disable(lib_controllers_prCheckoutController.CHECKOUT_STATES.CURRENT, 'message'))();
    spec_helpers.assert.isTrue(button.disabled);
    spec_helpers.assert.strictEqual(button.textContent, 'Checked out');
    spec_helpers.assert.strictEqual(button.title, 'message');
  });
  it('renders hidden', () => {
    spec_helpers.assert.isNull(build(new lib_models_enableableOperation(() => {}).disable(lib_controllers_prCheckoutController.CHECKOUT_STATES.HIDDEN, 'message'))());
  });
  it('follows its operation as it changes', () => {
    let enabled = new lib_models_enableableOperation(() => {});
    let [operation, setOperation] = solid.createSignal(enabled);
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_checkoutButton, {
      get checkoutOperation() {
        return operation();
      },
      classNamePrefix: "p--"
    }));
    let button = () => container.querySelector('.checkoutButton');
    spec_helpers.assert.strictEqual(button().textContent, 'Checkout');
    setOperation(enabled.disable(lib_controllers_prCheckoutController.CHECKOUT_STATES.BUSY, 'Checking out…'));
    spec_helpers.assert.isTrue(button().disabled);
    spec_helpers.assert.isTrue(button().classList.contains('p--busy'));
    setOperation(enabled.disable(lib_controllers_prCheckoutController.CHECKOUT_STATES.CURRENT, 'Current'));
    spec_helpers.assert.strictEqual(button().textContent, 'Checked out');
    setOperation(enabled.disable(lib_controllers_prCheckoutController.CHECKOUT_STATES.HIDDEN, 'No repository'));
    spec_helpers.assert.isNull(button());
  });
});
