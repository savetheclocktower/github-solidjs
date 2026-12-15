'use strict';

var index = require('../../index5.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../../lib/atom/octicon.js');
var spec_helpers = require('../helpers.js');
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

describe('Octicon', () => {
  let iconIn = container => container.querySelector('span.icon');
  it('renders an icon-font span for the named icon', () => {
    let {
      container
    } = index.render(() => solid.createComponent(lib_atom_octicon, {
      icon: "git-commit"
    }));
    let el = iconIn(container);
    spec_helpers.assert.isTrue(el.classList.contains('icon'));
    spec_helpers.assert.isTrue(el.classList.contains('icon-git-commit'));
    spec_helpers.assert.isNull(el.querySelector('svg'));
  });
  it('adds extra classes alongside the icon classes', () => {
    let {
      container
    } = index.render(() => solid.createComponent(lib_atom_octicon, {
      icon: "check",
      "class": "github-Foo is-active"
    }));
    let el = iconIn(container);
    spec_helpers.assert.isTrue(el.classList.contains('icon-check'));
    spec_helpers.assert.isTrue(el.classList.contains('github-Foo'));
    spec_helpers.assert.isTrue(el.classList.contains('is-active'));
  });
  // Regression: `splitProps`' results were swapped, so every attribute and
  // handler other than `icon` was silently dropped.
  it('passes other attributes through to the element', () => {
    let {
      container
    } = index.render(() => solid.createComponent(lib_atom_octicon, {
      icon: "info",
      title: "Details",
      "aria-label": "Show details",
      "data-x": "1"
    }));
    let el = iconIn(container);
    spec_helpers.assert.strictEqual(el.getAttribute('title'), 'Details');
    spec_helpers.assert.strictEqual(el.getAttribute('aria-label'), 'Show details');
    spec_helpers.assert.strictEqual(el.dataset.x, '1');
  });
  it('calls its click handler', () => {
    let onClick = jasmine.createSpy('onClick');
    let {
      container
    } = index.render(() => solid.createComponent(lib_atom_octicon, {
      icon: "repo-sync",
      onClick: onClick
    }));
    index.fireEvent.click(iconIn(container));
    expect(onClick.callCount).toBe(1);
  });
  // Regression: the class list was computed once, so e.g. the refresh icon's
  // `refreshing` class never toggled.
  it('updates its classes when `class` changes', () => {
    let [refreshing, setRefreshing] = solid.createSignal(false);
    let {
      container
    } = index.render(() => solid.createComponent(lib_atom_octicon, {
      icon: "repo-sync",
      get ["class"]() {
        return refreshing() ? 'refreshing' : '';
      }
    }));
    let el = iconIn(container);
    spec_helpers.assert.isFalse(el.classList.contains('refreshing'));
    setRefreshing(true);
    spec_helpers.assert.isTrue(el.classList.contains('refreshing'));
    spec_helpers.assert.isTrue(el.classList.contains('icon-repo-sync'));
    setRefreshing(false);
    spec_helpers.assert.isFalse(el.classList.contains('refreshing'));
  });
  it('updates its icon class when `icon` changes', () => {
    let [icon, setIcon] = solid.createSignal('check');
    let {
      container
    } = index.render(() => solid.createComponent(lib_atom_octicon, {
      get icon() {
        return icon();
      }
    }));
    spec_helpers.assert.isTrue(iconIn(container).classList.contains('icon-check'));
    setIcon('x');
    spec_helpers.assert.isTrue(iconIn(container).classList.contains('icon-x'));
    spec_helpers.assert.isFalse(iconIn(container).classList.contains('icon-check'));
  });
  it('renders an inline SVG for icons that need one', () => {
    let {
      container
    } = index.render(() => solid.createComponent(lib_atom_octicon, {
      icon: "unlock"
    }));
    let svg = iconIn(container).querySelector('svg');
    spec_helpers.assert.isTrue(svg !== null);
    spec_helpers.assert.strictEqual(svg.getAttribute('viewBox'), '0 0 24 16');
  });
  // Regression: the SVG contents were one DOM node created at module load, so
  // a second icon moved it out of the first, leaving that one empty.
  it('gives each SVG icon its own contents', () => {
    let {
      container
    } = index.render(() => [solid.createComponent(lib_atom_octicon, {
      icon: "unlock"
    }), solid.createComponent(lib_atom_octicon, {
      icon: "unlock"
    })]);
    let svgs = Array.from(container.querySelectorAll('svg'));
    spec_helpers.assert.lengthOf(svgs, 2);
    spec_helpers.assert.isTrue(svgs[0].querySelector('path') !== null);
    spec_helpers.assert.isTrue(svgs[1].querySelector('path') !== null);
  });
});
