'use strict';

var lib_controllers_conflictController = require('../../lib/controllers/conflict-controller.js');
var lib_models_conflicts_conflict = require('../../lib/models/conflicts/conflict.js');
var lib_models_conflicts_source = require('../../lib/models/conflicts/source.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../web.js');
require('@electron/remote');
require('../../lib/atom/decoration.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../lib/atom/atom-text-editor.js');
require('atom');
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
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../marker.js');
require('../../lib/atom/menu-context.js');
require('../../lib/atom/octicon.js');
require('../../lib/models/conflicts/banner.js');
require('../../lib/models/conflicts/marker-tools.js');
require('../../lib/models/conflicts/parser/index.js');
require('../../lib/models/conflicts/position.js');
require('../../lib/models/conflicts/parser/noop-visitor.js');
require('../../lib/models/conflicts/parser/adapter.js');
require('../../lib/models/conflicts/separator.js');
require('../../lib/models/conflicts/side.js');
require('../../lib/solid-setup.js');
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
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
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
require('../../index5.js');
require('../../index3.js');
require('../../lib/atom-environment.js');

// Port change: decorations are read from the editor instead of from the
// rendered `Decoration` elements.
describe('ConflictController', () => {
  let editor;
  async function useFixture(fixtureName, conflictIndex, {
    resolution
  } = {}) {
    jasmine.useRealClock();
    editor = await atom.workspace.open(spec_helpers.getFixturePath('conflict-marker-examples', fixtureName));
    let conflict = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), false)[conflictIndex];
    if (resolution) conflict.resolveAs(resolution);
    spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_conflictController, {
      editor: editor,
      conflict: conflict
    }));
  }
  let matching = query => editor.getDecorations().filter(d => {
    let props = d.getProperties();
    if (props.type !== query.type) return false;
    if (query.class && !(props.class ?? '').split(' ').includes(query.class)) return false;
    if (query.position && (props.position ?? 'before') !== query.position) return false;
    return true;
  });
  let text = d => editor.getTextInBufferRange(d.getMarker().getBufferRange());
  let point = d => {
    let range = d.getMarker().getBufferRange();
    spec_helpers.assert.isTrue(range.isEmpty());
    return range.start.toArray();
  };
  let ALL_CONFLICT_DECORATIONS = [{
    type: 'block',
    position: 'before'
  }, {
    type: 'line',
    class: 'github-ConflictOursBanner'
  }, {
    type: 'line',
    class: 'github-ConflictOurs'
  }, {
    type: 'line',
    class: 'github-ConflictSeparator'
  }, {
    type: 'line',
    class: 'github-ConflictTheirs'
  }, {
    type: 'line',
    class: 'github-ConflictTheirsBanner'
  }, {
    type: 'block',
    position: 'after'
  }];
  it('creates a line Decoration for each side and banner of the conflict', async () => {
    await useFixture('triple-2way-diff.txt', 1);
    spec_helpers.assert.deepEqual(matching({
      type: 'block',
      position: 'before'
    }).map(point), [[13, 0]]);
    spec_helpers.assert.deepEqual(matching({
      type: 'line',
      class: 'github-ConflictOursBanner'
    }).map(text), ['<<<<<<< HEAD\n']);
    spec_helpers.assert.deepEqual(matching({
      type: 'line',
      class: 'github-ConflictOurs'
    }).map(text), ['My middle changes\n']);
    spec_helpers.assert.deepEqual(matching({
      type: 'line',
      class: 'github-ConflictSeparator'
    }).map(text), ['=======\n']);
    spec_helpers.assert.deepEqual(matching({
      type: 'line',
      class: 'github-ConflictTheirs'
    }).map(text), ['Your middle changes\n']);
    spec_helpers.assert.deepEqual(matching({
      type: 'line',
      class: 'github-ConflictTheirsBanner'
    }).map(text), ['>>>>>>> other-branch\n']);
    spec_helpers.assert.deepEqual(matching({
      type: 'block',
      position: 'after'
    }).map(point), [[17, 20]]);
  });
  it('creates a line Decoration for resolved conflicts', async () => {
    await useFixture('triple-2way-diff.txt', 1, {
      resolution: lib_models_conflicts_source.OURS
    });
    spec_helpers.assert.deepEqual(matching({
      type: 'line',
      class: 'github-ResolvedLines'
    }).map(text), ['My middle changes\n']);
    for (let query of ALL_CONFLICT_DECORATIONS) {
      spec_helpers.assert.lengthOf(matching(query), 0, JSON.stringify(query));
    }
  });
  it('creates no decorations for conflicts resolved as empty', async () => {
    await useFixture('triple-2way-diff.txt', 2, {
      resolution: lib_models_conflicts_source.THEIRS
    });
    for (let query of [...ALL_CONFLICT_DECORATIONS, {
      type: 'line',
      class: 'github-ResolvedLines'
    }]) {
      spec_helpers.assert.lengthOf(matching(query), 0, JSON.stringify(query));
    }
  });
});
