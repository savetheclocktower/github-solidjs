'use strict';

var index = require('../../index5.js');
var lib_items_issueishDetailItem = require('../../lib/items/issueish-detail-item.js');
var lib_views_openIssueishDialog = require('../../lib/views/open-issueish-dialog.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('atom');
require('../../lib/hooks/use-model-value.js');
require('../../lib/tab-group.js');
require('../../lib/views/dialog-view.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/panel.js');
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
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/models/author.js');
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

// Port changes: the request is a plain stub, and state is read from the
// rendered dialog (in the workspace's modal panel, so query `document`).
// `openIssueishItem` takes `(url, workdir, workspace)`.
describe('OpenIssueishDialog', () => {
  function request() {
    return {
      getParams: () => ({}),
      accept: jasmine.createSpy('accept'),
      cancel: jasmine.createSpy('cancel')
    };
  }
  let urlEditor = () => document.querySelector('.github-Dialog .github-OpenIssueish-url').getModel?.() ?? document.querySelector('.github-Dialog atom-text-editor').getModel();
  let acceptButton = () => document.querySelector('.github-Dialog-acceptButton');
  describe('open button enablement', () => {
    it('disables the open button with no issue url', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_openIssueishDialog.default, {
        get request() {
          return request();
        }
      }));
      urlEditor().setText('');
      spec_helpers.assert.isTrue(acceptButton().disabled);
    });
    it('enables the open button when issue url box is populated', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_openIssueishDialog.default, {
        get request() {
          return request();
        }
      }));
      urlEditor().setText('https://github.com/atom/github/pull/1807');
      spec_helpers.assert.isFalse(acceptButton().disabled);
    });
  });
  it('calls the acceptance callback with the entered URL', () => {
    let req = request();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_openIssueishDialog.default, {
      request: req
    }));
    urlEditor().setText('https://github.com/atom/github/pull/1807');
    index.fireEvent.click(acceptButton());
    spec_helpers.assert.deepEqual(req.accept.mostRecentCall.args, ['https://github.com/atom/github/pull/1807']);
  });
  it('calls the cancellation callback', () => {
    let req = request();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_openIssueishDialog.default, {
      request: req
    }));
    index.fireEvent.click(document.querySelector('.github-Dialog-cancelButton'));
    spec_helpers.assert.isTrue(req.cancel.wasCalled);
  });
  describe('openIssueishItem', () => {
    it('opens an item for a valid issue URL', async () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve('item'));
      spec_helpers.assert.strictEqual(await lib_views_openIssueishDialog.openIssueishItem('https://github.com/atom/github/issues/2203', __dirname, atom.workspace), 'item');
      spec_helpers.assert.strictEqual(open.mostRecentCall.args[0], lib_items_issueishDetailItem.default.buildURI({
        host: 'github.com',
        owner: 'atom',
        repo: 'github',
        number: 2203,
        workdir: __dirname
      }));
    });
    it('opens an item for a valid PR URL', async () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve('item'));
      spec_helpers.assert.strictEqual(await lib_views_openIssueishDialog.openIssueishItem('https://github.com/smashwilson/az-coordinator/pull/10', __dirname, atom.workspace), 'item');
      spec_helpers.assert.strictEqual(open.mostRecentCall.args[0], lib_items_issueishDetailItem.default.buildURI({
        host: 'github.com',
        owner: 'smashwilson',
        repo: 'az-coordinator',
        number: 10,
        workdir: __dirname
      }));
    });
    it('rejects with an error for an invalid URL', async () => {
      jasmine.useRealClock();
      await spec_helpers.assert.isRejected(lib_views_openIssueishDialog.openIssueishItem('https://azurefire.net/not-an-issue', __dirname, atom.workspace), 'Not a valid issue or pull request URL');
    });
  });
});
