'use strict';

var lib_models_repositoryStates_state = require('../composite-git-strategy.js');
var lib_objectFormat = require('../lib/object-format.js');
var spec_helpers = require('./helpers.js');
require('os');
require('../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../event-kit.js');
require('../index.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('what-the-diff');
require('../lib/git-prompt-server.js');
require('net');
require('../helpers.js');
require('atom');
require('events');
require('../lib/items/changed-file-item.js');
require('../lib/atom/uri-pattern.js');
require('url');
require('../lib/package-config.js');
require('../package-json.js');
require('../lib/items/file-patch-pane-item.js');
require('../lib/atom/base-pane-item.js');
require('../lib/models/author.js');
require('../lib/git-temp-dir.js');
require('../lib/git-worker.js');
require('../lib/models/command-config.js');
require('crypto');
require('../lib/models/patch/file.js');
require('../lib/models/branch-set.js');
require('../lib/models/branch.js');
require('../lib/models/commit.js');
require('../lib/models/patch/builder.js');
require('../console.js');
require('../lib/models/patch/file-patch.js');
require('../lib/models/patch/patch.js');
require('../lib/models/patch/hunk.js');
require('../lib/models/patch/region.js');
require('../lib/models/patch/multi-file-patch.js');
require('../lib/models/patch/patch-buffer.js');
require('../lib/models/operation-states.js');
require('../lib/models/remote-set.js');
require('../lib/models/remote.js');
require('../lib/models/endpoint.js');
require('../lib/models/repository-states/cache/keys.js');
require('../lib/views/git-timings-view.js');
require('../web.js');
require('../solid.js');
require('../lib/atom/octicon.js');
require('../index2.js');
require('../lib/solid-setup.js');
require('../dedent.js');
require('electron');
require('../lib/get-repo-pipeline-manager.js');
require('../lib/action-pipeline.js');
require('../lib/models/file-system-change-observer.js');
require('../lib/models/event-logger.js');
require('../lib/models/repository.js');
require('../index4.js');
require('../lib/models/repository-states/absent.js');
require('../lib/models/repository-states/absent-guess.js');
require('../lib/models/repository-states/loading.js');
require('../lib/models/repository-states/loading-guess.js');
require('../lib/models/repository-states/cloning.js');
require('../lib/models/repository-states/destroyed.js');
require('../lib/models/repository-states/empty.js');
require('../lib/models/repository-states/initializing.js');
require('../lib/models/repository-states/present.js');
require('../discard-history.js');
require('../lib/models/discard-history-stores.js');
require('../lib/models/workspace-change-observer.js');
require('../lib/models/repository-states/too-large.js');
require('../lib/models/repository-states/untrusted-config.js');
require('../lib/models/repository-states/untrusted.js');
require('../lib/models/repository-states/untrusted-owner.js');
require('./utils.js');

describe('getDefaultObjectFormat', () => {
  let savedEnv;
  // Stands in for git, so the machine's own config doesn't matter.
  function stubConfig(getConfig) {
    return spyOn(lib_models_repositoryStates_state.CompositeGitStrategy, 'create').andReturn({
      getConfig
    });
  }
  beforeEach(() => {
    savedEnv = process.env.GIT_DEFAULT_HASH;
    delete process.env.GIT_DEFAULT_HASH;
  });
  afterEach(() => {
    if (savedEnv === undefined) delete process.env.GIT_DEFAULT_HASH;else process.env.GIT_DEFAULT_HASH = savedEnv;
  });
  it('prefers GIT_DEFAULT_HASH over the config setting, as git does', async () => {
    process.env.GIT_DEFAULT_HASH = 'sha256';
    let create = stubConfig(async () => 'sha1');
    spec_helpers.assert.strictEqual(await lib_objectFormat.getDefaultObjectFormat(), 'sha256');
    spec_helpers.assert.isFalse(create.wasCalled);
  });
  it('uses init.defaultObjectFormat when GIT_DEFAULT_HASH is unset or unrecognized', async () => {
    process.env.GIT_DEFAULT_HASH = 'md5';
    stubConfig(async () => 'sha256');
    spec_helpers.assert.strictEqual(await lib_objectFormat.getDefaultObjectFormat(), 'sha256');
  });
  it('falls back to SHA-1 when nothing is configured', async () => {
    stubConfig(async () => null);
    spec_helpers.assert.strictEqual(await lib_objectFormat.getDefaultObjectFormat(), 'sha1');
  });
  it('falls back to SHA-1 when the config cannot be read', async () => {
    stubConfig(async () => {
      throw new Error('no git');
    });
    spec_helpers.assert.strictEqual(await lib_objectFormat.getDefaultObjectFormat(), 'sha1');
  });
});
