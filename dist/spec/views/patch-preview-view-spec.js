'use strict';

var dedent = require('../../dedent.js');
var solid = require('../../solid.js');
var lib_packageConfig = require('../../lib/package-config.js');
var lib_views_patchPreviewView = require('../../lib/views/patch-preview-view.js');
var spec_builder_patch = require('../builder/patch.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../package-json.js');
require('../../web.js');
require('../../lib/atom/atom-text-editor.js');
require('atom');
require('../../helpers.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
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
require('../../lib/models/author.js');
require('../../lib/atom/decoration.js');
require('../../index2.js');
require('../../marker.js');
require('../../lib/atom/gutter.js');
require('../../lib/hooks/use-config.js');
require('../../lib/atom-environment.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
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
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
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
require('../../index5.js');
require('../../index3.js');

// Port changes: the original read the component's `previewPatchBuffer` state
// and its `Decoration`/`Gutter` children; these read the rendered editor's
// buffer, decorations, and gutters.
/** The (screen) rows covered by decorations matching `match`, layers included. */
function decoratedRows(editor, match) {
  let state = editor.decorationsStateForScreenRowRange(0, editor.getScreenLineCount());
  let rows = new Set();
  for (let {
    properties,
    screenRange
  } of Object.values(state)) {
    if (Object.entries(match).some(([key, value]) => properties[key] !== value)) continue;
    for (let row = screenRange.start.row; row <= screenRange.end.row; row++) rows.add(row);
  }
  return [...rows].sort((a, b) => a - b);
}
function buildPatch(line2 = '002') {
  return spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
    fp.setOldFile(f => f.path('file.txt'));
    fp.addHunk(h => h.unchanged('000').added('001', line2).deleted('003', '004'));
    fp.addHunk(h => h.unchanged('005').deleted('006').added('007').unchanged('008'));
  }).build().multiFilePatch;
}
describe('PatchPreviewView', () => {
  function build({
    diffRow = 3,
    maxRowCount = 4,
    multiFilePatch = buildPatch()
  } = {}) {
    let [patch, setPatch] = solid.createSignal(multiFilePatch);
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_patchPreviewView, {
      get multiFilePatch() {
        return patch();
      },
      fileName: "file.txt",
      diffRow: diffRow,
      maxRowCount: maxRowCount
    }));
    let editor = () => result.container.querySelector('atom-text-editor').getModel();
    return {
      ...result,
      editor,
      setPatch
    };
  }
  it('builds and renders sub-PatchBuffer content within a TextEditor', () => {
    let {
      editor
    } = build({
      diffRow: 5,
      maxRowCount: 4
    });
    spec_helpers.assert.strictEqual(editor().getText(), dedent.dedent`
        001
        002
        003
        004
      `);
  });
  it('retains its buffer, adopting new content if the MultiFilePatch changes', () => {
    let {
      editor,
      setPatch
    } = build({
      diffRow: 4,
      maxRowCount: 4
    });
    let buffer = editor().getBuffer();
    spec_helpers.assert.strictEqual(buffer.getText(), dedent.dedent`
        000
        001
        002
        003
      `);
    setPatch(buildPatch('changed'));
    spec_helpers.assert.strictEqual(editor().getBuffer(), buffer);
    spec_helpers.assert.strictEqual(buffer.getText(), dedent.dedent`
        000
        001
        changed
        003
      `);
  });
  it('decorates the addition and deletion marker layers', () => {
    let {
      editor
    } = build({
      diffRow: 5,
      maxRowCount: 4
    });
    spec_helpers.assert.deepEqual(decoratedRows(editor(), {
      type: 'line',
      class: 'github-FilePatchView-line--added'
    }), [0, 1]);
    spec_helpers.assert.deepEqual(decoratedRows(editor(), {
      type: 'line',
      class: 'github-FilePatchView-line--deleted'
    }), [2, 3]);
  });
  it('includes a diff icon gutter when enabled', () => {
    atom.config.set(lib_packageConfig.configKey('showDiffIconGutter'), true);
    let {
      editor
    } = build({
      diffRow: 5,
      maxRowCount: 4
    });
    let gutter = editor().gutterWithName('diff-icons');
    spec_helpers.assert.isNotNull(gutter);
    spec_helpers.assert.strictEqual(gutter.type, 'line-number');
    spec_helpers.assert.strictEqual(gutter.className, 'icons');
    spec_helpers.assert.strictEqual(gutter.labelFn(), ' ');
    spec_helpers.assert.deepEqual(decoratedRows(editor(), {
      type: 'line-number',
      gutterName: 'diff-icons',
      class: 'github-FilePatchView-line--added'
    }), [0, 1]);
  });
  it('omits the diff icon gutter when disabled', () => {
    atom.config.set(lib_packageConfig.configKey('showDiffIconGutter'), false);
    let {
      editor
    } = build();
    spec_helpers.assert.isNull(editor().gutterWithName('diff-icons'));
  });
});
