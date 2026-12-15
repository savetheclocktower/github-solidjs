'use strict';

var moment = require('../../moment.js');
var solid = require('../../solid.js');
var lib_views_timeAgo = require('../../lib/views/time-ago.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../index2.js');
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
require('../../index5.js');
require('../../index3.js');
require('../../lib/atom-environment.js');

// Port changes: `Timeago.getTimeDisplay(time, now, style)` is private now, so
// these render `TimeAgo` with "now" pinned (via `moment.now`) to the
// original's base date. Added: the display refreshes every minute, and the
// element's tag, class, and title.
const BASE = moment.moment('May 6 1987', 'MMMM D YYYY');
describe('TimeAgo', () => {
  let now;
  let originalNow;
  beforeEach(() => {
    now = BASE.valueOf();
    originalNow = moment.moment.now;
    moment.moment.now = () => now;
  });
  afterEach(() => {
    moment.moment.now = originalNow;
  });
  function display(time, displayStyle) {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_timeAgo, {
      time: time,
      displayStyle: displayStyle
    }));
    return container.querySelector('.timeago').textContent;
  }
  function test(kindOfDisplay, style, modifier, expectation) {
    it(`displays correctly for ${kindOfDisplay}`, () => {
      let m = modifier(moment.moment(BASE)); // copy `BASE` since `modifier` mutates
      spec_helpers.assert.strictEqual(display(m, style), expectation);
    });
  }
  describe('long time display calculation', () => {
    test('recent items', 'long', m => m, 'a few seconds ago');
    test('items within a minute', 'long', m => m.subtract(45, 'seconds'), 'a minute ago');
    test('items within two minutes', 'long', m => m.subtract(2, 'minutes'), '2 minutes ago');
    test('items within five minutes', 'long', m => m.subtract(5, 'minutes'), '5 minutes ago');
    test('items within thirty minutes', 'long', m => m.subtract(30, 'minutes'), '30 minutes ago');
    test('items within an hour', 'long', m => m.subtract(1, 'hours'), 'an hour ago');
    test('items within the same day', 'long', m => m.subtract(20, 'hours'), '20 hours ago');
    test('items within a day', 'long', m => m.subtract(1, 'day'), 'a day ago');
    test('items within the same week', 'long', m => m.subtract(4, 'days'), '4 days ago');
    test('items within the same month', 'long', m => m.subtract(20, 'days'), '20 days ago');
    test('items within a month', 'long', m => m.subtract(1, 'month'), 'a month ago');
    test('items beyond a month', 'long', m => m.subtract(31, 'days'), 'on Apr 5th, 1987');
    test('items way beyond a month', 'long', m => m.subtract(2, 'years'), 'on May 6th, 1985');
  });
  describe('short time display calculation', () => {
    test('recent items', 'short', m => m, 'Now');
    test('items within a minute', 'short', m => m.subtract(45, 'seconds'), '1m');
    test('items within two minutes', 'short', m => m.subtract(2, 'minutes'), '2m');
    test('items within five minutes', 'short', m => m.subtract(5, 'minutes'), '5m');
    test('items within thirty minutes', 'short', m => m.subtract(30, 'minutes'), '30m');
    test('items within an hour', 'short', m => m.subtract(1, 'hours'), '1h');
    test('items within the same day', 'short', m => m.subtract(20, 'hours'), '20h');
    test('items within a day', 'short', m => m.subtract(1, 'day'), '1d');
    test('items within the same week', 'short', m => m.subtract(4, 'days'), '4d');
    test('items within the same month', 'short', m => m.subtract(20, 'days'), '20d');
    test('items within a month', 'short', m => m.subtract(1, 'month'), '1M');
    test('items beyond a month', 'short', m => m.subtract(31, 'days'), '1M');
    test('items way beyond a month', 'short', m => m.subtract(2, 'years'), '2y');
  });
  it('defaults to the long style', () => {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_timeAgo, solid.mergeProps({
      get time() {
        return moment.moment(BASE).subtract(5, 'minutes');
      }
    }, {})));
    spec_helpers.assert.strictEqual(container.querySelector('.timeago').textContent, '5 minutes ago');
  });
  it('accepts an ISO 8601 string', () => {
    spec_helpers.assert.strictEqual(display(moment.moment(BASE).subtract(2, 'hours').toISOString(), 'long'), '2 hours ago');
  });
  it('renders a span by default, with its class and title', () => {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_timeAgo, {
      time: BASE,
      displayStyle: "long",
      "class": "extra",
      title: "the title"
    }));
    let element = container.querySelector('.timeago');
    spec_helpers.assert.strictEqual(element.tagName, 'SPAN');
    spec_helpers.assert.isTrue(element.classList.contains('extra'));
    spec_helpers.assert.strictEqual(element.getAttribute('title'), 'the title');
  });
  it('renders the given tag', () => {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_timeAgo, {
      type: "div",
      time: BASE,
      displayStyle: "long"
    }));
    spec_helpers.assert.strictEqual(container.querySelector('.timeago').tagName, 'DIV');
  });
  it('updates when the time changes', () => {
    let [time, setTime] = solid.createSignal(moment.moment(BASE).subtract(5, 'minutes'));
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_timeAgo, {
      get time() {
        return time();
      },
      displayStyle: "short"
    }));
    setTime(moment.moment(BASE).subtract(3, 'hours'));
    spec_helpers.assert.strictEqual(container.querySelector('.timeago').textContent, '3h');
  });
  it('recomputes the display every minute', () => {
    // `renderWithPulsar` needs the real clock, so catch the interval instead
    // of advancing a fake one.
    let setInterval = spyOn(window, 'setInterval').andReturn(0);
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_timeAgo, {
      get time() {
        return moment.moment(BASE);
      },
      displayStyle: "short"
    }));
    let text = () => container.querySelector('.timeago').textContent;
    spec_helpers.assert.strictEqual(text(), 'Now');
    let [tick, delay] = setInterval.mostRecentCall.args;
    spec_helpers.assert.strictEqual(delay, 60000);
    now = moment.moment(BASE).add(5, 'minutes').valueOf();
    spec_helpers.assert.strictEqual(text(), 'Now', 'not before the timer fires');
    tick();
    spec_helpers.assert.strictEqual(text(), '5m');
  });
  it('stops its timer when unmounted', () => {
    let clearInterval = spyOn(window, 'clearInterval').andCallThrough();
    let {
      unmount
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_timeAgo, {
      get time() {
        return moment.moment(BASE);
      },
      displayStyle: "short"
    }));
    unmount();
    spec_helpers.assert.isTrue(clearInterval.wasCalled);
  });
});
