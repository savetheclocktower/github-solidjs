'use strict';

var web = require('../../../web.js');
var lib_atom_commands = require('../../../lib/atom/commands.js');
var lib_atom_ui_select = require('../../../lib/atom/ui/select.js');
var spec_helpers = require('../../helpers.js');
var spec_render = require('../../render.js');
var solid = require('../../../solid.js');
require('../../../lib/atom-environment.js');
require('../../../lib/solid-setup.js');
require('@electron/remote');
require('atom');
require('../../../dedent.js');
require('electron');
require('../../../index.js');
require('../../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../../event-kit.js');
require('../../../helpers.js');
require('os');
require('events');
require('../../../lib/items/changed-file-item.js');
require('../../../lib/atom/uri-pattern.js');
require('url');
require('../../../lib/package-config.js');
require('../../../package-json.js');
require('../../../lib/items/file-patch-pane-item.js');
require('../../../lib/atom/base-pane-item.js');
require('../../../lib/models/author.js');
require('../../../lib/get-repo-pipeline-manager.js');
require('../../../lib/action-pipeline.js');
require('../../../composite-git-strategy.js');
require('../../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../../lib/git-prompt-server.js');
require('net');
require('../../../lib/git-temp-dir.js');
require('../../../lib/git-worker.js');
require('../../../lib/models/command-config.js');
require('crypto');
require('../../../lib/models/patch/file.js');
require('../../../lib/models/branch-set.js');
require('../../../lib/models/branch.js');
require('../../../lib/models/commit.js');
require('../../../lib/models/patch/builder.js');
require('../../../console.js');
require('../../../lib/models/patch/file-patch.js');
require('../../../lib/models/patch/patch.js');
require('../../../lib/models/patch/hunk.js');
require('../../../lib/models/patch/region.js');
require('../../../lib/models/patch/multi-file-patch.js');
require('../../../lib/models/patch/patch-buffer.js');
require('../../../lib/models/operation-states.js');
require('../../../lib/models/remote-set.js');
require('../../../lib/models/remote.js');
require('../../../lib/models/endpoint.js');
require('../../../lib/models/repository-states/cache/keys.js');
require('../../../lib/views/git-timings-view.js');
require('../../../lib/atom/octicon.js');
require('../../../index2.js');
require('../../../lib/models/file-system-change-observer.js');
require('../../../lib/models/event-logger.js');
require('../../../lib/models/repository.js');
require('../../../index4.js');
require('../../../lib/models/repository-states/absent.js');
require('../../../lib/models/repository-states/absent-guess.js');
require('../../../lib/models/repository-states/loading.js');
require('../../../lib/models/repository-states/loading-guess.js');
require('../../../lib/models/repository-states/cloning.js');
require('../../../lib/models/repository-states/destroyed.js');
require('../../../lib/models/repository-states/empty.js');
require('../../../lib/models/repository-states/initializing.js');
require('../../../lib/models/repository-states/present.js');
require('../../../discard-history.js');
require('../../../lib/models/discard-history-stores.js');
require('../../../lib/models/workspace-change-observer.js');
require('../../../lib/models/repository-states/too-large.js');
require('../../../lib/models/repository-states/untrusted-config.js');
require('../../../lib/models/repository-states/untrusted.js');
require('../../../lib/models/repository-states/untrusted-owner.js');
require('../../utils.js');
require('../../../index5.js');
require('../../../index3.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=spec-Dialog>`);
describe('Select', () => {
  let cancel;
  let container;
  beforeEach(() => {
    cancel = jasmine.createSpy('core:cancel');
    // Stands in for a dialog, which handles `core:cancel` from its fields.
    ({
      container
    } = spec_render.renderWithPulsar(() => (() => {
      var _el$ = _tmpl$();
      web.insert(_el$, solid.createComponent(lib_atom_commands.default, {
        target: ".spec-Dialog",
        get children() {
          return solid.createComponent(lib_atom_commands.Command, {
            command: "core:cancel",
            callback: cancel
          });
        }
      }), null);
      web.insert(_el$, solid.createComponent(lib_atom_ui_select, {
        options: ['apple', 'banana', 'cherry']
      }), null);
      return _el$;
    })()));
  });
  let input = () => container.querySelector('.solid-select-input');
  let listIsOpen = () => !!container.querySelector('.solid-select-list');
  let type = text => {
    input().value = text;
    input().dispatchEvent(new InputEvent('input', {
      bubbles: true
    }));
  };
  let press = key => input().dispatchEvent(new KeyboardEvent('keydown', {
    key,
    code: key,
    bubbles: true,
    cancelable: true
  }));
  it('closes an open list with Escape, without cancelling', () => {
    input().focus();
    type('an');
    spec_helpers.assert.isTrue(listIsOpen());
    press('Escape');
    spec_helpers.assert.isFalse(listIsOpen());
    spec_helpers.assert.isFalse(cancel.wasCalled);
    spec_helpers.assert.strictEqual(document.activeElement, input());
  });
  it('cancels with Escape when the list is closed, keeping focus', () => {
    input().focus();
    spec_helpers.assert.isFalse(listIsOpen());
    press('Escape');
    spec_helpers.assert.equal(cancel.callCount, 1);
    spec_helpers.assert.strictEqual(document.activeElement, input());
  });
  it('closes the list on the first Escape and cancels on the second', () => {
    input().focus();
    type('an');
    press('Escape');
    spec_helpers.assert.isFalse(cancel.wasCalled);
    press('Escape');
    spec_helpers.assert.equal(cancel.callCount, 1);
  });
  it('leaves its other keys to solid-select', () => {
    input().focus();
    // A plain array of options isn't filtered; typing just opens the list.
    type('a');
    press('ArrowDown');
    press('Enter');
    spec_helpers.assert.isFalse(listIsOpen());
    spec_helpers.assert.match(container.querySelector('.solid-select-single-value').textContent, /banana/);
  });
});
