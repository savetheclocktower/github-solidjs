'use strict';

var lib_containers_createDialogContainer = require('../../lib/containers/create-dialog-container.js');
var lib_controllers_dialogsController = require('../../lib/controllers/dialogs-controller.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_githubLoginModel = require('../../lib/models/github-login-model.js');
var lib_shared_keytarStrategy = require('../../lib/shared/keytar-strategy.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../index3.js');
require('../../lib/controllers/create-dialog-controller.js');
require('atom');
require('../../event-kit.js');
require('path');
require('../../lib/atom-environment.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/views/create-dialog-view.js');
require('../../web.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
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
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
require('../../lib/views/tabbable.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/ui/select.js');
require('../../lib/views/directory-select.js');
require('@electron/remote');
require('../../lib/views/remote-configuration-view.js');
require('../../lib/views/repository-home-selection-view.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../use-github-client.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/queries/keys.js');
require('../../composite-git-strategy.js');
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
require('../../lib/views/clone-dialog.js');
require('../../lib/views/create-dialog.js');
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
require('../../index5.js');

const DOTCOM = lib_models_endpoint.getEndpoint('github.com');
describe('CreateDialogContainer', () => {
  let loginModel;
  /** Pending answers to the viewer query; resolve one to answer it. */
  let answer;
  let fetch;
  beforeEach(() => {
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
    answer = null;
    // GitHub's GraphQL API, which answers when the spec says so.
    fetch = spyOn(window, 'fetch').andCallFake(() => new Promise(resolve => {
      answer = body => resolve(new Response(JSON.stringify(body), {
        status: 200,
        headers: {
          'Content-Type': 'application/json'
        }
      }));
    }));
  });
  let viewer = {
    id: 'user0',
    login: 'me',
    avatarUrl: 'https://avatars.example/me',
    organizations: {
      pageInfo: {
        hasNextPage: false,
        endCursor: null
      },
      edges: []
    }
  };
  function render() {
    spec_render.renderWithPulsar(() => solid.createComponent(lib_containers_createDialogContainer, {
      loginModel: loginModel,
      get request() {
        return lib_controllers_dialogsController.DialogRequests.create();
      },
      inProgress: false
    }));
  }
  let dialog = () => document.querySelector('.github-Dialog');
  let ownerInput = () => document.querySelector('.github-Dialog .github-RepositoryHome-owner .solid-select-input');
  let errors = () => Array.from(document.querySelectorAll('.github-Dialog .error-messages li, .github-Dialog li'), li => li.textContent.trim());
  let logIn = () => loginModel.setToken(DOTCOM.getLoginAccount(), 'good-token');
  it('queries GitHub with the login model’s token', async () => {
    await logIn();
    render();
    await spec_helpers.waitForCondition(() => fetch.wasCalled, 'the viewer query');
    let headers = new Headers(fetch.mostRecentCall.args[1].headers);
    spec_helpers.assert.strictEqual(headers.get('Authorization'), 'Bearer good-token');
  });
  // Port change: the original rendered nothing until it had a token; this
  // shows the dialog, loading, from the start.
  it('shows the dialog in a loading state until the query completes', async () => {
    await logIn();
    render();
    await spec_helpers.waitForCondition(() => !!dialog(), 'the dialog');
    await spec_helpers.waitForCondition(() => fetch.wasCalled, 'the viewer query');
    // The owner row is there, disabled, until the viewer has loaded.
    spec_helpers.assert.isTrue(document.querySelector('.github-Dialog .github-RepositoryHome-owner .solid-select-input').disabled);
  });
  it('shows an error from the query', async () => {
    await logIn();
    render();
    await spec_helpers.waitForCondition(() => answer !== null, 'the viewer query');
    answer({
      errors: [{
        message: 'AAHHHHHHH'
      }]
    });
    await spec_helpers.waitForCondition(() => errors().some(e => e.includes('AAHHHHHHH')), 'the error');
  });
  it('passes the query’s results on, offering the viewer as an owner', async () => {
    await logIn();
    render();
    await spec_helpers.waitForCondition(() => answer !== null, 'the viewer query');
    answer({
      data: {
        viewer
      }
    });
    await spec_helpers.waitForCondition(() => ownerInput() !== null && !ownerInput().disabled, 'the owner picker');
    let shown = document.querySelector('.github-Dialog .github-RepositoryHome-ownerName');
    spec_helpers.assert.strictEqual(shown?.textContent, 'me');
  });
  it('asks the user to log in when there is no token', async () => {
    render();
    await spec_helpers.waitForCondition(() => errors().some(e => e.includes('You need to log in to GitHub first.')), 'the log-in error');
    spec_helpers.assert.isFalse(fetch.wasCalled);
  });
});
