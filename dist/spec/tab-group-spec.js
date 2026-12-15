'use strict';

var web = require('../web.js');
var lib_tabGroup = require('../lib/tab-group.js');
var lib_views_tabbable = require('../lib/views/tabbable.js');
var spec_helpers = require('./helpers.js');
var spec_render = require('./render.js');
var solid = require('../solid.js');
require('../lib/atom/atom-text-editor.js');
require('atom');
require('../helpers.js');
require('../index.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../lib/items/changed-file-item.js');
require('../lib/atom/uri-pattern.js');
require('url');
require('../lib/package-config.js');
require('../package-json.js');
require('../lib/items/file-patch-pane-item.js');
require('../lib/atom/base-pane-item.js');
require('../event-kit.js');
require('../lib/models/author.js');
require('../lib/atom/commands.js');
require('../lib/atom-environment.js');
require('../lib/atom/ui/select.js');
require('../lib/solid-setup.js');
require('@electron/remote');
require('../dedent.js');
require('electron');
require('../lib/get-repo-pipeline-manager.js');
require('../lib/action-pipeline.js');
require('../composite-git-strategy.js');
require('../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../lib/git-prompt-server.js');
require('net');
require('../lib/git-temp-dir.js');
require('../lib/git-worker.js');
require('../lib/models/command-config.js');
require('crypto');
require('../lib/models/patch/file.js');
require('../lib/models/branch-set.js');
require('../lib/models/branch.js');
require('../lib/models/commit.js');
require('../lib/models/patch/builder.js');
require('../console.js');
require('../lib/models/patch/file-patch.js');
require('../lib/models/patch/patch.js');
require('../lib/models/patch/hunk.js');
require('../lib/models/patch/region.js');
require('../lib/models/patch/multi-file-patch.js');
require('../lib/models/patch/patch-buffer.js');
require('../lib/models/operation-states.js');
require('../lib/models/remote-set.js');
require('../lib/models/remote.js');
require('../lib/models/endpoint.js');
require('../lib/models/repository-states/cache/keys.js');
require('../lib/views/git-timings-view.js');
require('../lib/atom/octicon.js');
require('../index2.js');
require('../lib/models/file-system-change-observer.js');
require('../lib/models/event-logger.js');
require('../lib/models/repository.js');
require('../index4.js');
require('../lib/models/repository-states/absent.js');
require('../lib/models/repository-states/absent-guess.js');
require('../lib/models/repository-states/loading.js');
require('../lib/models/repository-states/loading-guess.js');
require('../lib/models/repository-states/cloning.js');
require('../lib/models/repository-states/destroyed.js');
require('../lib/models/repository-states/empty.js');
require('../lib/models/repository-states/initializing.js');
require('../lib/models/repository-states/present.js');
require('../discard-history.js');
require('../lib/models/discard-history-stores.js');
require('../lib/models/workspace-change-observer.js');
require('../lib/models/repository-states/too-large.js');
require('../lib/models/repository-states/untrusted-config.js');
require('../lib/models/repository-states/untrusted.js');
require('../lib/models/repository-states/untrusted-owner.js');
require('./utils.js');
require('../index5.js');
require('../index3.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div>`);
function spyOf(element) {
  return element.focus;
}
function nextFrame() {
  return new Promise(resolve => requestAnimationFrame(resolve));
}
describe('TabGroup', () => {
  describe('with tabbable elements', () => {
    let group;
    let zero, one, two;
    let currentFocus;
    let skip;
    beforeEach(() => {
      group = new lib_tabGroup();
      currentFocus = undefined;
      let {
        container
      } = spec_render.renderWithPulsar(() => (() => {
        var _el$ = _tmpl$();
        web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableInput, {
          tabGroup: group,
          type: "text",
          id: "zero"
        }), null);
        web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableInput, {
          tabGroup: group,
          type: "text",
          id: "one"
        }), null);
        web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableInput, {
          tabGroup: group,
          type: "text",
          id: "two"
        }), null);
        return _el$;
      })());
      zero = container.querySelector('#zero');
      one = container.querySelector('#one');
      two = container.querySelector('#two');
      skip = new Set();
      for (let element of [zero, one, two]) {
        spyOn(element, 'focus').andCallFake(() => {
          if (!skip.has(element)) {
            currentFocus = element;
          }
        });
      }
      spyOn(group, 'getCurrentFocus').andCallFake(() => currentFocus);
    });
    it('appends elements into a doubly-linked circular list', () => {
      let current = zero;
      current = group.after(current);
      spec_helpers.assert.strictEqual(current.id, 'one');
      current = group.after(current);
      spec_helpers.assert.strictEqual(current.id, 'two');
      current = group.after(current);
      spec_helpers.assert.strictEqual(current.id, 'zero');
      current = group.before(current);
      spec_helpers.assert.strictEqual(current.id, 'two');
      current = group.before(current);
      spec_helpers.assert.strictEqual(current.id, 'one');
      current = group.before(current);
      spec_helpers.assert.strictEqual(current.id, 'zero');
      current = group.before(current);
      spec_helpers.assert.strictEqual(current.id, 'two');
    });
    it('brings focus to a successor element, wrapping around at the end', () => {
      group.focusAfter(zero);
      spec_helpers.assert.strictEqual(spyOf(one).callCount, 1);
      group.focusAfter(one);
      spec_helpers.assert.strictEqual(spyOf(two).callCount, 1);
      group.focusAfter(two);
      spec_helpers.assert.strictEqual(spyOf(zero).callCount, 1);
    });
    it('skips elements that do not receive focus when moving forward', () => {
      skip.add(one);
      group.focusAfter(zero);
      spec_helpers.assert.strictEqual(spyOf(two).callCount, 1);
    });
    it('is a no-op with unregistered elements', () => {
      let unregistered = document.createElement('div');
      group.focusAfter(unregistered);
      group.focusBefore(unregistered);
      spec_helpers.assert.isFalse(spyOf(zero).wasCalled);
      spec_helpers.assert.isFalse(spyOf(one).wasCalled);
      spec_helpers.assert.isFalse(spyOf(two).wasCalled);
    });
    it('brings focus to a predecessor element, wrapping around at the beginning', () => {
      group.focusBefore(zero);
      spec_helpers.assert.strictEqual(spyOf(two).callCount, 1);
      group.focusBefore(two);
      spec_helpers.assert.strictEqual(spyOf(one).callCount, 1);
      group.focusBefore(one);
      spec_helpers.assert.strictEqual(spyOf(zero).callCount, 1);
    });
    it('skips elements that do not receive focus when moving backwards', () => {
      skip.add(one);
      group.focusBefore(two);
      spec_helpers.assert.strictEqual(spyOf(zero).callCount, 1);
    });
    describe('removing elements', () => {
      it('is a no-op for elements that are not present', () => {
        let unregistered = document.createElement('div');
        group.removeElement(unregistered);
      });
      it('removes the first element', () => {
        group.removeElement(zero);
        // No-op
        group.focusAfter(zero);
        spec_helpers.assert.isFalse(spyOf(zero).wasCalled);
        spec_helpers.assert.isFalse(spyOf(one).wasCalled);
        spec_helpers.assert.isFalse(spyOf(two).wasCalled);
        group.focusAfter(one);
        spec_helpers.assert.strictEqual(spyOf(two).callCount, 1);
        group.focusAfter(two);
        spec_helpers.assert.strictEqual(spyOf(one).callCount, 1);
        group.focusBefore(two);
        spec_helpers.assert.strictEqual(spyOf(one).callCount, 2);
        group.focusBefore(one);
        spec_helpers.assert.strictEqual(spyOf(two).callCount, 2);
      });
      it('removes an interior element', () => {
        group.removeElement(one);
        group.focusAfter(zero);
        spec_helpers.assert.strictEqual(spyOf(two).callCount, 1);
        group.focusAfter(two);
        spec_helpers.assert.strictEqual(spyOf(zero).callCount, 1);
        group.focusBefore(two);
        spec_helpers.assert.strictEqual(spyOf(zero).callCount, 2);
        group.focusBefore(zero);
        spec_helpers.assert.strictEqual(spyOf(two).callCount, 2);
      });
      it('removes the final element', () => {
        group.removeElement(two);
        group.focusAfter(zero);
        spec_helpers.assert.strictEqual(spyOf(one).callCount, 1);
        group.focusAfter(one);
        spec_helpers.assert.strictEqual(spyOf(zero).callCount, 1);
        group.focusBefore(zero);
        spec_helpers.assert.strictEqual(spyOf(one).callCount, 2);
        group.focusBefore(one);
        spec_helpers.assert.strictEqual(spyOf(zero).callCount, 2);
      });
    });
  });
  // Port change: `autofocus()` waits a frame (children register after the
  // parent's `onMount`), so these specs wait for it.
  describe('autofocus', () => {
    it('brings focus to the first rendered element with autofocus', async () => {
      let group = new lib_tabGroup();
      let {
        container
      } = spec_render.renderWithPulsar(() => (() => {
        var _el$2 = _tmpl$();
        web.insert(_el$2, solid.createComponent(lib_views_tabbable.TabbableInput, {
          tabGroup: group,
          type: "text",
          id: "zero"
        }), null);
        web.insert(_el$2, false, null);
        web.insert(_el$2, solid.createComponent(lib_views_tabbable.TabbableInput, {
          tabGroup: group,
          type: "text",
          id: "one"
        }), null);
        web.insert(_el$2, solid.createComponent(lib_views_tabbable.TabbableInput, {
          tabGroup: group,
          autofocus: true,
          type: "text",
          id: "two"
        }), null);
        web.insert(_el$2, solid.createComponent(lib_views_tabbable.TabbableInput, {
          tabGroup: group,
          autofocus: true,
          type: "text",
          id: "three"
        }), null);
        return _el$2;
      })());
      let elements = ['zero', 'one', 'two', 'three'].map(id => container.querySelector(`#${id}`));
      for (let element of elements) {
        spyOn(element, 'focus');
      }
      group.autofocus();
      await nextFrame();
      spec_helpers.assert.isFalse(spyOf(elements[0]).wasCalled);
      spec_helpers.assert.isFalse(spyOf(elements[1]).wasCalled);
      spec_helpers.assert.isTrue(spyOf(elements[2]).wasCalled);
      spec_helpers.assert.isFalse(spyOf(elements[3]).wasCalled);
    });
    it('is a no-op if no elements are autofocusable', async () => {
      let group = new lib_tabGroup();
      let {
        container
      } = spec_render.renderWithPulsar(() => (() => {
        var _el$3 = _tmpl$();
        web.insert(_el$3, solid.createComponent(lib_views_tabbable.TabbableInput, {
          tabGroup: group,
          type: "text",
          id: "zero"
        }), null);
        web.insert(_el$3, solid.createComponent(lib_views_tabbable.TabbableInput, {
          tabGroup: group,
          type: "text",
          id: "one"
        }), null);
        return _el$3;
      })());
      let elements = ['zero', 'one'].map(id => container.querySelector(`#${id}`));
      for (let element of elements) {
        spyOn(element, 'focus');
      }
      group.autofocus();
      await nextFrame();
      spec_helpers.assert.isFalse(spyOf(elements[0]).wasCalled);
      spec_helpers.assert.isFalse(spyOf(elements[1]).wasCalled);
    });
  });
});
