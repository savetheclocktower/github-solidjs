'use strict';

var lib_atom_ui_tabs = require('../../tabs.js');
var solid = require('../../solid.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../web.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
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

// `PrDetailView`'s sub-tabs use Ark's `Tabs`, with our `TabList`. These
// specs check that Ark's keyboard handling works inside Pulsar, where its key
// handler must run before Pulsar's keymap listener on `document` swallows
// the keystroke.
describe('Ark tabs, as PrDetailView uses them', () => {
  let selected;
  let onValueChange;
  let dispatched;
  let container;
  beforeEach(() => {
    dispatched = [];
    atom.commands.onWillDispatch(event => dispatched.push(event.type));
    let [value, setValue] = solid.createSignal('OVERVIEW');
    selected = value;
    onValueChange = jasmine.createSpy('onValueChange').andCallFake(details => setValue(details.value));
    ({
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_ui_tabs.tabs_exports.Root, {
      "class": "github-tabs",
      get value() {
        return value();
      },
      onValueChange: onValueChange,
      get children() {
        return [solid.createComponent(lib_atom_ui_tabs.TabList, {
          "class": "github-tablist",
          get children() {
            return [solid.createComponent(lib_atom_ui_tabs.tabs_exports.Trigger, {
              "class": "github-tab",
              value: "OVERVIEW",
              children: "Overview"
            }), solid.createComponent(lib_atom_ui_tabs.tabs_exports.Trigger, {
              "class": "github-tab",
              value: "BUILD_STATUS",
              children: "Build Status"
            }), solid.createComponent(lib_atom_ui_tabs.tabs_exports.Trigger, {
              "class": "github-tab",
              value: "COMMITS",
              children: "Commits"
            }), solid.createComponent(lib_atom_ui_tabs.tabs_exports.Trigger, {
              "class": "github-tab",
              value: "FILES",
              children: "Files"
            })];
          }
        }), solid.createComponent(lib_atom_ui_tabs.tabs_exports.Content, {
          "class": "github-tab-panel",
          value: "OVERVIEW",
          children: "overview"
        }), solid.createComponent(lib_atom_ui_tabs.tabs_exports.Content, {
          "class": "github-tab-panel",
          value: "BUILD_STATUS",
          children: "build"
        }), solid.createComponent(lib_atom_ui_tabs.tabs_exports.Content, {
          "class": "github-tab-panel",
          value: "COMMITS",
          children: "commits"
        }), solid.createComponent(lib_atom_ui_tabs.tabs_exports.Content, {
          "class": "github-tab-panel",
          value: "FILES",
          children: "files"
        })];
      }
    })));
  });
  let triggers = () => Array.from(container.querySelectorAll('.github-tab'));
  // Ark (via zag) moves focus asynchronously, a frame or two later depending
  // on its version, so wait until focus leaves the tab it started on.
  let press = async key => {
    let from = document.activeElement;
    from.dispatchEvent(new KeyboardEvent('keydown', {
      key,
      code: key,
      bubbles: true,
      cancelable: true
    }));
    await spec_helpers.waitForCondition(() => document.activeElement !== from, `focus to move on ${key}`);
  };
  let focusedTab = () => document.activeElement?.textContent;
  it('moves to the next and previous tabs with the arrow keys', async () => {
    triggers()[0].focus();
    await press('ArrowRight');
    spec_helpers.assert.strictEqual(focusedTab(), 'Build Status');
    await press('ArrowRight');
    spec_helpers.assert.strictEqual(focusedTab(), 'Commits');
    await press('ArrowLeft');
    spec_helpers.assert.strictEqual(focusedTab(), 'Build Status');
    spec_helpers.assert.notInclude(dispatched, 'core:move-right');
    spec_helpers.assert.notInclude(dispatched, 'core:move-left');
  });
  it('selects the tab it moves to', async () => {
    triggers()[0].focus();
    await press('ArrowRight');
    await spec_helpers.waitForCondition(() => selected() === 'BUILD_STATUS', 'the tab to be selected');
  });
  it('moves to the first and last tabs with Home and End', async () => {
    triggers()[1].focus();
    await press('End');
    spec_helpers.assert.strictEqual(focusedTab(), 'Files');
    await press('Home');
    spec_helpers.assert.strictEqual(focusedTab(), 'Overview');
  });
});
