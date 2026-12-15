'use strict';

var index = require('../../index5.js');
var lib_controllers_commentGutterDecorationController = require('../../lib/controllers/comment-gutter-decoration-controller.js');
var lib_items_reviewsItem = require('../../lib/items/reviews-item.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('atom');
require('../../index2.js');
require('../../lib/atom/decoration.js');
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

// Port changes: the decoration is read from the editor, and the reviews item
// returned by `workspace.open` is a real ReviewsItem. Dropped: the
// "open-review-thread" event (telemetry).
describe('CommentGutterDecorationController', () => {
  let editor;
  beforeEach(async () => {
    jasmine.useRealClock();
    editor = await atom.workspace.open();
    editor.setText(Array.from({
      length: 500
    }, (_, i) => `line ${i}`).join('\n'));
  });
  let build = () => spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_commentGutterDecorationController, {
    editor: editor,
    commentRow: 420,
    threadId: "my-thread-will-go-on",
    extraClasses: ['celine', 'dion'],
    get endpoint() {
      return lib_models_endpoint.getEndpoint('github.com');
    },
    owner: "owner",
    repo: "repo",
    number: 1337,
    workdir: "dir/path"
  }));
  let gutterDecoration = () => editor.getDecorations({
    type: 'gutter'
  }).find(d => d.getProperties().gutterName === lib_packageConfig.COMMENT_ICON_GUTTER);
  it('decorates the comment gutter', () => {
    build();
    editor.addGutter({
      name: lib_packageConfig.COMMENT_ICON_GUTTER
    });
    let decoration = gutterDecoration();
    // Pulsar clips the marker's Infinity column to the line's length.
    let range = decoration.getMarker().getBufferRange();
    spec_helpers.assert.deepEqual([range.start.toArray(), range.end.row], [[420, 0], 420]);
    let properties = decoration.getProperties();
    for (let name of ['celine', 'dion', 'github-editorCommentGutterIcon']) {
      spec_helpers.assert.include(properties.class.split(' '), name);
    }
    spec_helpers.assert.lengthOf(properties.item.querySelectorAll('button.icon.icon-comment'), 1);
  });
  it('opens review dock and jumps to thread when clicked', async () => {
    let item = new lib_items_reviewsItem(lib_items_reviewsItem.buildURI({
      host: 'github.com',
      owner: 'owner',
      repo: 'repo',
      number: 1337,
      workdir: 'dir/path'
    }));
    let jumpToThread = spyOn(item, 'jumpToThread');
    let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve(item));
    build();
    editor.addGutter({
      name: lib_packageConfig.COMMENT_ICON_GUTTER
    });
    index.fireEvent.click(gutterDecoration().getProperties().item.querySelector('button.icon-comment'));
    spec_helpers.assert.deepEqual(open.mostRecentCall.args, [lib_items_reviewsItem.buildURI({
      host: 'github.com',
      owner: 'owner',
      repo: 'repo',
      number: 1337,
      workdir: 'dir/path'
    }), {
      searchAllPanes: true
    }]);
    await spec_helpers.waitForCondition(() => jumpToThread.wasCalled, 'the jump');
    spec_helpers.assert.strictEqual(jumpToThread.mostRecentCall.args[0], 'my-thread-will-go-on');
  });
});
