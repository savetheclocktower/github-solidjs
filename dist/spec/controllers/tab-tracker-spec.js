'use strict';

var lib_controllers_tabTracker = require('../../lib/controllers/tab-tracker.js');
var lib_items_gitTabItem = require('../../lib/items/git-tab-item.js');
var lib_items_githubTabItem = require('../../lib/items/github-tab-item.js');
var spec_helpers = require('../helpers.js');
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
require('../../lib/focusable-group.js');
require('../../solid.js');
require('../../lib/views/commit-view.js');
require('../../web.js');
require('../../index2.js');
require('../../lib/atom/atom-text-editor.js');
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

// Formerly part of RootController's spec.
describe('TabTracker', () => {
  for (let [tabName, uri] of [['git', lib_items_gitTabItem.buildURI()], ['github', lib_items_githubTabItem.buildURI()]]) {
    describe(`for the ${tabName} tab`, () => {
      let tracker;
      let activate;
      beforeEach(() => {
        tracker = new lib_controllers_tabTracker.TabTracker(tabName, {
          uri,
          getWorkspace: () => atom.workspace
        });
        spyOn(tracker, 'focus');
        activate = spyOn(atom.workspace.getCenter().getActivePane(), 'activate').andCallThrough();
      });
      /** Puts the tracker in a state, without a real dock item. */
      let given = ({
        rendered = false,
        visible = false,
        focused = false
      }) => {
        spyOn(tracker, 'isRendered').andReturn(rendered);
        spyOn(tracker, 'isVisible').andReturn(visible);
        spyOn(tracker, 'hasFocus').andReturn(focused);
      };
      it('reveals its item by opening its URI', () => {
        let open = spyOn(atom.workspace, 'open').andCallFake(async () => ({}));
        tracker.reveal();
        spec_helpers.assert.deepEqual(open.argsForCall, [[uri, {
          searchAllPanes: true,
          activateItem: true,
          activatePane: true
        }]]);
      });
      it('hides its item by URI', () => {
        let hide = spyOn(atom.workspace, 'hide').andReturn(true);
        tracker.hide();
        spec_helpers.assert.deepEqual(hide.argsForCall, [[uri]]);
      });
      describe('toggle()', () => {
        let reveal;
        let hide;
        beforeEach(() => {
          reveal = spyOn(tracker, 'reveal').andCallFake(async () => ({}));
          hide = spyOn(tracker, 'hide');
        });
        it('reveals the tab when it is not rendered', async () => {
          given({
            rendered: false,
            visible: false
          });
          await tracker.toggle();
          spec_helpers.assert.equal(reveal.callCount, 1);
          spec_helpers.assert.isFalse(hide.wasCalled);
        });
        it('reveals the tab when it is rendered but not visible', async () => {
          given({
            rendered: true,
            visible: false
          });
          await tracker.toggle();
          spec_helpers.assert.equal(reveal.callCount, 1);
        });
        it('hides the tab when it is visible', async () => {
          given({
            rendered: true,
            visible: true
          });
          await tracker.toggle();
          spec_helpers.assert.equal(hide.callCount, 1);
          spec_helpers.assert.isFalse(reveal.wasCalled);
        });
      });
      describe('toggleFocus()', () => {
        let reveal;
        beforeEach(() => {
          reveal = spyOn(tracker, 'reveal').andCallFake(async () => ({}));
        });
        it('reveals and focuses the tab when it is closed', async () => {
          given({
            rendered: false,
            visible: false,
            focused: false
          });
          await tracker.toggleFocus();
          spec_helpers.assert.equal(reveal.callCount, 1);
          spec_helpers.assert.isTrue(tracker.focus.wasCalled);
          spec_helpers.assert.isFalse(activate.wasCalled);
        });
        it('focuses the tab when it is open but not focused', async () => {
          given({
            rendered: true,
            visible: true,
            focused: false
          });
          await tracker.toggleFocus();
          spec_helpers.assert.isTrue(tracker.focus.wasCalled);
          spec_helpers.assert.isFalse(activate.wasCalled);
        });
        it('returns focus to the workspace center when the tab is focused', async () => {
          given({
            rendered: true,
            visible: true,
            focused: true
          });
          await tracker.toggleFocus();
          spec_helpers.assert.isFalse(tracker.focus.wasCalled);
          spec_helpers.assert.isTrue(activate.wasCalled);
        });
      });
      describe('ensureVisible()', () => {
        let reveal;
        beforeEach(() => {
          reveal = spyOn(tracker, 'reveal').andCallFake(async () => ({}));
        });
        it('reveals the tab when it is closed', async () => {
          given({
            rendered: false,
            visible: false
          });
          spec_helpers.assert.isTrue(await tracker.ensureVisible());
          spec_helpers.assert.equal(reveal.callCount, 1);
        });
        it('does nothing when the tab is already visible', async () => {
          given({
            rendered: true,
            visible: true
          });
          spec_helpers.assert.isFalse(await tracker.ensureVisible());
          spec_helpers.assert.equal(reveal.callCount, 0);
        });
      });
    });
  }
});
