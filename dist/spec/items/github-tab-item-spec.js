'use strict';

var lib_items_githubTabItem = require('../../lib/items/github-tab-item.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_helpers = require('../helpers.js');
var spec_items_sharedPaneItemBehavior = require('./shared-pane-item-behavior.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../../lib/solid-setup.js');
require('../../web.js');
require('../../solid.js');
require('@electron/remote');
require('atom');
require('../../dedent.js');
require('electron');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../helpers.js');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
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

// Port changes: the item is a plain object now, and its view
// (`GithubTabItemView`) reports the working directory to it, so these test
// the item directly. Dropped: "detects when it has focus" (the item no longer
// has `hasFocus`; nothing asked it).
describe('GithubTabItem', () => {
  it('opens in the right dock with a fixed title and icon', async () => {
    jasmine.useRealClock();
    let sub = atom.workspace.addOpener(uri => lib_items_githubTabItem.matches(uri) ? new lib_items_githubTabItem(uri) : undefined);
    try {
      let item = await atom.workspace.open(lib_items_githubTabItem.buildURI());
      spec_helpers.assert.isTrue(item instanceof lib_items_githubTabItem);
      spec_helpers.assert.include(atom.workspace.getRightDock().getPaneItems(), item);
      spec_helpers.assert.strictEqual(item.getURI(), 'atomx-github-solidjs://dock-item/github');
      spec_helpers.assert.strictEqual(item.getTitle(), 'GitHub');
      spec_helpers.assert.strictEqual(item.getIconName(), 'octoface');
      spec_helpers.assert.strictEqual(item.getPreferredWidth(), 400);
      item.destroy();
    } finally {
      sub.dispose();
    }
  });
  it('matches only its own URI', () => {
    spec_helpers.assert.isTrue(lib_items_githubTabItem.matches(lib_items_githubTabItem.buildURI()));
    spec_helpers.assert.isFalse(lib_items_githubTabItem.matches('atomx-github-solidjs://dock-item/git'));
  });
  it('accesses the working directory path its view sets', () => {
    let item = new lib_items_githubTabItem();
    spec_helpers.assert.isNull(item.getWorkingDirectory());
    item.setWorkingDirectory('/some/dir');
    spec_helpers.assert.strictEqual(item.getWorkingDirectory(), '/some/dir');
  });
  it('serializes itself', () => {
    spec_helpers.assert.deepEqual(new lib_items_githubTabItem().serialize(), {
      deserializer: `${lib_packageConfig.PACKAGE_NAME}:GithubDockItem`,
      uri: 'atomx-github-solidjs://dock-item/github'
    });
  });
  it('copies itself', () => {
    let item = new lib_items_githubTabItem();
    let copy = item.copy();
    spec_helpers.assert.notStrictEqual(copy, item);
    spec_helpers.assert.strictEqual(copy.getURI(), item.getURI());
  });
  spec_items_sharedPaneItemBehavior.itBehavesLikeABasePaneItem(() => new lib_items_githubTabItem());
});
