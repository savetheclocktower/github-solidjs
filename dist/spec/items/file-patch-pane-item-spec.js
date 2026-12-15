'use strict';

var atom = require('atom');
var lib_items_filePatchPaneItem = require('../../lib/items/file-patch-pane-item.js');
var spec_helpers = require('../helpers.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/solid-setup.js');
require('../../web.js');
require('../../solid.js');
require('@electron/remote');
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
require('../../helpers.js');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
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

class TestItem extends lib_items_filePatchPaneItem {
  getTitle() {
    return 'Test';
  }
  getWorkingDirectory() {
    return '/tmp/repo';
  }
}
describe('FilePatchPaneItem', () => {
  let item;
  let editor;
  let hasFocus = () => editor.getElement().contains(document.activeElement);
  let nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));
  // The view reports the editor before its element is attached, the way
  // `AtomTextEditor` does; this attaches it afterward.
  let embedThenAttach = () => {
    item.didEmbedTextEditor(editor);
    jasmine.attachToDOM(editor.getElement());
  };
  beforeEach(() => {
    jasmine.useRealClock();
    item = new TestItem('atom-github://test');
    editor = new atom.TextEditor();
  });
  afterEach(() => {
    item.destroy();
    editor.destroy();
  });
  it('focuses an editor that is already embedded', () => {
    embedThenAttach();
    item.focus();
    spec_helpers.assert.isTrue(hasFocus());
  });
  // Regression: the focus was requested before the editor was on the page,
  // so diving into a diff left keyboard focus behind.
  it('focuses the editor once it is embedded, if asked to earlier', async () => {
    item.focus();
    embedThenAttach();
    await spec_helpers.waitForCondition(hasFocus, 'the editor to have focus', 2000);
  });
  it('does not focus the editor if focus was not requested', async () => {
    embedThenAttach();
    await nextFrame();
    await nextFrame();
    spec_helpers.assert.isFalse(hasFocus());
  });
  it('honors `preventFocus` called right after the editor is embedded', async () => {
    item.focus();
    embedThenAttach();
    item.preventFocus();
    await nextFrame();
    await nextFrame();
    spec_helpers.assert.isFalse(hasFocus());
  });
});
