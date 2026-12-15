'use strict';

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

/**
 * Cases every diff pane item shares, since the behavior lives in
 * `BasePaneItem`. (The original package repeated them in each item's spec.)
 *
 * The original reported the embedded editor through a `RefHolder` that the
 * container filled in; here the view calls `item.didEmbedTextEditor`, so the
 * specs call it directly.
 */
function itBehavesLikeABasePaneItem(buildItem) {
  it('terminates pending state', () => {
    let item = buildItem();
    let callback = jasmine.createSpy('callback');
    let sub = item.onDidTerminatePendingState(callback);
    spec_helpers.assert.strictEqual(callback.callCount, 0);
    item.terminatePendingState();
    spec_helpers.assert.strictEqual(callback.callCount, 1);
    item.terminatePendingState();
    spec_helpers.assert.strictEqual(callback.callCount, 1);
    sub.dispose();
  });
  it('may be destroyed once', () => {
    let item = buildItem();
    let callback = jasmine.createSpy('callback');
    let sub = item.onDidDestroy(callback);
    spec_helpers.assert.strictEqual(callback.callCount, 0);
    item.destroy();
    spec_helpers.assert.strictEqual(callback.callCount, 1);
    item.destroy();
    spec_helpers.assert.strictEqual(callback.callCount, 1);
    sub.dispose();
  });
  describe('observeEmbeddedTextEditor() to interoperate with find-and-replace', () => {
    let alive = () => ({
      isAlive: () => true
    });
    let dead = () => ({
      isAlive: () => false
    });
    it('calls its callback immediately if an editor is present and alive', () => {
      let item = buildItem();
      let editor = alive();
      item.didEmbedTextEditor(editor);
      let callback = jasmine.createSpy('callback');
      let sub = item.observeEmbeddedTextEditor(callback);
      spec_helpers.assert.isTrue(callback.wasCalled);
      spec_helpers.assert.strictEqual(callback.mostRecentCall.args[0], editor);
      sub.dispose();
    });
    it('does not call its callback if an editor is present but destroyed', () => {
      let item = buildItem();
      item.didEmbedTextEditor(dead());
      let callback = jasmine.createSpy('callback');
      let sub = item.observeEmbeddedTextEditor(callback);
      spec_helpers.assert.isFalse(callback.wasCalled);
      sub.dispose();
    });
    it('calls its callback later if the editor changes', () => {
      let item = buildItem();
      let callback = jasmine.createSpy('callback');
      let sub = item.observeEmbeddedTextEditor(callback);
      let editor = alive();
      item.didEmbedTextEditor(editor);
      spec_helpers.assert.isTrue(callback.wasCalled);
      spec_helpers.assert.strictEqual(callback.mostRecentCall.args[0], editor);
      sub.dispose();
    });
    it('does not call its callback after its editor is destroyed', () => {
      let item = buildItem();
      let callback = jasmine.createSpy('callback');
      let sub = item.observeEmbeddedTextEditor(callback);
      item.didEmbedTextEditor(dead());
      spec_helpers.assert.isFalse(callback.wasCalled);
      sub.dispose();
    });
  });
}

exports.itBehavesLikeABasePaneItem = itBehavesLikeABasePaneItem;
