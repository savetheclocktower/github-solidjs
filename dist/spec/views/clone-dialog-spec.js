'use strict';

var index = require('../../index5.js');
var path = require('path');
var lib_views_cloneDialog = require('../../lib/views/clone-dialog.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('atom');
require('url');
require('../../lib/atom-environment.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/tab-group.js');
require('../../lib/views/dialog-view.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/panel.js');
require('../../helpers.js');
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
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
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

// Port changes: the request is a plain stub, the project home comes from the
// `core.projectHome` setting, and state is read from the rendered dialog.
describe('CloneDialog', () => {
  function request() {
    return {
      getParams: () => ({}),
      accept: jasmine.createSpy('accept'),
      cancel: jasmine.createSpy('cancel')
    };
  }
  let editor = cls => document.querySelector(`.github-Dialog ${cls}`)?.getModel?.() ?? document.querySelector(`.github-Dialog ${cls} atom-text-editor`).getModel();
  let source = () => editor('.github-Clone-sourceURL');
  let destination = () => editor('.github-Clone-destinationPath');
  let acceptButton = () => document.querySelector('.github-Dialog-acceptButton');
  beforeEach(() => {
    atom.config.set('core.projectHome', path.join('/home/me/src'));
  });
  describe('entering a remote URL', () => {
    it("updates the project path automatically if it hasn't been modified", () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_cloneDialog, {
        get request() {
          return request();
        }
      }));
      source().setText('git@github.com:atom/github.git');
      spec_helpers.assert.strictEqual(destination().getText(), path.join('/home/me/src/github'));
      source().setText('https://github.com/smashwilson/slack-emojinator.git');
      spec_helpers.assert.strictEqual(destination().getText(), path.join('/home/me/src/slack-emojinator'));
    });
    it("doesn't update the project path if the source URL has no pathname", () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_cloneDialog, {
        get request() {
          return request();
        }
      }));
      source().setText('https://github.com');
      spec_helpers.assert.strictEqual(destination().getText(), path.join('/home/me/src'));
    });
    it("doesn't update the project path if it has been modified", () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_cloneDialog, {
        get request() {
          return request();
        }
      }));
      destination().setText(path.join('/somewhere/else'));
      source().setText('git@github.com:atom/github.git');
      spec_helpers.assert.strictEqual(destination().getText(), path.join('/somewhere/else'));
    });
  });
  describe('clone button enablement', () => {
    it('disables the clone button with no remote URL', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_cloneDialog, {
        get request() {
          return request();
        }
      }));
      destination().setText(path.join('/some/where'));
      source().setText('');
      spec_helpers.assert.isTrue(acceptButton().disabled);
    });
    it('disables the clone button with no project path', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_cloneDialog, {
        get request() {
          return request();
        }
      }));
      source().setText('git@github.com:atom/github.git');
      destination().setText('');
      spec_helpers.assert.isTrue(acceptButton().disabled);
    });
    it('enables the clone button when both text boxes are populated', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_cloneDialog, {
        get request() {
          return request();
        }
      }));
      destination().setText(path.join('/some/where'));
      source().setText('git@github.com:atom/github.git');
      spec_helpers.assert.isFalse(acceptButton().disabled);
    });
  });
  it('calls the acceptance callback', () => {
    let req = request();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_cloneDialog, {
      request: req
    }));
    destination().setText(path.join('/some/where'));
    source().setText('git@github.com:atom/github.git');
    index.fireEvent.click(acceptButton());
    spec_helpers.assert.deepEqual(req.accept.mostRecentCall.args, ['git@github.com:atom/github.git', path.join('/some/where')]);
  });
  it('does nothing from the acceptance callback if either text field is empty', () => {
    let req = request();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_cloneDialog, {
      request: req
    }));
    // The button is disabled, so accept the way the keyboard would.
    atom.commands.dispatch(document.querySelector('.github-Dialog'), 'core:confirm');
    spec_helpers.assert.isFalse(req.accept.wasCalled);
  });
  it('calls the cancellation callback', () => {
    let req = request();
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_cloneDialog, {
      request: req
    }));
    index.fireEvent.click(document.querySelector('.github-Dialog-cancelButton'));
    spec_helpers.assert.isTrue(req.cancel.wasCalled);
  });
  describe('in progress', () => {
    it('disables the text editors and buttons', () => {
      spec_render.renderWithPulsar(() => solid.createComponent(lib_views_cloneDialog, {
        get request() {
          return request();
        },
        inProgress: true
      }));
      spec_helpers.assert.isTrue(source().isReadOnly());
      spec_helpers.assert.isTrue(destination().isReadOnly());
    });
  });
});
