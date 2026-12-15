'use strict';

var atom = require('atom');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_views_createDialogView = require('../../lib/views/create-dialog-view.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../graphql.web.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../web.js');
require('../../lib/atom-environment.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../helpers.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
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
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/tab-group.js');
require('../../lib/views/dialog-view.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/panel.js');
require('../../lib/views/tabbable.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/ui/select.js');
require('../../lib/views/directory-select.js');
require('@electron/remote');
require('../../lib/views/remote-configuration-view.js');
require('../../lib/views/repository-home-selection-view.js');
require('../../index3.js');
require('../../lib/graphql/index.js');
require('../../lib/queries/keys.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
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
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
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

// Port changes: the request is a plain stub, and the dialog is read from the
// DOM (it renders into the workspace's modal panel, so query `document`).
describe('CreateDialogView', () => {
  function request(identifier, params = {}) {
    return {
      identifier,
      getParams: () => params,
      accept: () => {},
      cancel: () => {}
    };
  }
  function build(overrides = {}) {
    let user = spec_githubFakes.buildUser([]);
    let props = {
      request: request('create'),
      isLoading: false,
      inProgress: false,
      user,
      selectedOwnerID: 'user0',
      repoName: new atom.TextBuffer(),
      selectedVisibility: 'PUBLIC',
      localPath: new atom.TextBuffer(),
      sourceRemoteNameBuffer: new atom.TextBuffer(),
      selectedProtocol: 'https',
      didChangeOwnerID: () => {},
      didChangeVisibility: () => {},
      didChangeProtocol: () => {},
      acceptEnabled: true,
      accept: () => {},
      ...overrides
    };
    let client = spec_githubFakes.fakeClient(new Map([[null, user]]));
    return spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientContext.Provider, {
      value: {
        client: () => client,
        token: () => 'token'
      },
      get children() {
        return solid.createComponent(lib_views_createDialogView, props);
      }
    }));
  }
  let find = selector => document.querySelector(`.github-Dialog ${selector}`);
  let localPathEditor = () => (find('atom-text-editor.github-DirectorySelect-destinationPath') ?? find('.github-DirectorySelect-destinationPath atom-text-editor')).getModel();
  it('renders in a loading state when no user data is available', () => {
    build({
      user: null,
      isLoading: true
    });
    // The owner and name controls are there, waiting for the user to load.
    let home = find('.github-RepositoryHome');
    spec_helpers.assert.isNotNull(home);
    spec_helpers.assert.isTrue(find('.github-RepositoryHome-owner .solid-select-input').disabled);
  });
  it('customizes dialog text in create mode', () => {
    build({
      request: request('create')
    });
    spec_helpers.assert.include(find('.github-Create-header').textContent, 'Create GitHub repository');
    spec_helpers.assert.isFalse(localPathEditor().isReadOnly());
    spec_helpers.assert.isFalse(find('.btn.icon-file-directory').disabled);
    spec_helpers.assert.strictEqual(document.querySelector('.github-Dialog-acceptButton').textContent.trim(), 'Create');
  });
  it('customizes dialog text and disables local directory controls in publish mode', () => {
    let localPath = new atom.TextBuffer({
      text: '/local/directory'
    });
    build({
      request: request('publish', {
        localDir: '/local/directory'
      }),
      localPath
    });
    spec_helpers.assert.include(find('.github-Create-header').textContent, 'Publish GitHub repository');
    spec_helpers.assert.isTrue(localPathEditor().isReadOnly());
    spec_helpers.assert.isTrue(find('.btn.icon-file-directory').disabled);
    spec_helpers.assert.strictEqual(localPathEditor().getText(), '/local/directory');
    spec_helpers.assert.strictEqual(document.querySelector('.github-Dialog-acceptButton').textContent.trim(), 'Publish');
  });
});
