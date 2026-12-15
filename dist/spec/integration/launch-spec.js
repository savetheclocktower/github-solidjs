'use strict';

var lib_items_gitTabItem = require('../../lib/items/git-tab-item.js');
var lib_items_githubTabItem = require('../../lib/items/github-tab-item.js');
var spec_helpers = require('../helpers.js');
var spec_integration_helpers = require('./helpers.js');
require('../../event-kit.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/focusable-group.js');
require('../../solid.js');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/views/commit-view.js');
require('../../web.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../lib/atom/atom-text-editor.js');
require('atom');
require('../../helpers.js');
require('../../index.js');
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
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/models/author.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/tooltip.js');
require('../../lib/atom/ui/select.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/co-author-form.js');
require('../../lib/views/recent-commits-view.js');
require('../../moment.js');
require('../../lib/emoji.js');
require('../../lib/views/time-ago.js');
require('../../lib/views/staging-view.js');
require('@electron/remote');
require('../../lib/models/composite-list-selection.js');
require('../../lib/models/list-selection.js');
require('../../lib/models/conflicts/resolution-progress.js');
require('../../lib/items/git-tab-item-context.js');
require('../../console.js');
require('../../lib/views/file-patch-list-item-view.js');
require('../../lib/views/merge-conflict-list-item-view.js');
require('../../lib/solid-setup.js');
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

// Port change: a "later run" serializes the workspace, resets it, sets the
// package up again with the same config directory, and deserializes the
// workspace, instead of building a fresh Atom environment.
describe('integration: package initialization', () => {
  spec_helpers.useSpecTimeout(20000);
  let context = null;
  afterEach(async () => {
    if (context) await spec_integration_helpers.teardown(context);
    context = null;
  });
  let rightDockURIs = () => atom.workspace.getRightDock().getPaneItems().map(i => i.getURI());
  let paneItemURIs = () => atom.workspace.getPaneItems().map(i => i.getURI?.());
  let bothTabs = [lib_items_gitTabItem.buildURI(), lib_items_githubTabItem.buildURI()];
  let hasBothTabs = () => bothTabs.every(uri => rightDockURIs().includes(uri));
  it('reveals the tabs on first run when the welcome package has been dismissed', async () => {
    context = await spec_integration_helpers.setup({
      initConfigDir: spec_integration_helpers.markFirstRun,
      initAtomEnv: () => atom.config.set('welcome.showOnStartup', false)
    });
    await spec_helpers.waitForCondition(hasBothTabs, 'both tabs');
    spec_helpers.assert.isTrue(atom.workspace.getRightDock().isVisible());
  });
  it('renders but does not reveal the tabs on first run when the welcome package has not been dismissed', async () => {
    context = await spec_integration_helpers.setup({
      initConfigDir: spec_integration_helpers.markFirstRun,
      initAtomEnv: () => atom.config.set('welcome.showOnStartup', true)
    });
    await spec_helpers.waitForCondition(hasBothTabs, 'both tabs');
    spec_helpers.assert.isFalse(atom.workspace.getRightDock().isVisible());
  });
  it('renders but does not reveal the tabs on new projects after the first run', async () => {
    context = await spec_integration_helpers.setup({
      initConfigDir: spec_integration_helpers.markNotFirstRun,
      state: {}
    });
    await spec_helpers.waitForCondition(hasBothTabs, 'both tabs');
    spec_helpers.assert.isFalse(atom.workspace.getRightDock().isVisible());
  });
  /** Runs once with `first`, changes things, "restarts" with `second`. */
  async function restart(first, change, second) {
    let prev = await spec_integration_helpers.setup({
      initConfigDir: spec_integration_helpers.markNotFirstRun,
      ...first
    });
    await change();
    // Undocumented, but what Pulsar itself calls to save and restore windows.
    let workspace = atom.workspace;
    let workspaceState = workspace.serialize();
    await spec_integration_helpers.teardown(prev);
    workspace.reset(atom.packages);
    context = await spec_integration_helpers.setup({
      initConfigDir: spec_integration_helpers.markNotFirstRun,
      configDirPath: prev.configDirPath,
      ...second
    });
    workspace.deserialize(workspaceState, atom.deserializers);
  }
  it('respects serialized state on existing projects after the first run', async () => {
    await restart({
      state: {
        newProject: false
      }
    }, async () => {
      await atom.workspace.open(lib_items_githubTabItem.buildURI(), {
        searchAllPanes: true
      });
      atom.workspace.hide(lib_items_gitTabItem.buildURI());
    }, {
      state: {
        newProject: false
      }
    });
    await spec_helpers.waitForCondition(() => paneItemURIs().includes(lib_items_githubTabItem.buildURI()), 'the GitHub tab');
    spec_helpers.assert.notInclude(paneItemURIs(), lib_items_gitTabItem.buildURI());
  });
  it('honors firstRun from legacy serialized state', async () => {
    await restart({
      state: {
        firstRun: true
      }
    }, async () => {
      await spec_helpers.waitForCondition(() => bothTabs.every(uri => paneItemURIs().includes(uri)), 'both tabs');
      let pane = atom.workspace.paneForURI(lib_items_gitTabItem.buildURI());
      pane.destroyItem(pane.itemForURI(lib_items_gitTabItem.buildURI()));
    }, {
      state: {
        firstRun: false
      }
    });
    await spec_helpers.waitForCondition(() => paneItemURIs().includes(lib_items_githubTabItem.buildURI()), 'the GitHub tab');
    spec_helpers.assert.notInclude(paneItemURIs(), lib_items_gitTabItem.buildURI());
  });
});
