'use strict';

var index = require('../../index5.js');
var lib_controllers_editorCommentDecorationsController = require('../../lib/controllers/editor-comment-decorations-controller.js');
var lib_items_reviewsItem = require('../../lib/items/reviews-item.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('atom');
require('../../lib/atom/decoration.js');
require('../../index2.js');
require('../../lib/atom/atom-text-editor.js');
require('../../helpers.js');
require('../../index.js');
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
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../../lib/models/author.js');
require('../../marker.js');
require('../../lib/atom-environment.js');
require('../../lib/models/comment-position.js');
require('crypto');
require('@pulsar-edit/whats-my-line');
require('../../lib/models/patch/file.js');
require('../../lib/controllers/comment-gutter-decoration-controller.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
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
require('../../index3.js');

// Port changes: threads carry their root comment's diff `position` (with no
// `line`, so the diff translation is used), and markers are read from the
// editor's decorations. "Updates rendered marker positions" edits the buffer
// instead of calling the marker's didChange.
describe('EditorCommentDecorationsController', () => {
  let editor;
  beforeEach(async () => {
    jasmine.useRealClock();
    editor = await atom.workspace.open();
    editor.setText(Array.from({
      length: 30
    }, (_, i) => `line ${i}`).join('\n'));
    editor.addGutter({
      name: lib_packageConfig.COMMENT_ICON_GUTTER
    });
  });
  let thread = (threadID, position) => ({
    threadID,
    rootCommentID: `root-${threadID}`,
    rootComment: {
      position,
      line: null
    },
    diffSide: 'RIGHT',
    nativeRelPath: 'file.txt'
  });
  let bundle = (entries, removed = false) => ({
    diffToFilePosition: new Map(entries),
    fileTranslations: null,
    removed,
    digest: null
  });
  function build(threads, translations, overrides = {}) {
    return spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_editorCommentDecorationsController, solid.mergeProps({
      editor: editor,
      get endpoint() {
        return lib_models_endpoint.getEndpoint('github.com');
      },
      owner: "owner",
      repo: "repo",
      number: 123,
      workdir: "/some/dir",
      threads: threads,
      translations: translations
    }, overrides)));
  }
  let highlights = () => editor.getLineDecorations({
    class: 'github-editorCommentHighlight'
  });
  let highlightedRows = () => highlights().map(d => d.getMarker().getBufferRange().start.row).sort((a, b) => a - b);
  let gutterRows = () => editor.getDecorations({
    type: 'gutter'
  }).map(d => d.getMarker().getBufferRange().start.row).sort((a, b) => a - b);
  it('renders nothing if no position translations are available for this path', () => {
    build([thread('thread0', 4)], undefined);
    spec_helpers.assert.lengthOf(editor.getDecorations({
      class: 'github-editorCommentHighlight'
    }), 0);
    spec_helpers.assert.lengthOf(editor.getDecorations({
      type: 'block'
    }), 0);
  });
  it('creates a marker and decoration controller for each comment thread at its translated line position', () => {
    build([thread('thread0', 4), thread('thread1', 10), thread('thread2', 20), thread('thread3', null)], bundle([[4, 7], [10, 13]]));
    spec_helpers.assert.deepEqual(highlightedRows(), [6, 12]);
    spec_helpers.assert.deepEqual(gutterRows(), [6, 12]);
  });
  it('creates a line decoration for each line with a comment', () => {
    build([thread('thread0', 4), thread('thread1', 10)], bundle([[4, 5], [10, 11]]));
    spec_helpers.assert.lengthOf(highlights(), 2);
  });
  it('updates rendered marker positions as the underlying buffer is modified', () => {
    build([thread('thread0', 4)], bundle([[4, 4]]));
    spec_helpers.assert.deepEqual(highlightedRows(), [3]);
    editor.setTextInBufferRange([[0, 0], [0, 0]], 'new\nlines\n');
    spec_helpers.assert.deepEqual(highlightedRows(), [5]);
  });
  it('creates a block decoration if the diff was too large to parse', async () => {
    let item = new lib_items_reviewsItem(lib_items_reviewsItem.buildURI({
      host: 'github.enterprise.horse',
      owner: 'some-owner',
      repo: 'a-repo',
      number: 400,
      workdir: '/some/dir'
    }));
    let jumpToThread = spyOn(item, 'jumpToThread');
    let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve(item));
    build([thread('thread0', 4), thread('thread1', 10)], bundle([], true), {
      endpoint: lib_models_endpoint.getEndpoint('github.enterprise.horse'),
      owner: 'some-owner',
      repo: 'a-repo',
      number: 400
    });
    spec_helpers.assert.lengthOf(highlights(), 0);
    let blocks = editor.getDecorations({
      type: 'block'
    });
    spec_helpers.assert.lengthOf(blocks, 1);
    index.fireEvent.click(blocks[0].getProperties().item.querySelector('button'));
    spec_helpers.assert.deepEqual(open.mostRecentCall.args, [lib_items_reviewsItem.buildURI({
      host: 'github.enterprise.horse',
      owner: 'some-owner',
      repo: 'a-repo',
      number: 400,
      workdir: '/some/dir'
    }), {
      searchAllPanes: true
    }]);
    await spec_helpers.waitForCondition(() => jumpToThread.wasCalled, 'the jump');
    spec_helpers.assert.strictEqual(jumpToThread.mostRecentCall.args[0], 'thread0');
  });
});
