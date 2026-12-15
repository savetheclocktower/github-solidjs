'use strict';

var lib_models_githubLoginModel = require('../../lib/models/github-login-model.js');
var lib_shared_keytarStrategy = require('../../lib/shared/keytar-strategy.js');
var spec_helpers = require('../helpers.js');
require('crypto');
require('../../event-kit.js');
require('../../console.js');
require('child_process');
require('fs');
require('../../lib/solid-setup.js');
require('../../web.js');
require('../../solid.js');
require('@electron/remote');
require('atom');
require('../../dedent.js');
require('electron');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../helpers.js');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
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

const STRATEGIES = [null, lib_shared_keytarStrategy.KeytarStrategy, lib_shared_keytarStrategy.SecurityBinaryStrategy, lib_shared_keytarStrategy.InMemoryStrategy];
describe('GithubLoginModel', () => {
  STRATEGIES.forEach(function (Strategy) {
    describe(Strategy && Strategy.name || 'default strategy', () => {
      it('manages passwords', async () => {
        if (!Strategy || (await Strategy.isValid())) {
          const loginModel = new lib_models_githubLoginModel(Strategy);
          let callback = jasmine.createSpy('spy');
          loginModel.onDidUpdate(callback);
          const TOKEN = 'TOKEN';
          await loginModel.setToken('test-account', TOKEN);
          // @ts-ignore
          spec_helpers.assert.equal(callback.callCount, 1);
          spec_helpers.assert.equal(await loginModel.getToken('test-account'), TOKEN);
          await loginModel.removeToken('test-account');
          spec_helpers.assert.equal(await loginModel.getToken('test-account'), lib_shared_keytarStrategy.UNAUTHENTICATED);
        } else {
          // eslint-disable-next-line no-console
          console.warn(`Skipping tests for ${Strategy.name} as they are not supported on this platform (or maybe your Atom is unsigned?)`);
        }
      });
    });
  });
  describe('required OAuth scopes', () => {
    let loginModel;
    beforeEach(async () => {
      loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
      await loginModel.setToken('https://api.github.com', '1234');
    });
    it('returns INSUFFICIENT if scopes are present', async () => {
      // @ts-ignore
      spyOn(loginModel, 'getScopes').andReturn(Promise.resolve(['repo', 'read:org']));
      spec_helpers.assert.strictEqual(await loginModel.getToken('https://api.github.com'), lib_shared_keytarStrategy.INSUFFICIENT);
    });
    it('returns the token if at least the required scopes are present', async () => {
      // @ts-ignore
      spyOn(loginModel, 'getScopes').andReturn(Promise.resolve(['repo', 'read:org', 'user:email', 'extra']));
      spec_helpers.assert.strictEqual(await loginModel.getToken('https://api.github.com'), '1234');
    });
    it('caches checked tokens', async () => {
      spyOn(loginModel, 'getScopes').andReturn(Promise.resolve(['repo', 'read:org', 'user:email', 'extra']));
      spec_helpers.assert.strictEqual(await loginModel.getToken('https://api.github.com'), '1234');
      spec_helpers.assert.strictEqual(loginModel.getScopes.callCount, 1);
      spec_helpers.assert.strictEqual(await loginModel.getToken('https://api.github.com'), '1234');
      spec_helpers.assert.strictEqual(loginModel.getScopes.callCount, 1);
    });
    it('caches tokens that failed to authenticate correctly', async () => {
      spyOn(loginModel, 'getScopes').andReturn(Promise.resolve(lib_shared_keytarStrategy.UNAUTHORIZED));
      spec_helpers.assert.strictEqual(await loginModel.getToken('https://api.github.com'), lib_shared_keytarStrategy.UNAUTHENTICATED);
      spec_helpers.assert.strictEqual(loginModel.getScopes.callCount, 1);
      spec_helpers.assert.strictEqual(await loginModel.getToken('https://api.github.com'), lib_shared_keytarStrategy.UNAUTHENTICATED);
      spec_helpers.assert.strictEqual(loginModel.getScopes.callCount, 1);
    });
    it('caches tokens that had insufficient scopes', async () => {
      spyOn(loginModel, 'getScopes').andReturn(Promise.resolve(['repo', 'read:org']));
      spec_helpers.assert.strictEqual(await loginModel.getToken('https://api.github.com'), lib_shared_keytarStrategy.INSUFFICIENT);
      spec_helpers.assert.strictEqual(loginModel.getScopes.callCount, 1);
      spec_helpers.assert.strictEqual(await loginModel.getToken('https://api.github.com'), lib_shared_keytarStrategy.INSUFFICIENT);
      spec_helpers.assert.strictEqual(loginModel.getScopes.callCount, 1);
    });
    it('detects and reports network errors', async () => {
      const e = new Error('You unplugged your ethernet cable');
      spyOn(loginModel, 'getScopes').andCallFake(() => {
        throw e;
      });
      spec_helpers.assert.strictEqual(await loginModel.getToken('https://api.github.com'), e);
    });
    it('does not cache network errors', async () => {
      const e = new Error('You unplugged your ethernet cable');
      spyOn(loginModel, 'getScopes').andCallFake(() => {
        throw e;
      });
      spec_helpers.assert.strictEqual(await loginModel.getToken('https://api.github.com'), e);
      spec_helpers.assert.strictEqual(loginModel.getScopes.callCount, 1);
      spec_helpers.assert.strictEqual(await loginModel.getToken('https://api.github.com'), e);
      spec_helpers.assert.strictEqual(loginModel.getScopes.callCount, 2);
    });
  });
});
