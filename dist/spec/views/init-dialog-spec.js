'use strict';

var index = require('../../index5.js');
var path = require('path');
var lib_views_initDialog = require('../../lib/views/init-dialog.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('atom');
require('../../lib/hooks/use-model-value.js');
require('../../lib/object-format.js');
require('os');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../helpers.js');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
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
require('../../lib/tab-group.js');
require('../../lib/views/dialog-view.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/panel.js');
require('../../lib/views/tabbable.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/ui/select.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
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

// Port changes: the request is a plain stub (as in the other dialog specs),
// and the dialog's state is read from its rendered editor and buttons. The
// dialog renders into the workspace's modal panel, so query `document`.
describe('InitDialog', () => {
  function request(params = {
    dirPath: __dirname
  }) {
    return {
      getParams: () => params,
      accept: jasmine.createSpy('accept'),
      cancel: jasmine.createSpy('cancel')
    };
  }
  let editor = () => document.querySelector('.github-Dialog atom-text-editor').getModel();
  let acceptButton = () => document.querySelector('.github-Dialog-acceptButton');
  let cancelButton = () => document.querySelector('.github-Dialog-cancelButton');
  it('defaults the destination directory to the dirPath parameter', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_initDialog, {
      get request() {
        return request({
          dirPath: path.join('/home/me/src')
        });
      }
    }));
    spec_helpers.assert.strictEqual(editor().getText(), path.join('/home/me/src'));
  });
  it('disables the initialize button when the project path is empty', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_initDialog, {
      get request() {
        return request();
      }
    }));
    spec_helpers.assert.isFalse(acceptButton().disabled);
    editor().setText('');
    spec_helpers.assert.isTrue(acceptButton().disabled);
    editor().setText('/some/path');
    spec_helpers.assert.isFalse(acceptButton().disabled);
  });
  it('calls the request accept method with the chosen path', () => {
    let req = request();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_initDialog, {
      request: req
    }));
    editor().setText('/some/path');
    index.fireEvent.click(acceptButton());
    spec_helpers.assert.isTrue(req.accept.wasCalled);
    spec_helpers.assert.deepEqual(req.accept.mostRecentCall.args, ['/some/path', 'sha1']);
  });
  describe('the hash algorithm', () => {
    let radio = value => document.querySelector(`.github-Init-objectFormat input[value="${value}"]`);
    it('preselects the defaultObjectFormat parameter', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_initDialog, {
        get request() {
          return request({
            dirPath: __dirname,
            defaultObjectFormat: 'sha256'
          });
        }
      }));
      spec_helpers.assert.isTrue(radio('sha256').checked);
      spec_helpers.assert.isFalse(radio('sha1').checked);
    });
    it('preselects SHA-1 when the parameter is missing or unrecognized', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_initDialog, {
        get request() {
          return request({
            dirPath: __dirname,
            defaultObjectFormat: 'md5'
          });
        }
      }));
      spec_helpers.assert.isTrue(radio('sha1').checked);
      spec_helpers.assert.isFalse(radio('sha256').checked);
    });
    it('passes the chosen hash algorithm to accept', () => {
      let req = request();
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_initDialog, {
        request: req
      }));
      editor().setText('/some/path');
      index.fireEvent.click(radio('sha256'));
      index.fireEvent.click(acceptButton());
      spec_helpers.assert.deepEqual(req.accept.mostRecentCall.args, ['/some/path', 'sha256']);
    });
  });
  it('no-ops the accept callback with a blank chosen path', () => {
    let req = request({});
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_initDialog, {
      request: req
    }));
    editor().setText('');
    // The button is disabled, so accept the way the keyboard would.
    atom.commands.dispatch(document.querySelector('.github-Dialog'), 'core:confirm');
    spec_helpers.assert.isFalse(req.accept.wasCalled);
  });
  it('accepts once per click even when another copy of Solid delegates clicks', () => {
    // Stand-in for another package's copy of Solid: its delegated click
    // listener on `document` calls `$$click` on whatever was clicked. (See
    // `lib/solid-setup.ts`.)
    const foreignSolidListener = event => {
      const target = event.target;
      target?.$$click?.(event);
    };
    document.addEventListener('click', foreignSolidListener);
    try {
      const req = request();
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_initDialog, {
        request: req
      }));
      editor().setText('/some/path');
      spec_helpers.assert.isUndefined(acceptButton().$$click);
      index.fireEvent.click(acceptButton());
      spec_helpers.assert.strictEqual(req.accept.callCount, 1);
    } finally {
      document.removeEventListener('click', foreignSolidListener);
    }
  });
  it('calls the request cancel callback', () => {
    let req = request();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_initDialog, {
      request: req
    }));
    index.fireEvent.click(cancelButton());
    spec_helpers.assert.isTrue(req.cancel.wasCalled);
  });
});
