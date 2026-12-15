'use strict';

var index = require('../../index5.js');
var lib_views_credentialDialog = require('../../lib/views/credential-dialog.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../helpers.js');
require('atom');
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
require('../../lib/tab-group.js');
require('../../lib/views/dialog-view.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/panel.js');
require('../../lib/views/tabbable.js');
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

// Port changes: the request is a plain stub; fields are filled the way typing
// fills them (an `input` event per change); state is read from the rendered
// dialog, which is in the workspace's modal panel (query `document`).
describe('CredentialDialog', () => {
  function request(params = {}) {
    return {
      getParams: () => params,
      accept: jasmine.createSpy('accept'),
      cancel: jasmine.createSpy('cancel')
    };
  }
  let find = selector => document.querySelector(`.github-Dialog ${selector}`);
  let type = (selector, text) => {
    let input = find(selector);
    input.value = text;
    index.fireEvent.input(input);
  };
  let acceptButton = () => document.querySelector('.github-Dialog-acceptButton');
  describe('accept', () => {
    it('reports the current username and password', () => {
      let req = request({
        includeUsername: true
      });
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_credentialDialog, {
        request: req
      }));
      type('.github-Credential-username', 'someone');
      type('.github-Credential-password', 'letmein');
      index.fireEvent.click(acceptButton());
      spec_helpers.assert.deepEqual(req.accept.mostRecentCall.args, [{
        username: 'someone',
        password: 'letmein'
      }]);
    });
    it('omits the username if includeUsername is false', () => {
      let req = request({
        includeUsername: false
      });
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_credentialDialog, {
        request: req
      }));
      spec_helpers.assert.isNull(find('.github-Credential-username'));
      type('.github-Credential-password', 'twowordsuppercase');
      index.fireEvent.click(acceptButton());
      spec_helpers.assert.deepEqual(req.accept.mostRecentCall.args, [{
        password: 'twowordsuppercase'
      }]);
    });
    it('accepts what was typed when confirming from the keyboard', () => {
      let req = request({
        includeUsername: true
      });
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_credentialDialog, {
        request: req
      }));
      type('.github-Credential-username', 'someone');
      type('.github-Credential-password', 'letmein');
      atom.commands.dispatch(find('.github-Credential-password'), 'core:confirm');
      spec_helpers.assert.deepEqual(req.accept.mostRecentCall?.args, [{
        username: 'someone',
        password: 'letmein'
      }]);
    });
    it('includes a "remember me" checkbox', () => {
      let req = request({
        includeUsername: true,
        includeRemember: true
      });
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_credentialDialog, {
        request: req
      }));
      let rememberBox = find('.github-Credential-remember');
      spec_helpers.assert.isNotNull(rememberBox);
      index.fireEvent.click(rememberBox);
      type('.github-Credential-username', 'someone');
      type('.github-Credential-password', 'letmein');
      index.fireEvent.click(acceptButton());
      spec_helpers.assert.deepEqual(req.accept.mostRecentCall.args, [{
        username: 'someone',
        password: 'letmein',
        remember: true
      }]);
    });
    it('omits the "remember me" checkbox', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_credentialDialog, {
        get request() {
          return request({
            includeRemember: false
          });
        }
      }));
      spec_helpers.assert.isNull(find('.github-Credential-remember'));
    });
  });
  it('calls the cancel callback', () => {
    let req = request();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_credentialDialog, {
      request: req
    }));
    index.fireEvent.click(document.querySelector('.github-Dialog-cancelButton'));
    spec_helpers.assert.isTrue(req.cancel.wasCalled);
  });
  describe('show password', () => {
    it('sets the passwords input type to "text" on the first click', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_credentialDialog, {
        get request() {
          return request();
        }
      }));
      index.fireEvent.click(find('.github-Credential-visibility'));
      spec_helpers.assert.strictEqual(find('.github-Credential-password').type, 'text');
    });
    it('sets the passwords input type back to "password" on the second click', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_credentialDialog, {
        get request() {
          return request();
        }
      }));
      index.fireEvent.click(find('.github-Credential-visibility'));
      index.fireEvent.click(find('.github-Credential-visibility'));
      spec_helpers.assert.strictEqual(find('.github-Credential-password').type, 'password');
    });
  });
  describe('sign in button enablement', () => {
    it('is always enabled when includeUsername is false', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_credentialDialog, {
        get request() {
          return request({
            includeUsername: false
          });
        }
      }));
      spec_helpers.assert.isFalse(acceptButton().disabled);
    });
    it('is disabled if includeUsername is true and the username is empty', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_credentialDialog, {
        get request() {
          return request({
            includeUsername: true
          });
        }
      }));
      spec_helpers.assert.isTrue(acceptButton().disabled);
    });
    it('is enabled if includeUsername is true and the username is populated', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_credentialDialog, {
        get request() {
          return request({
            includeUsername: true
          });
        }
      }));
      type('.github-Credential-username', 'nonempty');
      spec_helpers.assert.isFalse(acceptButton().disabled);
    });
  });
});
