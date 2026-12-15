'use strict';

var lib_models_patch_file = require('../../../lib/models/patch/file.js');
var spec_helpers = require('../../helpers.js');
require('../../../lib/solid-setup.js');
require('../../../web.js');
require('../../../solid.js');
require('@electron/remote');
require('atom');
require('../../../dedent.js');
require('electron');
require('../../../index.js');
require('../../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../../event-kit.js');
require('../../../helpers.js');
require('os');
require('events');
require('../../../lib/items/changed-file-item.js');
require('../../../lib/atom/uri-pattern.js');
require('url');
require('../../../lib/package-config.js');
require('../../../package-json.js');
require('../../../lib/items/file-patch-pane-item.js');
require('../../../lib/atom/base-pane-item.js');
require('../../../lib/models/author.js');
require('../../../lib/get-repo-pipeline-manager.js');
require('../../../lib/action-pipeline.js');
require('../../../composite-git-strategy.js');
require('../../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../../lib/git-prompt-server.js');
require('net');
require('../../../lib/git-temp-dir.js');
require('../../../lib/git-worker.js');
require('../../../lib/models/command-config.js');
require('crypto');
require('../../../lib/models/branch-set.js');
require('../../../lib/models/branch.js');
require('../../../lib/models/commit.js');
require('../../../lib/models/patch/builder.js');
require('../../../console.js');
require('../../../lib/models/patch/file-patch.js');
require('../../../lib/models/patch/patch.js');
require('../../../lib/models/patch/hunk.js');
require('../../../lib/models/patch/region.js');
require('../../../lib/models/patch/multi-file-patch.js');
require('../../../lib/models/patch/patch-buffer.js');
require('../../../lib/models/operation-states.js');
require('../../../lib/models/remote-set.js');
require('../../../lib/models/remote.js');
require('../../../lib/models/endpoint.js');
require('../../../lib/models/repository-states/cache/keys.js');
require('../../../lib/views/git-timings-view.js');
require('../../../lib/atom/octicon.js');
require('../../../index2.js');
require('../../../lib/models/file-system-change-observer.js');
require('../../../lib/models/event-logger.js');
require('../../../lib/models/repository.js');
require('../../../index4.js');
require('../../../lib/models/repository-states/absent.js');
require('../../../lib/models/repository-states/absent-guess.js');
require('../../../lib/models/repository-states/loading.js');
require('../../../lib/models/repository-states/loading-guess.js');
require('../../../lib/models/repository-states/cloning.js');
require('../../../lib/models/repository-states/destroyed.js');
require('../../../lib/models/repository-states/empty.js');
require('../../../lib/models/repository-states/initializing.js');
require('../../../lib/models/repository-states/present.js');
require('../../../discard-history.js');
require('../../../lib/models/discard-history-stores.js');
require('../../../lib/models/workspace-change-observer.js');
require('../../../lib/models/repository-states/too-large.js');
require('../../../lib/models/repository-states/untrusted-config.js');
require('../../../lib/models/repository-states/untrusted.js');
require('../../../lib/models/repository-states/untrusted-owner.js');
require('../../utils.js');

