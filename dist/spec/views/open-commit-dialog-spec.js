'use strict';

var index = require('../../index5.js');
var lib_models_repositoryStates_state = require('../../composite-git-strategy.js');
var lib_views_openCommitDialog = require('../../lib/views/open-commit-dialog.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('os');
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
require('path');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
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
require('../../lib/hooks/use-model-value.js');
require('../../lib/items/commit-detail-item.js');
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

describe('OpenCommitDialog', () => {
  let request;
  beforeEach(() => {
    request = {
      getParams: () => ({}),
      accept: jasmine.createSpy('accept'),
      cancel: jasmine.createSpy('cancel')
    };
  });
  // The dialog renders into the workspace's modal panel, so query the whole
  // document (`screen`) rather than `render`'s container.
  let acceptButton = () => index.screen.getByRole('button', {
    name: 'Open commit'
  });
  let refField = () => document.querySelector('.github-Dialog atom-text-editor');
  it('disables "Open commit" until a ref is entered', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_openCommitDialog.default, {
      request: request
    }));
    spec_helpers.assert.isTrue(acceptButton().disabled);
    refField().getModel().setText('abc1234');
    spec_helpers.assert.isFalse(acceptButton().disabled);
    refField().getModel().setText('');
    spec_helpers.assert.isTrue(acceptButton().disabled);
  });
  it('accepts with the entered ref', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_openCommitDialog.default, {
      request: request
    }));
    refField().getModel().setText('abc1234');
    index.fireEvent.click(acceptButton());
    expect(request.accept.callCount).toBe(1);
    expect(request.accept).toHaveBeenCalledWith('abc1234');
  });
  it('does not accept while the ref is empty', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_openCommitDialog.default, {
      request: request
    }));
    index.fireEvent.click(acceptButton());
    expect(request.accept).not.toHaveBeenCalled();
  });
  it('cancels', () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_openCommitDialog.default, {
      request: request
    }));
    index.fireEvent.click(index.screen.getByRole('button', {
      name: 'Cancel'
    }));
    expect(request.cancel.callCount).toBe(1);
    expect(request.accept).not.toHaveBeenCalled();
  });
  it('focuses the ref field when it opens', async () => {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_openCommitDialog.default, {
      request: request
    }));
    // Autofocus waits a frame for the field to attach (see `TabGroup`).
    await spec_helpers.waitForCondition(() => refField().contains(document.activeElement), 'the ref field to have focus', 2000);
  });
  it('shows the error from a failed attempt', () => {
    let error = new lib_models_repositoryStates_state.GitError('git cat-file failed', {});
    error.userMessage = 'There is no commit associated with that reference.';
    spec_render.renderWithPulsar(() => solid.createComponent(lib_views_openCommitDialog.default, {
      request: request,
      error: error
    }));
    spec_helpers.assert.isTrue(!!index.screen.getByText('There is no commit associated with that reference.'));
  });
});
