'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_statusBar = require('../../lib/atom/status-bar.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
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
require('../../lib/atom-environment.js');

var _tmpl$ = /*#__PURE__*/web.template(`<span class=github-Test-tile>Tile`),
  _tmpl$2 = /*#__PURE__*/web.template(`<span>Tile`);
/** Just enough of the status bar service: records the tiles added. */
function fakeStatusBar() {
  let left = [];
  let right = [];
  let tileFor = tiles => ({
    item,
    priority
  }) => {
    let tile = {
      item,
      priority,
      destroy: jasmine.createSpy('destroy')
    };
    tiles.push(tile);
    return tile;
  };
  let service = {
    addLeftTile: jasmine.createSpy('addLeftTile').andCallFake(tileFor(left)),
    addRightTile: jasmine.createSpy('addRightTile').andCallFake(tileFor(right))
  };
  return {
    service: service,
    left,
    right
  };
}
describe('StatusBar', () => {
  let noop = () => {};
  it('adds its children as a right tile with the default priority', () => {
    let bar = fakeStatusBar();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_statusBar, {
      get statusBar() {
        return bar.service;
      },
      onConsumeStatusBar: noop,
      get children() {
        return _tmpl$();
      }
    }));
    spec_helpers.assert.lengthOf(bar.right, 1);
    spec_helpers.assert.lengthOf(bar.left, 0);
    spec_helpers.assert.strictEqual(bar.right[0].priority, -50);
    spec_helpers.assert.strictEqual(bar.right[0].item.querySelector('.github-Test-tile')?.textContent, 'Tile');
  });
  // Regression: the tile was only added on mount, and the service arrives
  // after the package activates, so the port's tiles never appeared.
  it('adds its tile once a status bar arrives after mounting', () => {
    let bar = fakeStatusBar();
    let [service, setService] = solid.createSignal();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_statusBar, {
      get statusBar() {
        return service();
      },
      onConsumeStatusBar: noop,
      get children() {
        return _tmpl$2();
      }
    }));
    spec_helpers.assert.lengthOf(bar.right, 0);
    setService(bar.service);
    spec_helpers.assert.lengthOf(bar.right, 1);
  });
  it('goes on the requested side with the requested priority', () => {
    let bar = fakeStatusBar();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_statusBar, {
      get statusBar() {
        return bar.service;
      },
      position: "left",
      priority: 10,
      onConsumeStatusBar: noop,
      get children() {
        return _tmpl$2();
      }
    }));
    spec_helpers.assert.lengthOf(bar.left, 1);
    spec_helpers.assert.lengthOf(bar.right, 0);
    spec_helpers.assert.strictEqual(bar.left[0].priority, 10);
  });
  it('moves its tile when the side changes', () => {
    let bar = fakeStatusBar();
    let [position, setPosition] = solid.createSignal('right');
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_statusBar, {
      get statusBar() {
        return bar.service;
      },
      get position() {
        return position();
      },
      onConsumeStatusBar: noop,
      get children() {
        return _tmpl$2();
      }
    }));
    setPosition('left');
    expect(bar.right[0].destroy.callCount).toBe(1);
    spec_helpers.assert.lengthOf(bar.left, 1);
    // Same element, so the rendered children aren't rebuilt.
    spec_helpers.assert.strictEqual(bar.left[0].item, bar.right[0].item);
  });
  it('reports each tile it adds', () => {
    let bar = fakeStatusBar();
    let onConsume = jasmine.createSpy('onConsumeStatusBar');
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_statusBar, {
      get statusBar() {
        return bar.service;
      },
      onConsumeStatusBar: onConsume,
      get children() {
        return _tmpl$2();
      }
    }));
    expect(onConsume.callCount).toBe(1);
    expect(onConsume).toHaveBeenCalledWith(bar.service);
  });
  it('puts its class on the tile', () => {
    let bar = fakeStatusBar();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_statusBar, {
      get statusBar() {
        return bar.service;
      },
      "class": "github-StatusBarTileController",
      onConsumeStatusBar: noop,
      get children() {
        return _tmpl$2();
      }
    }));
    let classList = bar.right[0].item.classList;
    spec_helpers.assert.isTrue(classList.contains('github-status-bar'));
    spec_helpers.assert.isTrue(classList.contains('github-StatusBarTileController'));
  });
  it('replaces its class when `class` changes', () => {
    let bar = fakeStatusBar();
    let [className, setClassName] = solid.createSignal('github-One');
    spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_statusBar, {
      get statusBar() {
        return bar.service;
      },
      get ["class"]() {
        return className();
      },
      onConsumeStatusBar: noop,
      get children() {
        return _tmpl$2();
      }
    }));
    setClassName('github-Two');
    let classList = bar.right[0].item.classList;
    spec_helpers.assert.isFalse(classList.contains('github-One'));
    spec_helpers.assert.isTrue(classList.contains('github-Two'));
  });
  it('removes its tile when unmounted', () => {
    let bar = fakeStatusBar();
    let {
      unmount
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_statusBar, {
      get statusBar() {
        return bar.service;
      },
      onConsumeStatusBar: noop,
      get children() {
        return _tmpl$2();
      }
    }));
    unmount();
    expect(bar.right[0].destroy.callCount).toBe(1);
  });
});