describe('File', () => {
  it("detects when it's a symlink", () => {
    spec_helpers.assert.isTrue(new lib_models_patch_file.default({
      path: 'path',
      mode: '120000',
      symlink: null
    }).isSymlink());
    spec_helpers.assert.isFalse(new lib_models_patch_file.default({
      path: 'path',
      mode: '100644',
      symlink: null
    }).isSymlink());
    spec_helpers.assert.isFalse(lib_models_patch_file.NULL_FILE.isSymlink());
  });
  it("detects when it's a regular file", () => {
    spec_helpers.assert.isTrue(new lib_models_patch_file.default({
      path: 'path',
      mode: '100644',
      symlink: null
    }).isRegularFile());
    spec_helpers.assert.isTrue(new lib_models_patch_file.default({
      path: 'path',
      mode: '100755',
      symlink: null
    }).isRegularFile());
    spec_helpers.assert.isFalse(new lib_models_patch_file.default({
      path: 'path',
      mode: '120000',
      symlink: null
    }).isRegularFile());
    spec_helpers.assert.isFalse(lib_models_patch_file.NULL_FILE.isRegularFile());
  });
  it("detects when it's executable", () => {
    spec_helpers.assert.isTrue(new lib_models_patch_file.default({
      path: 'path',
      mode: '100755',
      symlink: null
    }).isExecutable());
    spec_helpers.assert.isFalse(new lib_models_patch_file.default({
      path: 'path',
      mode: '100644',
      symlink: null
    }).isExecutable());
    spec_helpers.assert.isFalse(new lib_models_patch_file.default({
      path: 'path',
      mode: '120000',
      symlink: null
    }).isExecutable());
    spec_helpers.assert.isFalse(lib_models_patch_file.NULL_FILE.isExecutable());
  });
  it('clones itself with possible overrides', () => {
    let original = new lib_models_patch_file.default({
      path: 'original',
      mode: '100644',
      symlink: null
    });
    let dup0 = original.clone();
    spec_helpers.assert.notStrictEqual(original, dup0);
    spec_helpers.assert.strictEqual(dup0.getPath(), 'original');
    spec_helpers.assert.strictEqual(dup0.getMode(), '100644');
    spec_helpers.assert.isNull(dup0.getSymlink());
    let dup1 = original.clone({
      path: 'replaced'
    });
    spec_helpers.assert.notStrictEqual(original, dup1);
    spec_helpers.assert.strictEqual(dup1.getPath(), 'replaced');
    spec_helpers.assert.strictEqual(dup1.getMode(), '100644');
    spec_helpers.assert.isNull(dup1.getSymlink());
    let dup2 = original.clone({
      mode: '100755'
    });
    spec_helpers.assert.notStrictEqual(original, dup2);
    spec_helpers.assert.strictEqual(dup2.getPath(), 'original');
    spec_helpers.assert.strictEqual(dup2.getMode(), '100755');
    spec_helpers.assert.isNull(dup2.getSymlink());
    let dup3 = original.clone({
      mode: '120000',
      symlink: 'destination'
    });
    spec_helpers.assert.notStrictEqual(original, dup3);
    spec_helpers.assert.strictEqual(dup3.getPath(), 'original');
    spec_helpers.assert.strictEqual(dup3.getMode(), '120000');
    spec_helpers.assert.strictEqual(dup3.getSymlink(), 'destination');
  });
  it('clones the null file as itself', () => {
    let dup = lib_models_patch_file.NULL_FILE.clone();
    spec_helpers.assert.strictEqual(dup, lib_models_patch_file.NULL_FILE);
    spec_helpers.assert.isFalse(dup.isPresent());
  });
  it('clones the null file with new properties', () => {
    let dup0 = lib_models_patch_file.NULL_FILE.clone({
      path: 'replaced'
    });
    spec_helpers.assert.notStrictEqual(lib_models_patch_file.NULL_FILE, dup0);
    spec_helpers.assert.strictEqual(dup0.getPath(), 'replaced');
    spec_helpers.assert.isNull(dup0.getMode());
    spec_helpers.assert.isNull(dup0.getSymlink());
    spec_helpers.assert.isTrue(dup0.isPresent());
    let dup1 = lib_models_patch_file.NULL_FILE.clone({
      mode: '120000'
    });
    spec_helpers.assert.notStrictEqual(lib_models_patch_file.NULL_FILE, dup1);
    spec_helpers.assert.isNull(dup1.getPath());
    spec_helpers.assert.strictEqual(dup1.getMode(), '120000');
    spec_helpers.assert.isNull(dup1.getSymlink());
    spec_helpers.assert.isTrue(dup1.isPresent());
    let dup2 = lib_models_patch_file.NULL_FILE.clone({
      symlink: 'target'
    });
    spec_helpers.assert.notStrictEqual(lib_models_patch_file.NULL_FILE, dup2);
    spec_helpers.assert.isNull(dup2.getPath());
    spec_helpers.assert.isNull(dup2.getMode());
    spec_helpers.assert.strictEqual(dup2.getSymlink(), 'target');
    spec_helpers.assert.isTrue(dup2.isPresent());
  });
});
