'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_tabGroup = require('../../lib/tab-group.js');
var lib_views_dialogView = require('../../lib/views/dialog-view.js');
var lib_views_tabbable = require('../../lib/views/tabbable.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/panel.js');
require('atom');
require('../../helpers.js');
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
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/ui/select.js');
require('../../dedent.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../git-shell-out-strategy.js');
require('@electron/remote');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../../lib/async-queue.js');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/patch/file.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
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
require('../utils.js');
require('electron');
require('../../index5.js');
require('../../index3.js');

var _tmpl$ = /*#__PURE__*/web.template(`<button class=spec-Opener>open`);
describe('DialogView', () => {
  describe('focus', () => {
    let setOpen;
    let showOpener;
    let opener;
    beforeEach(() => {
      let [open, _setOpen] = solid.createSignal(false);
      let [openerShown, _showOpener] = solid.createSignal(true);
      setOpen = _setOpen;
      showOpener = _showOpener;
      let {
        container
      } = spec_render.renderWithPulsar(() => [solid.createComponent(solid.Show, {
        get when() {
          return openerShown();
        },
        get children() {
          return _tmpl$();
        }
      }), solid.createComponent(solid.Show, {
        get when() {
          return open();
        },
        get children() {
          return (() => {
            let tabGroup = new lib_tabGroup();
            return solid.createComponent(lib_views_dialogView, {
              tabGroup: tabGroup,
              inProgress: false,
              accept: () => setOpen(false),
              cancel: () => setOpen(false),
              get children() {
                return solid.createComponent(lib_views_tabbable.TabbableInput, {
                  tabGroup: tabGroup,
                  autofocus: true,
                  "class": "spec-Field"
                });
              }
            });
          })();
        }
      })]);
      opener = () => container.querySelector('.spec-Opener');
    });
    let field = () => document.querySelector('.github-Dialog .spec-Field');
    /** Opens the dialog from the opener, and waits for it to take focus. */
    let openDialog = async () => {
      opener().focus();
      setOpen(true);
      // Simulates a dialog that focuses its first field once it renders.
      await spec_helpers.waitForCondition(() => !!field());
      field().focus();
      spec_helpers.assert.strictEqual(document.activeElement, field());
    };
    it('returns focus to where it was when the dialog is cancelled', async () => {
      await openDialog();
      atom.commands.dispatch(field(), 'core:cancel');
      spec_helpers.assert.isNull(field());
      spec_helpers.assert.strictEqual(document.activeElement, opener());
    });
    it('returns focus to where it was when the dialog is accepted', async () => {
      await openDialog();
      setOpen(false); // As the accept button does.
      spec_helpers.assert.strictEqual(document.activeElement, opener());
    });
    it('leaves focus alone if the element that had it is gone', async () => {
      await openDialog();
      showOpener(false);
      setOpen(false);
      spec_helpers.assert.isNull(opener());
      spec_helpers.assert.notStrictEqual(document.activeElement, field());
    });
  });
});
