'use strict';

var web = require('../../web.js');
var index = require('../../index5.js');
var lib_views_actionableReviewView = require('../../lib/views/actionable-review-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('@electron/remote');
require('atom');
require('../../index2.js');
require('../../lib/atom/atom-text-editor.js');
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
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/menu-context.js');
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
require('../../index3.js');

var _tmpl$ = /*#__PURE__*/web.template(`<button>Actions`);
describe('ActionableReviewView', () => {
  let menus;
  let contentUpdater;
  // Stand-ins for Electron's `Menu`/`MenuItem`: record what would be shown.
  let createMenu = () => {
    let menu = {
      items: [],
      popup: jasmine.createSpy('popup')
    };
    menus.push(menu);
    return {
      append: item => menu.items.push(item),
      popup: menu.popup
    };
  };
  let createMenuItem = options => options;
  let comment = (overrides = {}) => ({
    id: 'comment-1',
    body: 'Original **text**',
    url: 'https://github.com/owner/repo/pull/1#discussion_r1',
    viewerCanUpdate: true,
    viewerCanDelete: true,
    author: {
      login: 'someone'
    },
    ...overrides
  });
  /** Renders the view with a button that opens its actions menu. */
  let renderView = (content, extra = {}) => spec_render.renderWithPulsar(() => solid.createComponent(lib_views_actionableReviewView, {
    originalContent: content,
    contentUpdater: contentUpdater,
    get contentDeleter() {
      return extra.contentDeleter;
    },
    createMenu: createMenu,
    createMenuItem: createMenuItem,
    render: showActionsMenu => (() => {
      var _el$ = _tmpl$();
      _el$.addEventListener("click", event => showActionsMenu(event, content, content.author));
      return _el$;
    })()
  }));
  let openMenu = () => {
    index.fireEvent.click(index.screen.getByRole('button', {
      name: 'Actions'
    }));
    return menus[menus.length - 1];
  };
  let labels = menu => menu.items.map(item => item.label);
  let choose = (menu, label) => menu.items.find(item => item.label === label).click();
  let editor = () => document.querySelector('.github-Review-editable atom-text-editor');
  beforeEach(() => {
    menus = [];
    contentUpdater = jasmine.createSpy('contentUpdater');
  });
  describe('the actions menu', () => {
    it('offers Edit, Delete, Open on GitHub, and Report abuse', () => {
      renderView(comment(), {
        contentDeleter: jasmine.createSpy('delete')
      });
      let menu = openMenu();
      spec_helpers.assert.deepEqual(labels(menu), ['Edit', 'Delete', 'Open on GitHub', 'Report abuse']);
      expect(menu.popup.callCount).toBe(1);
    });
    it('leaves out Edit when the viewer can’t update the content', () => {
      renderView(comment({
        viewerCanUpdate: false
      }), {
        contentDeleter: jasmine.createSpy('delete')
      });
      spec_helpers.assert.isFalse(labels(openMenu()).includes('Edit'));
    });
    it('leaves out Delete when the viewer can’t delete the content', () => {
      renderView(comment({
        viewerCanDelete: false
      }), {
        contentDeleter: jasmine.createSpy('delete')
      });
      spec_helpers.assert.isFalse(labels(openMenu()).includes('Delete'));
    });
    it('leaves out Delete when there’s nothing to delete with', () => {
      // Review summaries: no `contentDeleter` (and no `viewerCanDelete`).
      renderView(comment({
        viewerCanDelete: undefined
      }));
      spec_helpers.assert.isFalse(labels(openMenu()).includes('Delete'));
    });
    it('leaves out Report abuse for content without an author', () => {
      renderView(comment({
        author: null
      }));
      spec_helpers.assert.isFalse(labels(openMenu()).includes('Report abuse'));
    });
    it('deletes the content by ID', () => {
      let contentDeleter = jasmine.createSpy('delete');
      renderView(comment(), {
        contentDeleter
      });
      choose(openMenu(), 'Delete');
      expect(contentDeleter).toHaveBeenCalledWith('comment-1');
    });
  });
  describe('editing', () => {
    // Regression: Edit opened an empty editor instead of the current text.
    it('starts with the content’s current text', () => {
      renderView(comment());
      choose(openMenu(), 'Edit');
      spec_helpers.assert.strictEqual(editor()?.getModel().getText(), 'Original **text**');
    });
    it('focuses the editor', async () => {
      renderView(comment());
      choose(openMenu(), 'Edit');
      await spec_helpers.waitForCondition(() => !!editor()?.contains(document.activeElement), 'the editor to have focus', 2000);
    });
    it('saves changed text and stops editing', async () => {
      renderView(comment());
      choose(openMenu(), 'Edit');
      editor().getModel().setText('Revised text');
      index.fireEvent.click(index.screen.getByRole('button', {
        name: 'Update comment'
      }));
      expect(contentUpdater).toHaveBeenCalledWith('comment-1', 'Revised text');
      await spec_helpers.waitForCondition(() => editor() === null, 'editing to end', 2000);
    });
    it('doesn’t save unchanged text', () => {
      renderView(comment());
      choose(openMenu(), 'Edit');
      index.fireEvent.click(index.screen.getByRole('button', {
        name: 'Update comment'
      }));
      expect(contentUpdater).not.toHaveBeenCalled();
      spec_helpers.assert.isTrue(editor() === null);
    });
    it('cancels without asking when nothing changed', () => {
      let confirm = spyOn(atom, 'confirm');
      renderView(comment());
      choose(openMenu(), 'Edit');
      index.fireEvent.click(index.screen.getByRole('button', {
        name: 'Cancel'
      }));
      expect(confirm).not.toHaveBeenCalled();
      spec_helpers.assert.isTrue(editor() === null);
    });
    it('asks before discarding changes on cancel', () => {
      // 1 is "Cancel" in the confirmation: keep editing.
      let confirm = spyOn(atom, 'confirm').andReturn(1);
      renderView(comment());
      choose(openMenu(), 'Edit');
      editor().getModel().setText('Unsaved');
      index.fireEvent.click(index.screen.getByRole('button', {
        name: 'Cancel'
      }));
      expect(confirm.callCount).toBe(1);
      spec_helpers.assert.isTrue(editor() !== null);
    });
  });
});
