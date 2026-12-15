'use strict';

var atom = require('atom');
var lib_containers_githubTabHeaderContainer = require('../../lib/containers/github-tab-header-container.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_shared_keytarStrategy = require('../../lib/shared/keytar-strategy.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../index3.js');
require('../../lib/models/author.js');
require('../../lib/controllers/github-tab-header-controller.js');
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
require('../../console.js');
require('../../lib/views/github-tab-header-view.js');
require('../../web.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../use-github-client.js');
require('../../lib/views/query-error-view.js');
require('../../lib/atom-environment.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/queries/keys.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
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

// Port changes: GitHub is a fake `fetch` (urql uses it) instead of a Relay
// QueryRenderer's render prop, and the user is read from the rendered header:
// its avatar and title.
describe('GithubTabHeaderContainer', () => {
  /** Answers the viewer query when the spec says so. */
  let answer;
  beforeEach(() => {
    answer = null;
    spyOn(window, 'fetch').andCallFake(() => new Promise(resolve => {
      answer = body => resolve(new Response(JSON.stringify(body), {
        status: 200,
        headers: {
          'Content-Type': 'application/json'
        }
      }));
    }));
  });
  function build(token = '1234') {
    return spec_render.renderWithPulsar(() => solid.createComponent(lib_containers_githubTabHeaderContainer.default, {
      get endpoint() {
        return lib_models_endpoint.getEndpoint('github.com');
      },
      token: token,
      currentWorkDir: undefined,
      contextLocked: false,
      changeWorkingDirectory: async () => {},
      setContextLock: async () => {},
      getCurrentWorkDirs: () => new Set(),
      onDidChangeWorkDirs: () => new atom.Disposable()
    }));
  }
  let avatar = () => document.querySelector('.github-Project-avatar');
  /** Whether the header shows a (non-null) user. */
  let showsUser = () => !!avatar() && avatar().getAttribute('title') !== '@null';
  for (let [name, token] of [['the token is still loading', null], ['no token is found', lib_shared_keytarStrategy.UNAUTHENTICATED], ['the token has insufficient OAuth scopes', lib_shared_keytarStrategy.INSUFFICIENT], ['there was an error acquiring the token', new Error('oops')]]) {
    it(`renders a null user if ${name}`, () => {
      build(token);
      spec_helpers.assert.isNotNull(avatar());
      spec_helpers.assert.isFalse(showsUser());
    });
  }
  it('renders a null user while the GraphQL query is being performed', async () => {
    build();
    await spec_helpers.waitForCondition(() => !!answer, 'the query');
    // The header (with its workdir picker and lock) is there meanwhile.
    spec_helpers.assert.isNotNull(avatar());
    spec_helpers.assert.isNotNull(document.querySelector('.github-Project-lock'));
    spec_helpers.assert.isFalse(showsUser());
  });
  it('renders the controller once results have arrived', async () => {
    build();
    await spec_helpers.waitForCondition(() => !!answer, 'the query');
    answer({
      data: {
        viewer: {
          name: 'user',
          email: 'us3r@email.com',
          avatarUrl: 'https://imageurl.com/test.jpg',
          login: 'us3rh4nd13'
        }
      }
    });
    await spec_helpers.waitForCondition(() => showsUser(), 'the user shown');
    spec_helpers.assert.strictEqual(avatar().getAttribute('src'), 'https://imageurl.com/test.jpg');
    spec_helpers.assert.strictEqual(avatar().getAttribute('title'), '@us3rh4nd13');
  });
  it('keeps the token out of the page', () => {
    build('a-secret-token');
    spec_helpers.assert.notInclude(document.body.innerHTML, 'a-secret-token');
  });
});
