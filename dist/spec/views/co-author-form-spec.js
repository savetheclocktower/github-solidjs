'use strict';

var index = require('../../index5.js');
var lib_models_author = require('../../lib/models/author.js');
var lib_views_coAuthorForm = require('../../lib/views/co-author-form.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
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

// Port changes: fields are filled the way typing fills them (an `input` event
// per change), rather than React's synthetic `change`.
describe('CoAuthorForm', () => {
  let didSubmit;
  let didCancel;
  beforeEach(() => {
    didSubmit = jasmine.createSpy('didSubmit');
    didCancel = jasmine.createSpy('didCancel');
  });
  function build(overrides = {}) {
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_coAuthorForm, solid.mergeProps({
      onSubmit: didSubmit,
      onCancel: didCancel
    }, overrides)));
    let find = selector => result.container.querySelector(selector);
    let type = (selector, text) => {
      let input = find(selector);
      input.value = text;
      index.fireEvent.input(input);
    };
    return {
      ...result,
      find,
      type
    };
  }
  describe('initial component state', () => {
    it('name prop is in name input field if supplied', () => {
      let {
        find
      } = build({
        name: 'Original Name'
      });
      spec_helpers.assert.strictEqual(find('.github-CoAuthorForm-name').value, 'Original Name');
    });
  });
  describe('submit', () => {
    it('submits current co author name and email when form contains valid input', () => {
      let {
        find,
        type
      } = build();
      type('.github-CoAuthorForm-name', 'Coauthor Name');
      type('.github-CoAuthorForm-email', 'foo@bar.com');
      index.fireEvent.click(find('.btn-primary'));
      spec_helpers.assert.isTrue(didSubmit.wasCalled);
      spec_helpers.assert.deepEqual(didSubmit.mostRecentCall.args[0], new lib_models_author.default('foo@bar.com', 'Coauthor Name'));
    });
    it('submits with core:confirm right after typing', () => {
      let {
        find,
        type
      } = build();
      type('.github-CoAuthorForm-name', 'Coauthor Name');
      type('.github-CoAuthorForm-email', 'foo@bar.com');
      atom.commands.dispatch(find('.github-CoAuthorForm-email'), 'core:confirm');
      spec_helpers.assert.isTrue(didSubmit.wasCalled);
    });
    it('submit button is initially disabled', () => {
      let {
        find
      } = build();
      let submitButton = find('.btn-primary');
      spec_helpers.assert.isTrue(submitButton.disabled);
      index.fireEvent.click(submitButton);
      spec_helpers.assert.isFalse(didSubmit.wasCalled);
    });
    it('submit button is disabled when form contains invalid input', () => {
      let {
        find,
        type
      } = build();
      type('.github-CoAuthorForm-name', 'Coauthor Name');
      type('.github-CoAuthorForm-email', 'foobar.com');
      let submitButton = find('.btn-primary');
      spec_helpers.assert.isTrue(submitButton.disabled);
      // And confirming from the keyboard doesn't get around it.
      atom.commands.dispatch(find('.github-CoAuthorForm'), 'core:confirm');
      spec_helpers.assert.isFalse(didSubmit.wasCalled);
    });
  });
  describe('cancel', () => {
    it('calls cancel prop when cancel is clicked', () => {
      let {
        find
      } = build();
      index.fireEvent.click(find('.github-CancelButton'));
      spec_helpers.assert.isTrue(didCancel.wasCalled);
    });
    it('calls cancel prop when `core:cancel` is triggered', () => {
      let {
        find
      } = build();
      atom.commands.dispatch(find('.github-CoAuthorForm'), 'core:cancel');
      spec_helpers.assert.isTrue(didCancel.wasCalled);
    });
  });
});
