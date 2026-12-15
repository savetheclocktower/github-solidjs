'use strict';

var index = require('../../index5.js');
var solid = require('../../solid.js');
var lib_controllers_dialogsController = require('../../lib/controllers/dialogs-controller.js');
var lib_models_repositoryStates_state = require('../../composite-git-strategy.js');
var lib_models_githubLoginModel = require('../../lib/models/github-login-model.js');
var lib_shared_keytarStrategy = require('../../lib/shared/keytar-strategy.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../console.js');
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
require('../../lib/models/author.js');
require('../../lib/views/clone-dialog.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/tab-group.js');
require('../../lib/views/dialog-view.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/panel.js');
require('../../lib/views/tabbable.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/ui/select.js');
require('../../lib/views/create-dialog.js');
require('../../lib/containers/create-dialog-container.js');
require('../../index3.js');
require('../../lib/models/endpoint.js');
require('../../lib/controllers/create-dialog-controller.js');
require('../../lib/hooks/use-config.js');
require('../../lib/views/create-dialog-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/views/directory-select.js');
require('@electron/remote');
require('../../lib/views/remote-configuration-view.js');
require('../../lib/views/repository-home-selection-view.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../use-github-client.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/queries/keys.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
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
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/mutations/create-repository.js');
require('../../lib/views/credential-dialog.js');
require('../../lib/views/init-dialog.js');
require('../../lib/object-format.js');
require('../../lib/views/open-commit-dialog.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/views/open-issueish-dialog.js');
require('../../lib/items/issueish-detail-item.js');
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

// Port changes: the original found each dialog component and called its
// `request` prop. These look at the dialog the controller renders (in the
// workspace's modal panel, so query `document`) and use it: its fields, its
// accept and cancel buttons. The create and publish dialogs can't accept
// without a logged-in GitHub user; RootController's spec covers accepting
// them.
describe('DialogsController', () => {
  let loginModel;
  beforeEach(() => {
    jasmine.useRealClock();
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
  });
  function build(request) {
    let [current, setCurrent] = solid.createSignal(request);
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_dialogsController.default, {
      loginModel: loginModel,
      get request() {
        return current();
      }
    }));
    return {
      ...result,
      setRequest: setCurrent
    };
  }
  let dialog = () => document.querySelector('.github-Dialog');
  let editors = () => Array.from(document.querySelectorAll('.github-Dialog atom-text-editor')).map(e => e.getModel());
  let acceptButton = () => document.querySelector('.github-Dialog-acceptButton');
  let cancelButton = () => document.querySelector('.github-Dialog-cancelButton');
  let progress = () => document.querySelector('.github-Dialog .github-DialogProgress-message');
  let errorMessages = () => Array.from(document.querySelectorAll('.github-Dialog .error-messages li'), li => li.textContent.trim());
  it('renders nothing when a null dialog request is provided', () => {
    build(lib_controllers_dialogsController.DialogRequests.null);
    spec_helpers.assert.isNull(dialog());
  });
  it('renders a chosen dialog when the appropriate DialogRequest is provided', () => {
    build(lib_controllers_dialogsController.DialogRequests.init({
      dirPath: __dirname
    }));
    spec_helpers.assert.isNotNull(dialog());
    spec_helpers.assert.strictEqual(acceptButton().textContent.trim(), 'Init');
  });
  it('passes inProgress to the dialog when the accept callback is asynchronous', async () => {
    let completeWork = _value => {};
    let accept = jasmine.createSpy('accept').andReturn(new Promise(resolve => completeWork = resolve));
    let request = lib_controllers_dialogsController.DialogRequests.init({
      dirPath: '/not/home'
    });
    request.onProgressingAccept(accept);
    build(request);
    spec_helpers.assert.isNull(progress());
    spec_helpers.assert.isFalse(accept.wasCalled);
    index.fireEvent.click(acceptButton());
    await spec_helpers.waitForCondition(() => !!progress(), 'in progress');
    spec_helpers.assert.deepEqual(accept.mostRecentCall.args, ['/not/home', 'sha1']);
    completeWork('some-result');
    await spec_helpers.waitForCondition(() => !progress(), 'no longer in progress');
  });
  describe('error handling', () => {
    it('passes a raised error to the dialog when raised during a synchronous accept callback', async () => {
      let request = lib_controllers_dialogsController.DialogRequests.init({
        dirPath: __dirname
      });
      request.onAccept(() => {
        throw new Error('wtf');
      });
      build(request);
      index.fireEvent.click(acceptButton());
      await spec_helpers.waitForCondition(() => errorMessages().length > 0, 'an error shown');
      spec_helpers.assert.include(errorMessages().join(' '), 'wtf');
    });
    it('passes a raised error to the dialog when raised during an asynchronous accept callback', async () => {
      let breakWork = _e => {};
      let accept = jasmine.createSpy('accept').andReturn(new Promise((_resolve, reject) => breakWork = reject));
      let request = lib_controllers_dialogsController.DialogRequests.init({
        dirPath: '/not/home'
      });
      request.onProgressingAccept(accept);
      build(request);
      index.fireEvent.click(acceptButton());
      await spec_helpers.waitForCondition(() => !!progress(), 'in progress');
      breakWork(new Error('ouch'));
      await spec_helpers.waitForCondition(() => errorMessages().length > 0, 'an error shown');
      spec_helpers.assert.include(errorMessages().join(' '), 'ouch');
      spec_helpers.assert.isNull(progress());
    });
    it('shows a git error, too', async () => {
      let request = lib_controllers_dialogsController.DialogRequests.init({
        dirPath: __dirname
      });
      request.onProgressingAccept(async () => {
        throw new lib_models_repositoryStates_state.GitError('fatal: no', {
          stdErr: 'fatal: no',
          code: 128
        });
      });
      build(request);
      index.fireEvent.click(acceptButton());
      await spec_helpers.waitForCondition(() => errorMessages().length > 0, 'an error shown');
    });
  });
  describe('specific dialogs', () => {
    it('passes appropriate props to InitDialog', () => {
      let accept = jasmine.createSpy('accept');
      let cancel = jasmine.createSpy('cancel');
      let request = lib_controllers_dialogsController.DialogRequests.init({
        dirPath: '/some/path'
      });
      request.onAccept(accept);
      request.onCancel(cancel);
      build(request);
      spec_helpers.assert.strictEqual(editors()[0].getText(), '/some/path');
      index.fireEvent.click(acceptButton());
      spec_helpers.assert.deepEqual(accept.mostRecentCall.args, ['/some/path', 'sha1']);
      index.fireEvent.click(cancelButton());
      spec_helpers.assert.isTrue(cancel.wasCalled);
    });
    it('passes appropriate props to CloneDialog', () => {
      let accept = jasmine.createSpy('accept');
      let cancel = jasmine.createSpy('cancel');
      let request = lib_controllers_dialogsController.DialogRequests.clone({
        sourceURL: 'git@github.com:atom/github.git',
        destPath: '/some/path'
      });
      request.onAccept(accept);
      request.onCancel(cancel);
      build(request);
      let [source, destination] = editors();
      spec_helpers.assert.strictEqual(source.getText(), 'git@github.com:atom/github.git');
      spec_helpers.assert.strictEqual(destination.getText(), '/some/path');
      index.fireEvent.click(acceptButton());
      spec_helpers.assert.deepEqual(accept.mostRecentCall.args, ['git@github.com:atom/github.git', '/some/path']);
      index.fireEvent.click(cancelButton());
      spec_helpers.assert.isTrue(cancel.wasCalled);
    });
    it('starts CloneDialog in the project home when no destination is given', () => {
      atom.config.set('core.projectHome', '/home/me/src');
      build(lib_controllers_dialogsController.DialogRequests.clone({}));
      spec_helpers.assert.strictEqual(editors()[1].getText(), '/home/me/src');
    });
    it('passes appropriate props to CredentialDialog', () => {
      let accept = jasmine.createSpy('accept');
      let cancel = jasmine.createSpy('cancel');
      let request = lib_controllers_dialogsController.DialogRequests.credential({
        prompt: 'who the hell are you',
        includeUsername: true,
        includeRemember: true
      });
      request.onAccept(accept);
      request.onCancel(cancel);
      build(request);
      spec_helpers.assert.include(document.querySelector('.github-DialogPrompt').textContent, 'who the hell are you');
      spec_helpers.assert.isNotNull(document.querySelector('.github-Dialog .github-Credential-username'));
      spec_helpers.assert.isNotNull(document.querySelector('.github-Dialog .github-Credential-remember'));
      index.fireEvent.click(cancelButton());
      spec_helpers.assert.isTrue(cancel.wasCalled);
    });
    it('passes appropriate props to OpenIssueishDialog', () => {
      let accept = jasmine.createSpy('accept');
      let cancel = jasmine.createSpy('cancel');
      let request = lib_controllers_dialogsController.DialogRequests.issueish();
      request.onAccept(accept);
      request.onCancel(cancel);
      build(request);
      editors()[0].setText('https://github.com/atom/github/issue/123');
      index.fireEvent.click(acceptButton());
      spec_helpers.assert.deepEqual(accept.mostRecentCall.args, ['https://github.com/atom/github/issue/123']);
      index.fireEvent.click(cancelButton());
      spec_helpers.assert.isTrue(cancel.wasCalled);
    });
    it('passes appropriate props to OpenCommitDialog', () => {
      let accept = jasmine.createSpy('accept');
      let cancel = jasmine.createSpy('cancel');
      let request = lib_controllers_dialogsController.DialogRequests.commit();
      request.onAccept(accept);
      request.onCancel(cancel);
      build(request);
      editors()[0].setText('abcd1234');
      index.fireEvent.click(acceptButton());
      spec_helpers.assert.deepEqual(accept.mostRecentCall.args, ['abcd1234']);
      index.fireEvent.click(cancelButton());
      spec_helpers.assert.isTrue(cancel.wasCalled);
    });
    for (let [mode, request, heading] of [['creating', () => lib_controllers_dialogsController.DialogRequests.create(), 'Create GitHub repository'], ['publishing', () => lib_controllers_dialogsController.DialogRequests.publish({
      localDir: __dirname
    }), 'Publish GitHub repository']]) {
      it(`passes appropriate props to the CreateDialog when ${mode}`, async () => {
        let cancel = jasmine.createSpy('cancel');
        let req = request();
        req.onCancel(cancel);
        build(req);
        await spec_helpers.waitForCondition(() => !!document.querySelector('.github-Dialog .github-Create-header'), 'the dialog');
        spec_helpers.assert.include(document.querySelector('.github-Create-header').textContent, heading);
        index.fireEvent.click(cancelButton());
        spec_helpers.assert.isTrue(cancel.wasCalled);
      });
    }
  });
});
