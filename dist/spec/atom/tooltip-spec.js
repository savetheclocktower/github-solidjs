'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_tooltip = require('../../lib/atom/tooltip.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../lib/atom-environment.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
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
require('../../index5.js');
require('../../index3.js');

var _tmpl$ = /*#__PURE__*/web.template(`<span class=github-Test-content>Menu`),
  _tmpl$2 = /*#__PURE__*/web.template(`<span>Menu`);
describe('Tooltip', () => {
  let target;
  let disposals;
  let add;
  // The options and dispose spy for each tooltip added, in order.
  let added = () => add.argsForCall.map(([addTarget, options], i) => ({
    target: addTarget,
    options: options,
    dispose: disposals[i]
  }));
  let last = () => added()[added().length - 1];
  beforeEach(() => {
    target = document.createElement('button');
    jasmine.attachToDOM(target);
    disposals = [];
    add = spyOn(atom.tooltips, 'add').andCallFake(() => {
      let dispose = jasmine.createSpy('dispose');
      disposals.push(dispose);
      return {
        dispose
      };
    });
  });
  it('adds a tooltip to its target with the native options', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_tooltip, {
      target: target,
      title: "Refresh",
      placement: "bottom",
      trigger: "hover"
    }));
    expect(add.callCount).toBe(1);
    spec_helpers.assert.strictEqual(last().target, target);
    spec_helpers.assert.strictEqual(last().options.title, 'Refresh');
    spec_helpers.assert.strictEqual(last().options.placement, 'bottom');
    spec_helpers.assert.strictEqual(last().options.trigger, 'hover');
  });
  // Regression: `class`, `delay`, and `item` were assigned onto a read-only
  // props proxy, which discarded them without an error.
  it('passes its class', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_tooltip, {
      target: target,
      title: "x",
      "class": "github-Popover"
    }));
    spec_helpers.assert.strictEqual(last().options.class, 'github-Popover');
  });
  it('turns show and hide delays into a `delay` option', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_tooltip, {
      target: target,
      title: "x",
      showDelay: 200
    }));
    // Hover tooltips default to a 100 ms hide delay.
    spec_helpers.assert.deepEqual(last().options.delay, {
      show: 200,
      hide: 100
    });
  });
  it('defaults the other delay to 0 for non-hover triggers', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_tooltip, {
      target: target,
      title: "x",
      trigger: "click",
      hideDelay: 50
    }));
    spec_helpers.assert.deepEqual(last().options.delay, {
      show: 0,
      hide: 50
    });
  });
  it('leaves delays to Pulsar when none are given', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_tooltip, {
      target: target,
      title: "x"
    }));
    spec_helpers.assert.isUndefined(last().options.delay);
  });
  it('renders its children into the tooltip item', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_tooltip, {
      target: target,
      trigger: "click",
      get children() {
        return _tmpl$();
      }
    }));
    let item = last().options.item;
    spec_helpers.assert.isTrue(item instanceof HTMLElement);
    spec_helpers.assert.strictEqual(item.querySelector('.github-Test-content')?.textContent, 'Menu');
  });
  // Regression: checking for children read `props.children`, which in Solid
  // builds them, so every effect run created a hidden extra copy (with its
  // own commands and subscriptions).
  it('builds its children only once', () => {
    let builds = 0;
    function Content() {
      builds++;
      return _tmpl$2();
    }
    let [title, setTitle] = solid.createSignal('one');
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_tooltip, {
      target: target,
      get title() {
        return title();
      },
      trigger: "click",
      get children() {
        return solid.createComponent(Content, {});
      }
    }));
    setTitle('two'); // re-runs the tooltip's effect
    expect(builds).toBe(1);
  });
  it('has no item when it has no children', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_tooltip, {
      target: target,
      title: "x"
    }));
    spec_helpers.assert.isUndefined(last().options.item);
  });
  it('replaces the tooltip when its options change', () => {
    let [title, setTitle] = solid.createSignal('one');
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_tooltip, {
      target: target,
      get title() {
        return title();
      }
    }));
    let first = last();
    setTitle('two');
    expect(first.dispose.callCount).toBe(1);
    expect(add.callCount).toBe(2);
    spec_helpers.assert.strictEqual(last().options.title, 'two');
  });
  it('adds nothing until it has a target', () => {
    let [current, setCurrent] = solid.createSignal();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_tooltip, {
      get target() {
        return current();
      },
      title: "x"
    }));
    expect(add).not.toHaveBeenCalled();
    setCurrent(target);
    expect(add.callCount).toBe(1);
  });
  it('removes the tooltip when unmounted', () => {
    let {
      unmount
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_tooltip, {
      target: target,
      title: "x"
    }));
    unmount();
    expect(last().dispose.callCount).toBe(1);
  });
});
