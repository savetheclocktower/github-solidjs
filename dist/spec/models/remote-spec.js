'use strict';

var lib_models_remote = require('../../lib/models/remote.js');
var spec_helpers = require('../helpers.js');
require('../../lib/models/endpoint.js');
require('atom');
require('../../index-Bd1Ept0Z.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../event-kit-C8-2dERA.js');
require('../../helpers-DimZuspN.js');
require('os');
require('events');
require('../../solid-z-Hc6QoT.js');
require('../../lib/atom/pane-item.js');
require('../../web-A_fTijwr.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../../lib/views/loading-view.js');
require('../../lib/models/author.js');
require('../../index-Br9Te2i6.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/octicon.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/atom/keystroke.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/containers/commit-detail-container.js');
require('../../lib/views/observe-model.js');
require('../../lib/models/model-observer.js');
require('../../lib/controllers/commit-detail-controller.js');
require('../../lib/views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../git-shell-out-strategy-Chrx3bGS.js');
require('../../index-CIp3_uWr.js');
require('electron');
require('child_process');
require('dugite');
require('what-the-status');
require('../../lib/async-queue.js');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/worker-manager.js');
require('querystring');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../lib/models/discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../utils.js');

describe('Remote', function () {
  it('detects and extracts information from GitHub repository URLs', function () {
    const urls = [['git@github.com:atom/github.git', 'ssh'], ['git@github.com:/atom/github.git', 'ssh'], ['https://github.com/atom/github.git', 'https'], ['https://git:pass@github.com/atom/github.git', 'https'], ['ssh+https://github.com/atom/github.git', 'ssh+https'], ['git://github.com/atom/github', 'git'], ['ssh://git@github.com:atom/github.git', 'ssh'], ['ssh://git@github.com:/atom/github.git', 'ssh']];
    for (const [url, proto] of urls) {
      const remote = new lib_models_remote.default('origin', url);
      spec_helpers.assert.isTrue(remote.isPresent());
      spec_helpers.assert.strictEqual(remote.getName(), 'origin');
      spec_helpers.assert.strictEqual(remote.getNameOr('else'), 'origin');
      spec_helpers.assert.strictEqual(remote.getUrl(), url);
      spec_helpers.assert.isTrue(remote.isGithubRepo());
      spec_helpers.assert.strictEqual(remote.getDomain(), 'github.com');
      spec_helpers.assert.strictEqual(remote.getProtocol(), proto);
      spec_helpers.assert.strictEqual(remote.getOwner(), 'atom');
      spec_helpers.assert.strictEqual(remote.getRepo(), 'github');
      spec_helpers.assert.strictEqual(remote.getSlug(), 'atom/github');
    }
  });
  it('detects non-GitHub remotes', function () {
    const urls = ['git@gitlab.com:atom/github.git', 'atom/github'];
    for (const url of urls) {
      const remote = new lib_models_remote.default('origin', url);
      spec_helpers.assert.isTrue(remote.isPresent());
      spec_helpers.assert.strictEqual(remote.getName(), 'origin');
      spec_helpers.assert.strictEqual(remote.getNameOr('else'), 'origin');
      spec_helpers.assert.strictEqual(remote.getUrl(), url);
      spec_helpers.assert.isFalse(remote.isGithubRepo());
      spec_helpers.assert.isNull(remote.getDomain());
      spec_helpers.assert.isNull(remote.getOwner());
      spec_helpers.assert.isNull(remote.getRepo());
      spec_helpers.assert.isNull(remote.getSlug());
    }
  });
  it('may be created without a URL', function () {
    const remote = new lib_models_remote.default('origin');
    spec_helpers.assert.isTrue(remote.isPresent());
    spec_helpers.assert.strictEqual(remote.getName(), 'origin');
    spec_helpers.assert.strictEqual(remote.getNameOr('else'), 'origin');
    spec_helpers.assert.isUndefined(remote.getUrl());
    spec_helpers.assert.isFalse(remote.isGithubRepo());
    spec_helpers.assert.isNull(remote.getDomain());
    spec_helpers.assert.isNull(remote.getOwner());
    spec_helpers.assert.isNull(remote.getRepo());
    spec_helpers.assert.isNull(remote.getSlug());
  });
  it('has a corresponding null object', function () {
    spec_helpers.assert.isFalse(lib_models_remote.NULL_REMOTE.isPresent());
    spec_helpers.assert.strictEqual(lib_models_remote.NULL_REMOTE.getName(), '');
    spec_helpers.assert.strictEqual(lib_models_remote.NULL_REMOTE.getUrl(), '');
    spec_helpers.assert.isFalse(lib_models_remote.NULL_REMOTE.isGithubRepo());
    spec_helpers.assert.isNull(lib_models_remote.NULL_REMOTE.getDomain());
    spec_helpers.assert.isNull(lib_models_remote.NULL_REMOTE.getProtocol());
    spec_helpers.assert.isNull(lib_models_remote.NULL_REMOTE.getOwner());
    spec_helpers.assert.isNull(lib_models_remote.NULL_REMOTE.getRepo());
    spec_helpers.assert.isNull(lib_models_remote.NULL_REMOTE.getSlug());
    spec_helpers.assert.strictEqual(lib_models_remote.NULL_REMOTE.getNameOr('else'), 'else');
    spec_helpers.assert.isNull(lib_models_remote.NULL_REMOTE.getEndpoint());
    spec_helpers.assert.strictEqual(lib_models_remote.NULL_REMOTE.getEndpointOrDotcom().getGraphQLRoot(), 'https://api.github.com/graphql');
  });
  describe('getEndpoint', function () {
    it('accesses an Endpoint for the corresponding GitHub host', function () {
      const remote = new lib_models_remote.default('origin', 'git@github.com:atom/github.git');
      spec_helpers.assert.strictEqual(remote.getEndpoint()?.getGraphQLRoot(), 'https://api.github.com/graphql');
    });
    it('returns null for non-GitHub URLs', function () {
      const elsewhere = new lib_models_remote.default('mirror', 'https://me@bitbucket.org/team/repo.git');
      spec_helpers.assert.isNull(elsewhere.getEndpoint());
    });
  });
  describe('getEndpointOrDotcom', function () {
    it('accesses the same Endpoint for the corresponding GitHub host', function () {
      const remote = new lib_models_remote.default('origin', 'git@github.com:atom/github.git');
      spec_helpers.assert.strictEqual(remote.getEndpointOrDotcom().getGraphQLRoot(), 'https://api.github.com/graphql');
    });
    it('returns dotcom for non-GitHub URLs', function () {
      const elsewhere = new lib_models_remote.default('mirror', 'https://me@bitbucket.org/team/repo.git');
      spec_helpers.assert.strictEqual(elsewhere.getEndpointOrDotcom().getGraphQLRoot(), 'https://api.github.com/graphql');
    });
  });
});
