'use strict';

var index = require('../../index5.js');
var path = require('path');
var index$1 = require('../../index3.js');
var lib_views_filePatchHeaderView = require('../../lib/views/file-patch-header-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/atom/button.js');
require('../../index2.js');
require('../../lib/atom/octicon.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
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
require('../../lib/atom-environment.js');

// Port changes: `itemType` is the item's class name rather than the class.
// The collapse/expand cases no longer check for a metrics event (telemetry
// was removed).
describe('FilePatchHeaderView', () => {
  let relPath = path.join('dir', 'a.txt');
  function build(overrides = {}) {
    let [props, setProps] = index$1.createStore({
      itemType: 'CommitPreviewItem',
      relPath,
      isCollapsed: false,
      stagingStatus: 'unstaged',
      isPartiallyStaged: false,
      hasUndoHistory: false,
      hasMultipleFileSelections: false,
      undoLastDiscard: () => {},
      diveIntoMirrorPatch: () => {},
      openFile: () => {},
      toggleFile: () => {},
      triggerExpand: () => {},
      triggerCollapse: () => {},
      ...overrides
    });
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_filePatchHeaderView, props));
    let find = selector => result.container.querySelector(selector);
    return {
      ...result,
      setProps,
      find,
      title: () => find('.github-FilePatchView-title').textContent
    };
  }
  describe('the title', () => {
    it('renders relative file path', () => {
      spec_helpers.assert.strictEqual(build().title(), relPath);
    });
    describe('when `ChangedFileItem`', () => {
      it('renders staging status for an unstaged patch', () => {
        let {
          title
        } = build({
          itemType: 'ChangedFileItem',
          stagingStatus: 'unstaged'
        });
        spec_helpers.assert.strictEqual(title(), `Unstaged Changes for ${relPath}`);
      });
      it('renders staging status for a staged patch', () => {
        let {
          title
        } = build({
          itemType: 'ChangedFileItem',
          stagingStatus: 'staged'
        });
        spec_helpers.assert.strictEqual(title(), `Staged Changes for ${relPath}`);
      });
    });
    it('renders title for a renamed file as oldPath → newPath', () => {
      let oldPath = path.join('dir', 'a.txt');
      let newPath = path.join('dir', 'b.txt');
      let {
        title
      } = build({
        relPath: oldPath,
        newPath
      });
      spec_helpers.assert.strictEqual(title(), `${oldPath} → ${newPath}`);
    });
  });
  describe('collapsing and expanding', () => {
    describe('when itemType is ChangedFileItem', () => {
      it('does not render collapse button', () => {
        let {
          find
        } = build({
          itemType: 'ChangedFileItem'
        });
        spec_helpers.assert.isNull(find('.github-FilePatchView-collapseButton'));
      });
    });
    describe('when itemType is not ChangedFileItem', () => {
      describe('when patch is collapsed', () => {
        it('renders a button with a chevron-right icon', () => {
          let {
            find
          } = build({
            isCollapsed: true
          });
          spec_helpers.assert.isNotNull(find('.github-FilePatchView-collapseButton'));
          spec_helpers.assert.isNotNull(find('.github-FilePatchView-collapseButtonIcon.icon-chevron-right'));
        });
        it('calls triggerExpand when clicked', () => {
          let triggerExpand = jasmine.createSpy('triggerExpand');
          let {
            find
          } = build({
            isCollapsed: true,
            triggerExpand
          });
          spec_helpers.assert.isFalse(triggerExpand.wasCalled);
          index.fireEvent.click(find('.github-FilePatchView-collapseButton'));
          spec_helpers.assert.isTrue(triggerExpand.wasCalled);
        });
      });
      describe('when patch is expanded', () => {
        it('renders a button with a chevron-down icon', () => {
          let {
            find
          } = build({
            isCollapsed: false
          });
          spec_helpers.assert.isNotNull(find('.github-FilePatchView-collapseButton'));
          spec_helpers.assert.isNotNull(find('.github-FilePatchView-collapseButtonIcon.icon-chevron-down'));
        });
        it('calls triggerCollapse when clicked', () => {
          let triggerCollapse = jasmine.createSpy('triggerCollapse');
          let {
            find
          } = build({
            isCollapsed: false,
            triggerCollapse
          });
          spec_helpers.assert.isFalse(triggerCollapse.wasCalled);
          index.fireEvent.click(find('.github-FilePatchView-collapseButton'));
          spec_helpers.assert.isTrue(triggerCollapse.wasCalled);
        });
      });
    });
  });
  describe('the button group', () => {
    it('includes undo discard if ChangedFileItem, undo history is available, and the patch is unstaged', () => {
      let undoLastDiscard = jasmine.createSpy('undoLastDiscard');
      let {
        find,
        setProps
      } = build({
        itemType: 'ChangedFileItem',
        hasUndoHistory: true,
        stagingStatus: 'unstaged',
        undoLastDiscard
      });
      spec_helpers.assert.isNotNull(find('button.icon-history'));
      index.fireEvent.click(find('button.icon-history'));
      spec_helpers.assert.isTrue(undoLastDiscard.wasCalled);
      setProps({
        hasUndoHistory: false,
        stagingStatus: 'unstaged'
      });
      spec_helpers.assert.isNull(find('button.icon-history'));
      setProps({
        hasUndoHistory: true,
        stagingStatus: 'staged'
      });
      spec_helpers.assert.isNull(find('button.icon-history'));
    });
    function patchToggleTest(stagingStatus, buttonClass, oppositeButtonClass) {
      return () => {
        let diveIntoMirrorPatch = jasmine.createSpy('diveIntoMirrorPatch');
        let {
          find
        } = build({
          stagingStatus,
          diveIntoMirrorPatch,
          isPartiallyStaged: true
        });
        spec_helpers.assert.isNotNull(find(`button.${buttonClass}`), `${buttonClass} expected`);
        spec_helpers.assert.isNull(find(`button.${oppositeButtonClass}`), `${oppositeButtonClass} not expected`);
        index.fireEvent.click(find(`button.${buttonClass}`));
        spec_helpers.assert.isTrue(diveIntoMirrorPatch.wasCalled);
      };
    }
    describe('when the patch is partially staged', () => {
      it('includes a toggle to staged button when unstaged', patchToggleTest('unstaged', 'icon-tasklist', 'icon-list-unordered'));
      it('includes a toggle to unstaged button when staged', patchToggleTest('staged', 'icon-list-unordered', 'icon-tasklist'));
    });
    describe('the jump-to-file button', () => {
      it('calls the jump to file action prop', () => {
        let openFile = jasmine.createSpy('openFile');
        let {
          find
        } = build({
          openFile
        });
        index.fireEvent.click(find('button.icon-code'));
        spec_helpers.assert.isTrue(openFile.wasCalled);
      });
      it('is singular when selections exist within a single file patch', () => {
        let {
          find
        } = build({
          hasMultipleFileSelections: false
        });
        spec_helpers.assert.strictEqual(find('button.icon-code').textContent.trim(), 'Jump To File');
      });
      it('is plural when selections exist within multiple file patches', () => {
        let {
          find
        } = build({
          hasMultipleFileSelections: true
        });
        spec_helpers.assert.strictEqual(find('button.icon-code').textContent.trim(), 'Jump To Files');
      });
    });
    function toggleFileTest(stagingStatus, buttonClass, oppositeButtonClass) {
      return () => {
        let toggleFile = jasmine.createSpy('toggleFile');
        let {
          find
        } = build({
          toggleFile,
          stagingStatus
        });
        spec_helpers.assert.isNotNull(find(`button.${buttonClass}`), `${buttonClass} expected`);
        spec_helpers.assert.isNull(find(`button.${oppositeButtonClass}`), `${oppositeButtonClass} not expected`);
        index.fireEvent.click(find(`button.${buttonClass}`));
        spec_helpers.assert.isTrue(toggleFile.wasCalled);
      };
    }
    it('includes a stage file button when unstaged', toggleFileTest('unstaged', 'icon-move-down', 'icon-move-up'));
    it('includes an unstage file button when staged', toggleFileTest('staged', 'icon-move-up', 'icon-move-down'));
    it('does not render buttons when in a CommitDetailItem', () => {
      let {
        find
      } = build({
        itemType: 'CommitDetailItem'
      });
      spec_helpers.assert.isNull(find('.btn-group'));
    });
    it('does not render buttons when in an IssueishDetailItem', () => {
      let {
        find
      } = build({
        itemType: 'IssueishDetailItem'
      });
      spec_helpers.assert.isNull(find('.btn-group'));
    });
  });
});
