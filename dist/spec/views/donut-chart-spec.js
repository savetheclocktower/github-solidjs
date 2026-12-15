'use strict';

var index = require('../../index5.js');
var solid = require('../../solid.js');
var lib_views_donutChart = require('../../lib/views/donut-chart.js');
var lib_views_statusDonutChart = require('../../lib/views/status-donut-chart.js');
var spec_helpers = require('../helpers.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('atom');
require('../../dedent.js');
require('electron');
require('../../index.js');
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

let circlesIn = container => Array.from(container.querySelectorAll('circle'));
describe('DonutChart', () => {
  let slices = [{
    type: 'failure',
    class: 'failure',
    count: 1
  }, {
    type: 'success',
    class: 'success',
    count: 3
  }];
  it('draws one ring segment per slice', () => {
    let {
      container
    } = index.render(() => solid.createComponent(lib_views_donutChart, {
      slices: slices
    }));
    let circles = circlesIn(container);
    spec_helpers.assert.lengthOf(circles, 2);
    spec_helpers.assert.isTrue(circles[0].classList.contains('donut-ring-failure'));
    spec_helpers.assert.isTrue(circles[1].classList.contains('donut-ring-success'));
  });
  // Regression: these were written `stroke-dash-array`, `stroke-dash-offset`,
  // and `path-length`, which SVG ignores, so every slice drew a full ring and
  // the last one (success) covered the rest.
  it('sizes each segment by its share of the total', () => {
    let {
      container
    } = index.render(() => solid.createComponent(lib_views_donutChart, {
      slices: slices
    }));
    let [failure, success] = circlesIn(container);
    spec_helpers.assert.strictEqual(failure.getAttribute('pathLength'), '100');
    spec_helpers.assert.strictEqual(failure.getAttribute('stroke-dasharray'), '25 75');
    spec_helpers.assert.strictEqual(success.getAttribute('stroke-dasharray'), '75 25');
  });
  it('starts each segment where the previous one ended', () => {
    // Offsets are `100 - position + baseOffset`; the default `baseOffset` of
    // 25 starts the first segment at twelve o'clock.
    let {
      container
    } = index.render(() => solid.createComponent(lib_views_donutChart, {
      slices: slices
    }));
    let [failure, success] = circlesIn(container);
    spec_helpers.assert.strictEqual(failure.getAttribute('stroke-dashoffset'), '125');
    spec_helpers.assert.strictEqual(success.getAttribute('stroke-dashoffset'), '100');
  });
  it('honors a custom base offset', () => {
    let {
      container
    } = index.render(() => solid.createComponent(lib_views_donutChart, {
      slices: slices,
      baseOffset: 0
    }));
    let [failure] = circlesIn(container);
    spec_helpers.assert.strictEqual(failure.getAttribute('stroke-dashoffset'), '100');
  });
  it('redraws when the slices change', () => {
    let [current, setCurrent] = solid.createSignal(slices);
    let {
      container
    } = index.render(() => solid.createComponent(lib_views_donutChart, {
      get slices() {
        return current();
      }
    }));
    setCurrent([{
      type: 'pending',
      class: 'pending',
      count: 2
    }]);
    let circles = circlesIn(container);
    spec_helpers.assert.lengthOf(circles, 1);
    spec_helpers.assert.isTrue(circles[0].classList.contains('donut-ring-pending'));
    spec_helpers.assert.strictEqual(circles[0].getAttribute('stroke-dasharray'), '100 0');
  });
});
describe('StatusDonutChart', () => {
  it('draws pending, failure, and success, in that order', () => {
    let {
      container
    } = index.render(() => solid.createComponent(lib_views_statusDonutChart, {
      pending: 1,
      failure: 1,
      success: 2
    }));
    let types = circlesIn(container).map(c => c.getAttribute('class'));
    spec_helpers.assert.deepEqual(types, ['donut-ring-pending', 'donut-ring-failure', 'donut-ring-success']);
  });
  it('leaves out statuses with no checks', () => {
    let {
      container
    } = index.render(() => solid.createComponent(lib_views_statusDonutChart, {
      pending: 0,
      failure: 2,
      success: 0
    }));
    let circles = circlesIn(container);
    spec_helpers.assert.lengthOf(circles, 1);
    spec_helpers.assert.isTrue(circles[0].classList.contains('donut-ring-failure'));
  });
  // Regression: the slices were computed once at setup.
  it('redraws when the counts change', () => {
    let [failure, setFailure] = solid.createSignal(0);
    let {
      container
    } = index.render(() => solid.createComponent(lib_views_statusDonutChart, {
      get failure() {
        return failure();
      },
      success: 1
    }));
    spec_helpers.assert.lengthOf(circlesIn(container), 1);
    setFailure(1);
    let circles = circlesIn(container);
    spec_helpers.assert.lengthOf(circles, 2);
    spec_helpers.assert.strictEqual(circles[0].getAttribute('stroke-dasharray'), '50 50');
  });
  it('passes other attributes through to the chart', () => {
    let {
      container
    } = index.render(() => solid.createComponent(lib_views_statusDonutChart, {
      success: 1,
      "class": "github-IssueishList-item"
    }));
    spec_helpers.assert.isTrue(container.querySelector('svg').classList.contains('github-IssueishList-item'));
  });
});
