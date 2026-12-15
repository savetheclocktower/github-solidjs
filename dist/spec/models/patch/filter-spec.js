'use strict';

var lib_models_patch_filter = require('../../../lib/models/patch/filter.js');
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
require('../../../lib/models/patch/file.js');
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

describe('patch filter', () => {
  it('passes through small patches as-is', () => {
    let original = new PatchBuilder().addSmallPatch('path-a.txt').addSmallPatch('path-b.txt').toString();
    let {
      filtered,
      removed
    } = lib_models_patch_filter.filter(original);
    spec_helpers.assert.strictEqual(filtered, original);
    spec_helpers.assert.sameMembers(Array.from(removed), []);
  });
  it('removes files from the patch that exceed the size threshold', () => {
    let original = new PatchBuilder().addLargePatch('path-a.txt').addSmallPatch('path-b.txt').toString();
    let expected = new PatchBuilder().addSmallPatch('path-b.txt').toString();
    let {
      filtered,
      removed
    } = lib_models_patch_filter.filter(original);
    spec_helpers.assert.strictEqual(filtered, expected);
    spec_helpers.assert.sameMembers(Array.from(removed), ['path-a.txt']);
  });
});
class PatchBuilder {
  constructor() {
    this.text = '';
  }
  addSmallPatch(fileName) {
    this.text += `diff --git a/${fileName} b/${fileName}\n`;
    this.text += '+aaaa\n';
    this.text += '+bbbb\n';
    this.text += '+cccc\n';
    this.text += '+dddd\n';
    this.text += '+eeee\n';
    return this;
  }
  addLargePatch(fileName) {
    this.text += `diff --git a/${fileName} b/${fileName}\n`;
    let line = '+yyyy\n';
    let totalSize = 0;
    while (totalSize < lib_models_patch_filter.MAX_PATCH_CHARS) {
      this.text += line;
      totalSize += line.length;
    }
    return this;
  }
  toString() {
    return this.text;
  }
}
