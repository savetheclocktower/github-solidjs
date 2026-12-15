'use strict';

var lib_items_gitTabItem = require('../../lib/items/git-tab-item.js');
var lib_packageConfig = require('../../lib/package-config.js');
var lib_views_commitView = require('../../lib/views/commit-view.js');
var lib_views_recentCommitsView = require('../../lib/views/recent-commits-view.js');
var lib_views_stagingView = require('../../lib/views/staging-view.js');
var spec_helpers = require('../helpers.js');
var spec_items_sharedPaneItemBehavior = require('./shared-pane-item-behavior.js');
require('../../event-kit.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/focusable-group.js');
require('../../solid.js');
require('../../package-json.js');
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
require('../../moment.js');
require('../../lib/emoji.js');
require('../../lib/views/time-ago.js');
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

// Port changes: the item is a plain object now, and its view
// (`GitTabItemView`) has its own specs, so these test the item directly.
// Dropped: "forwards all props to the GitTabContainer" (the item has no
// props). "forwards imperative focus manipulation methods to its controller"
// is now: each focus method enters the matching stop of the item's focus
// group, and selecting a staging item asks the registered staging view.
describe('GitTabItem', () => {
  it('opens in the right dock with a fixed title and icon', async () => {
    jasmine.useRealClock();
    let sub = atom.workspace.addOpener(uri => lib_items_gitTabItem.matches(uri) ? new lib_items_gitTabItem(uri) : undefined);
    try {
      let item = await atom.workspace.open(lib_items_gitTabItem.buildURI());
      spec_helpers.assert.isTrue(item instanceof lib_items_gitTabItem);
      spec_helpers.assert.include(atom.workspace.getRightDock().getPaneItems(), item);
      spec_helpers.assert.strictEqual(item.getURI(), 'atomx-github-solidjs://dock-item/git');
      spec_helpers.assert.strictEqual(item.getTitle(), 'Git');
      spec_helpers.assert.strictEqual(item.getIconName(), 'git-commit');
      spec_helpers.assert.strictEqual(item.getPreferredWidth(), 400);
      item.destroy();
    } finally {
      sub.dispose();
    }
  });
  it('matches only its own URI', () => {
    spec_helpers.assert.isTrue(lib_items_gitTabItem.matches(lib_items_gitTabItem.buildURI()));
    spec_helpers.assert.isFalse(lib_items_gitTabItem.matches('atomx-github-solidjs://dock-item/github'));
  });
  it('serializes itself', () => {
    spec_helpers.assert.deepEqual(new lib_items_gitTabItem().serialize(), {
      deserializer: `${lib_packageConfig.PACKAGE_NAME}:GitDockItem`,
      uri: 'atomx-github-solidjs://dock-item/git'
    });
  });
  it('copies itself', () => {
    let item = new lib_items_gitTabItem();
    let copy = item.copy();
    spec_helpers.assert.notStrictEqual(copy, item);
    spec_helpers.assert.strictEqual(copy.getURI(), item.getURI());
  });
  it('reports the working directory its view sets', () => {
    let item = new lib_items_gitTabItem();
    spec_helpers.assert.isNull(item.getWorkingDirectory());
    item.setWorkingDirectory('/some/dir');
    spec_helpers.assert.strictEqual(item.getWorkingDirectory(), '/some/dir');
  });
  spec_items_sharedPaneItemBehavior.itBehavesLikeABasePaneItem(() => new lib_items_gitTabItem());
  describe('focus', () => {
    let item;
    let focus;
    beforeEach(() => {
      item = new lib_items_gitTabItem();
      focus = spyOn(item.focusGroup, 'focus').andReturn(Promise.resolve(true));
    });
    it('restores focus to the staging view, or else the commit editor, by default', () => {
      item.restoreFocus();
      spec_helpers.assert.deepEqual(focus.mostRecentCall.args, [lib_views_stagingView.STAGING, lib_views_commitView.COMMIT_EDITOR]);
    });
    it('restores focus to whichever stop had it last', () => {
      item.focusGroup.lastFocusedId = lib_views_recentCommitsView.RECENT_COMMIT;
      item.focus();
      spec_helpers.assert.deepEqual(focus.mostRecentCall.args, [lib_views_recentCommitsView.RECENT_COMMIT, lib_views_commitView.COMMIT_EDITOR]);
    });
    it('restores focus when its root element is focused', () => {
      item.element.dispatchEvent(new FocusEvent('focus'));
      spec_helpers.assert.deepEqual(focus.mostRecentCall.args, [lib_views_stagingView.STAGING, lib_views_commitView.COMMIT_EDITOR]);
    });
    it('focuses the commit preview button', () => {
      item.focusAndSelectCommitPreviewButton();
      spec_helpers.assert.deepEqual(focus.mostRecentCall.args, [lib_views_commitView.COMMIT_PREVIEW_BUTTON]);
    });
    it('focuses the recent commits', () => {
      item.focusAndSelectRecentCommit();
      spec_helpers.assert.deepEqual(focus.mostRecentCall.args, [lib_views_recentCommitsView.RECENT_COMMIT]);
    });
    it('selects a staging item, then focuses the staging view', () => {
      let quietlySelectItem = jasmine.createSpy('quietlySelectItem').andReturn(true);
      item.registerStagingView({
        quietlySelectItem
      });
      item.focusAndSelectStagingItem('a.txt', 'staged');
      spec_helpers.assert.deepEqual(quietlySelectItem.mostRecentCall.args, ['a.txt', 'staged']);
      spec_helpers.assert.deepEqual(focus.mostRecentCall.args, [lib_views_stagingView.STAGING]);
    });
  });
  describe('the staging view', () => {
    it('answers quietlySelectItem while registered', () => {
      let item = new lib_items_gitTabItem();
      let quietlySelectItem = jasmine.createSpy('quietlySelectItem').andReturn(true);
      let sub = item.registerStagingView({
        quietlySelectItem
      });
      spec_helpers.assert.isTrue(item.quietlySelectItem('a.txt', 'unstaged'));
      spec_helpers.assert.deepEqual(quietlySelectItem.mostRecentCall.args, ['a.txt', 'unstaged']);
      sub.dispose();
      spec_helpers.assert.isFalse(item.quietlySelectItem('a.txt', 'unstaged'));
      spec_helpers.assert.strictEqual(quietlySelectItem.callCount, 1);
    });
    it('returns false when no staging view is registered', () => {
      spec_helpers.assert.isFalse(new lib_items_gitTabItem().quietlySelectItem('a.txt', 'staged'));
    });
    it("doesn't unregister a newer staging view when an older one is disposed", () => {
      let item = new lib_items_gitTabItem();
      let older = item.registerStagingView({
        quietlySelectItem: () => false
      });
      item.registerStagingView({
        quietlySelectItem: () => true
      });
      older.dispose();
      spec_helpers.assert.isTrue(item.quietlySelectItem('a.txt', 'staged'));
    });
  });
});
