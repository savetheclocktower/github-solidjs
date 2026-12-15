'use strict';

var web = require('../../web.js');
var index = require('../../index5.js');
var solid = require('../../solid.js');
var lib_tabGroup = require('../../lib/tab-group.js');
var lib_views_dialogView = require('../../lib/views/dialog-view.js');
var lib_views_tabbable = require('../../lib/views/tabbable.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../_commonjsHelpers.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/panel.js');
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
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/ui/select.js');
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
require('../../index3.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=custom>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<button class=spec-Opener>open`);
// Port changes: the dialog renders into Pulsar's modal panel, so these find
// its elements in the document, and dispatch the commands on it instead of
// calling the `Command` callbacks. Added: the accept button's disabled
// states, and returning focus when the dialog closes.
describe('DialogView', () => {
  function build(overrides = {}, children = () => _tmpl$()) {
    let props = {
      tabGroup: new lib_tabGroup(),
      inProgress: false,
      accept: () => {},
      cancel: () => {},
      ...overrides
    };
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_dialogView, solid.mergeProps(props, {
      get children() {
        return children();
      }
    })));
    let dialog = () => document.querySelector('.github-Dialog');
    let find = selector => dialog().querySelector(selector);
    return {
      ...result,
      dialog,
      find
    };
  }
  it('includes common dialog elements', () => {
    let {
      dialog,
      find
    } = build();
    spec_helpers.assert.isTrue(atom.workspace.getModalPanels().some(panel => panel.getItem() instanceof Node && panel.getItem().contains(dialog())));
    for (let selector of ['main.github-DialogForm', 'footer.github-DialogFooter', '.github-DialogInfo', '.github-DialogButtons', '.btn.github-Dialog-cancelButton', '.btn.btn-primary']) {
      spec_helpers.assert.isNotNull(find(selector), selector);
    }
    spec_helpers.assert.isNull(find('header.github-DialogPrompt'));
    spec_helpers.assert.isNull(find('.loading-spinner-small'));
    spec_helpers.assert.isNull(find('.error-messages'));
  });
  describe('customization', () => {
    it('includes a prompt banner if the prompt prop is provided', () => {
      let {
        find
      } = build({
        prompt: 'some text'
      });
      spec_helpers.assert.strictEqual(find('header.github-DialogPrompt').textContent, 'some text');
    });
    it('inserts custom form contents', () => {
      let {
        find
      } = build({}, () => _tmpl$2());
      spec_helpers.assert.isNotNull(find('main .custom'));
    });
    it('displays a spinner and custom message when in progress', () => {
      let {
        find
      } = build({
        progressMessage: 'crunching numbers',
        inProgress: true
      });
      spec_helpers.assert.isNotNull(find('.loading-spinner-small'));
      spec_helpers.assert.strictEqual(find('.github-DialogProgress-message').textContent, 'crunching numbers');
    });
    it('omits the spinner when no progress message is provided', () => {
      let {
        find
      } = build({
        inProgress: true
      });
      spec_helpers.assert.isNull(find('.loading-spinner-small'));
      spec_helpers.assert.isNull(find('.github-DialogProgress-message'));
    });
    it('uses custom classes and label for the accept button', () => {
      let {
        find
      } = build({
        acceptClassName: 'icon icon-repo-clone',
        acceptText: 'Engage'
      });
      let button = find('.btn-primary');
      spec_helpers.assert.isTrue(button.classList.contains('icon'));
      spec_helpers.assert.isTrue(button.classList.contains('icon-repo-clone'));
      spec_helpers.assert.strictEqual(button.textContent, 'Engage');
    });
  });
  it('disables the accept button while in progress, or when accepting is not enabled', () => {
    let acceptDisabled = overrides => {
      let {
        find,
        unmount
      } = build(overrides);
      let disabled = find('.btn-primary').disabled;
      unmount();
      return disabled;
    };
    spec_helpers.assert.isFalse(acceptDisabled({}));
    spec_helpers.assert.isTrue(acceptDisabled({
      inProgress: true
    }));
    spec_helpers.assert.isTrue(acceptDisabled({
      acceptEnabled: false
    }));
  });
  it('displays an error with a friendly explanation', () => {
    let error = Object.assign(new Error('unfriendly'), {
      userMessage: 'friendly'
    });
    let {
      find
    } = build({
      error: error
    });
    spec_helpers.assert.strictEqual(find('.error-messages li').textContent, 'friendly');
  });
  it('falls back to presenting the regular error message', () => {
    let {
      find
    } = build({
      error: new Error('other')
    });
    spec_helpers.assert.strictEqual(find('.error-messages li').textContent, 'other');
  });
  it('calls the accept callback on a core:confirm event', () => {
    let accept = jasmine.createSpy('accept');
    let {
      dialog
    } = build({
      accept
    });
    atom.commands.dispatch(dialog(), 'core:confirm');
    spec_helpers.assert.isTrue(accept.wasCalled);
  });
  it('calls the accept callback on an accept button click', () => {
    let accept = jasmine.createSpy('accept');
    let {
      find
    } = build({
      accept
    });
    index.fireEvent.click(find('.btn-primary'));
    spec_helpers.assert.isTrue(accept.wasCalled);
  });
  it('calls the cancel callback on a core:cancel event', () => {
    let cancel = jasmine.createSpy('cancel');
    let {
      dialog
    } = build({
      cancel
    });
    atom.commands.dispatch(dialog(), 'core:cancel');
    spec_helpers.assert.isTrue(cancel.wasCalled);
  });
  it('calls the cancel callback on a cancel button click', () => {
    let cancel = jasmine.createSpy('cancel');
    let {
      find
    } = build({
      cancel
    });
    index.fireEvent.click(find('.github-Dialog-cancelButton'));
    spec_helpers.assert.isTrue(cancel.wasCalled);
  });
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
          return _tmpl$3();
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
