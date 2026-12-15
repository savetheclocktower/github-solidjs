'use strict';

var lib_models_endpoint = require('../../lib/models/endpoint.js');
var spec_helpers = require('../helpers.js');
require('../../lib/solid-setup.js');
require('../../web.js');
require('../../solid.js');
require('@electron/remote');
require('atom');
require('../../dedent.js');
require('electron');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../event-kit.js');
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

describe('Endpoint', () => {
  describe('on dotcom', () => {
    let dotcom;
    beforeEach(() => {
      dotcom = lib_models_endpoint.getEndpoint('github.com');
    });
    it('identifies the GraphQL resource URI', () => {
      spec_helpers.assert.strictEqual(dotcom.getGraphQLRoot(), 'https://api.github.com/graphql');
    });
    it('identifies the REST base resource URI', () => {
      spec_helpers.assert.strictEqual(dotcom.getRestRoot(), 'https://api.github.com');
      spec_helpers.assert.strictEqual(dotcom.getRestURI(), 'https://api.github.com');
    });
    it('joins additional path segments to a REST URI', () => {
      spec_helpers.assert.strictEqual(dotcom.getRestURI('sub', 're?source'), 'https://api.github.com/sub/re%3Fsource');
    });
    it('accesses the hostname', () => {
      spec_helpers.assert.strictEqual(dotcom.getHost(), 'github.com');
    });
    it('accesses a login model account', () => {
      spec_helpers.assert.strictEqual(dotcom.getLoginAccount(), 'https://api.github.com');
    });
  });
  describe('an enterprise instance', () => {
    let enterprise;
    beforeEach(() => {
      enterprise = lib_models_endpoint.getEndpoint('github.horse');
    });
    it('identifies the GraphQL resource URI', () => {
      spec_helpers.assert.strictEqual(enterprise.getGraphQLRoot(), 'https://github.horse/api/v3/graphql');
    });
    it('identifies the REST base resource URI', () => {
      spec_helpers.assert.strictEqual(enterprise.getRestRoot(), 'https://github.horse/api/v3');
      spec_helpers.assert.strictEqual(enterprise.getRestURI(), 'https://github.horse/api/v3');
    });
    it('joins additional path segments to the REST URI', () => {
      spec_helpers.assert.strictEqual(enterprise.getRestURI('sub', 're?source'), 'https://github.horse/api/v3/sub/re%3Fsource');
    });
    it('accesses the hostname', () => {
      spec_helpers.assert.strictEqual(enterprise.getHost(), 'github.horse');
    });
    it('accesses a login model key', () => {
      spec_helpers.assert.strictEqual(enterprise.getLoginAccount(), 'https://github.horse');
    });
  });
});
