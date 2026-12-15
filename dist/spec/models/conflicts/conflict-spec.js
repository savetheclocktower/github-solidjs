'use strict';

var require$$3 = require('events');
var lib_models_conflicts_conflict = require('../../../lib/models/conflicts/conflict.js');
var lib_models_conflicts_position = require('../../../lib/models/conflicts/position.js');
var lib_models_conflicts_source = require('../../../lib/models/conflicts/source.js');
var spec_helpers = require('../../helpers.js');
require('../../../lib/models/conflicts/banner.js');
require('../../../lib/models/conflicts/marker-tools.js');
require('../../../lib/models/conflicts/parser/index.js');
require('../../../lib/models/conflicts/parser/noop-visitor.js');
require('../../../lib/models/conflicts/parser/adapter.js');
require('../../../lib/models/conflicts/separator.js');
require('../../../lib/models/conflicts/side.js');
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

describe('Conflict', () => {
  // Pulsar's spec helper resets `atom` between specs.
  let editorOnFixture = name => {
    let fullPath = spec_helpers.getFixturePath('conflict-marker-examples', name);
    return atom.workspace.open(fullPath);
  };
  let assertConflictOnRows = function (conflict, description) {
    let isRangeOnRows = function (range, startRow, endRow, rangeName) {
      spec_helpers.assert.isTrue(range.start.row === startRow && range.end.row === endRow, `expected conflict's ${rangeName} range to cover rows ${startRow} to ${endRow}, but it was ${range}`);
    };
    let isRangeOnRow = function (range, row, rangeName) {
      return isRangeOnRows(range, row, row + 1, rangeName);
    };
    let isPointOnRow = function (range, row, rangeName) {
      return isRangeOnRows(range, row, row, rangeName);
    };
    let ourBannerRange = conflict.getSide(lib_models_conflicts_source.OURS).getBannerMarker().getBufferRange();
    isRangeOnRow(ourBannerRange, description.ourBannerRow, '"ours" banner');
    let ourSideRange = conflict.getSide(lib_models_conflicts_source.OURS).getMarker().getBufferRange();
    isRangeOnRows(ourSideRange, description.ourSideRows[0], description.ourSideRows[1], '"ours"');
    spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).position, description.ourPosition || lib_models_conflicts_position.TOP, '"ours" in expected position');
    let ourBlockRange = conflict.getSide(lib_models_conflicts_source.OURS).getBlockMarker().getBufferRange();
    isPointOnRow(ourBlockRange, description.ourBannerRow, '"ours" block range');
    let theirBannerRange = conflict.getSide(lib_models_conflicts_source.THEIRS).getBannerMarker().getBufferRange();
    isRangeOnRow(theirBannerRange, description.theirBannerRow, '"theirs" banner');
    let theirSideRange = conflict.getSide(lib_models_conflicts_source.THEIRS).getMarker().getBufferRange();
    isRangeOnRows(theirSideRange, description.theirSideRows[0], description.theirSideRows[1], '"theirs"');
    spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).position, description.theirPosition || lib_models_conflicts_position.BOTTOM, '"theirs" in expected position');
    let theirBlockRange = conflict.getSide(lib_models_conflicts_source.THEIRS).getBlockMarker().getBufferRange();
    isPointOnRow(theirBlockRange, description.theirBannerRow, '"theirs" block range');
    if (description.baseBannerRow || description.baseSideRows) {
      spec_helpers.assert.isNotNull(conflict.getSide(lib_models_conflicts_source.BASE), "expected conflict's base side to be non-null");
      let baseBannerRange = conflict.getSide(lib_models_conflicts_source.BASE).getBannerMarker().getBufferRange();
      isRangeOnRow(baseBannerRange, description.baseBannerRow, '"base" banner');
      let baseSideRange = conflict.getSide(lib_models_conflicts_source.BASE).getMarker().getBufferRange();
      isRangeOnRows(baseSideRange, description.baseSideRows[0], description.baseSideRows[1], '"base"');
      spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).position, lib_models_conflicts_position.MIDDLE, '"base" in MIDDLE position');
    } else {
      spec_helpers.assert.isUndefined(conflict.getSide(lib_models_conflicts_source.BASE), "expected conflict's base side to be undefined");
    }
    let separatorRange = conflict.separator.marker.getBufferRange();
    isRangeOnRow(separatorRange, description.separatorRow, 'separator');
  };
  it('parses 2-way diff markings', async () => {
    let editor = await editorOnFixture('single-2way-diff.txt');
    let conflicts = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), false);
    spec_helpers.assert.equal(conflicts.length, 1);
    assertConflictOnRows(conflicts[0], {
      ourBannerRow: 2,
      ourSideRows: [3, 4],
      separatorRow: 4,
      theirSideRows: [5, 6],
      theirBannerRow: 6
    });
  });
  it('parses multiple 2-way diff markings', async () => {
    let editor = await editorOnFixture('multi-2way-diff.txt');
    let conflicts = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), false);
    spec_helpers.assert.equal(conflicts.length, 2);
    assertConflictOnRows(conflicts[0], {
      ourBannerRow: 4,
      ourSideRows: [5, 7],
      separatorRow: 7,
      theirSideRows: [8, 9],
      theirBannerRow: 9
    });
    assertConflictOnRows(conflicts[1], {
      ourBannerRow: 13,
      ourSideRows: [14, 15],
      separatorRow: 15,
      theirSideRows: [16, 17],
      theirBannerRow: 17
    });
  });
  it('parses 3-way diff markings', async () => {
    let editor = await editorOnFixture('single-3way-diff.txt');
    let conflicts = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), false);
    spec_helpers.assert.equal(conflicts.length, 1);
    assertConflictOnRows(conflicts[0], {
      ourBannerRow: 0,
      ourSideRows: [1, 2],
      baseBannerRow: 2,
      baseSideRows: [3, 4],
      separatorRow: 4,
      theirSideRows: [5, 6],
      theirBannerRow: 6
    });
  });
  it('parses recursive 3-way diff markings', async () => {
    let editor = await editorOnFixture('single-3way-diff-complex.txt');
    let conflicts = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), false);
    spec_helpers.assert.equal(conflicts.length, 1);
    assertConflictOnRows(conflicts[0], {
      ourBannerRow: 0,
      ourSideRows: [1, 2],
      baseBannerRow: 2,
      baseSideRows: [3, 18],
      separatorRow: 18,
      theirSideRows: [19, 20],
      theirBannerRow: 20
    });
  });
  it('flips "ours" and "theirs" sides when rebasing', async () => {
    let editor = await editorOnFixture('rebase-2way-diff.txt');
    let conflicts = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), true);
    spec_helpers.assert.equal(conflicts.length, 1);
    assertConflictOnRows(conflicts[0], {
      theirBannerRow: 2,
      theirSideRows: [3, 4],
      theirPosition: lib_models_conflicts_position.TOP,
      separatorRow: 4,
      ourSideRows: [5, 6],
      ourBannerRow: 6,
      ourPosition: lib_models_conflicts_position.BOTTOM
    });
  });
  it('is resilient to malformed 2-way diff markings', async () => {
    let editor = await editorOnFixture('corrupted-2way-diff.txt');
    let conflicts = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), true);
    spec_helpers.assert.equal(conflicts.length, 0);
  });
  it('is resilient to malformed 3-way diff markings', async () => {
    let editor = await editorOnFixture('corrupted-3way-diff.txt');
    let conflicts = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), true);
    spec_helpers.assert.equal(conflicts.length, 0);
  });
  describe('counting conflicts', () => {
    let readStream, countPromise;
    beforeEach(() => {
      readStream = new require$$3.EventEmitter();
      countPromise = lib_models_conflicts_conflict.default.countFromStream(readStream);
    });
    it('counts conflicts from a streamed file', async () => {
      readStream.emit('data', `
before
before
<<<<<<< HEAD
aaa
=======
bbb
>>>>>>> master
middle
middle
      `);
      readStream.emit('data', `
middle
middle
<<<<<<< HEAD
aaa
=======
bbb
>>>>>>> master
end
end
      `);
      readStream.emit('end');
      spec_helpers.assert.equal(await countPromise, 2);
    });
    it('counts conflicts that span stream chunks', async () => {
      readStream.emit('data', `
before
before
<<<<<<< HEAD
aaa
=======
`);
      readStream.emit('data', `bbb
>>>>>>> master
end
end
      `);
      readStream.emit('end');
      spec_helpers.assert.equal(await countPromise, 1);
    });
    it('handles conflict markers broken across chunks', async () => {
      readStream.emit('data', `
before
<<<`);
      readStream.emit('data', `<<<< HEAD
aaa
=======
bbb
>>>>>>> master
end
end
      `);
      readStream.emit('end');
      spec_helpers.assert.equal(await countPromise, 1);
    });
  });
  describe('change detection', () => {
    let editor, conflict;
    beforeEach(async () => {
      editor = await editorOnFixture('single-2way-diff.txt');
      conflict = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), false)[0];
    });
    it('detects when a side has been modified', () => {
      spec_helpers.assert.isFalse(conflict.getSide(lib_models_conflicts_source.OURS).isBannerModified());
      spec_helpers.assert.isFalse(conflict.getSide(lib_models_conflicts_source.OURS).isModified());
      editor.setCursorBufferPosition([3, 1]);
      editor.insertText('nah');
      spec_helpers.assert.isFalse(conflict.getSide(lib_models_conflicts_source.OURS).isBannerModified());
      spec_helpers.assert.isTrue(conflict.getSide(lib_models_conflicts_source.OURS).isModified());
    });
    it('detects when a banner has been modified', () => {
      spec_helpers.assert.isFalse(conflict.getSide(lib_models_conflicts_source.OURS).isBannerModified());
      spec_helpers.assert.isFalse(conflict.getSide(lib_models_conflicts_source.OURS).isModified());
      editor.setCursorBufferPosition([2, 1]);
      editor.insertText('your problem now');
      spec_helpers.assert.isTrue(conflict.getSide(lib_models_conflicts_source.OURS).isBannerModified());
      spec_helpers.assert.isFalse(conflict.getSide(lib_models_conflicts_source.OURS).isModified());
    });
    it('detects when a separator has been modified', () => {
      spec_helpers.assert.isFalse(conflict.getSeparator().isModified());
      editor.setCursorBufferPosition([4, 3]);
      editor.insertText('wat');
      spec_helpers.assert.isTrue(conflict.getSeparator().isModified());
    });
  });
  describe('contextual block position and CSS class generation', () => {
    let editor, conflict;
    describe('from a merge', () => {
      beforeEach(async () => {
        editor = await editorOnFixture('single-3way-diff.txt');
        conflict = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), false)[0];
      });
      it('accesses the block decoration position', () => {
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getBlockPosition(), 'before');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getBlockPosition(), 'before');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getBlockPosition(), 'after');
      });
      it('accesses the line decoration CSS class', () => {
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getLineCSSClass(), 'github-ConflictOurs');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getLineCSSClass(), 'github-ConflictBase');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getLineCSSClass(), 'github-ConflictTheirs');
      });
      it('accesses the line decoration CSS class when modified', () => {
        for (let position of [[5, 1], [3, 1], [1, 1]]) {
          editor.setCursorBufferPosition(position);
          editor.insertText('change');
        }
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getLineCSSClass(), 'github-ConflictModified');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getLineCSSClass(), 'github-ConflictModified');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getLineCSSClass(), 'github-ConflictModified');
      });
      it('accesses the line decoration CSS class when the banner is modified', () => {
        for (let position of [[6, 1], [2, 1], [0, 1]]) {
          editor.setCursorBufferPosition(position);
          editor.insertText('change');
        }
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getLineCSSClass(), 'github-ConflictModified');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getLineCSSClass(), 'github-ConflictModified');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getLineCSSClass(), 'github-ConflictModified');
      });
      it('accesses the banner CSS class', () => {
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getBannerCSSClass(), 'github-ConflictOursBanner');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getBannerCSSClass(), 'github-ConflictBaseBanner');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getBannerCSSClass(), 'github-ConflictTheirsBanner');
      });
      it('accesses the banner CSS class when modified', () => {
        for (let position of [[5, 1], [3, 1], [1, 1]]) {
          editor.setCursorBufferPosition(position);
          editor.insertText('change');
        }
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getBannerCSSClass(), 'github-ConflictModifiedBanner');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getBannerCSSClass(), 'github-ConflictModifiedBanner');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getBannerCSSClass(), 'github-ConflictModifiedBanner');
      });
      it('accesses the banner CSS class when the banner is modified', () => {
        for (let position of [[6, 1], [2, 1], [0, 1]]) {
          editor.setCursorBufferPosition(position);
          editor.insertText('change');
        }
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getBannerCSSClass(), 'github-ConflictModifiedBanner');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getBannerCSSClass(), 'github-ConflictModifiedBanner');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getBannerCSSClass(), 'github-ConflictModifiedBanner');
      });
      it('accesses the block CSS classes', () => {
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictOursBlock github-ConflictTopBlock');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictBaseBlock github-ConflictMiddleBlock');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictTheirsBlock github-ConflictBottomBlock');
      });
      it('accesses the block CSS classes when modified', () => {
        for (let position of [[5, 1], [3, 1], [1, 1]]) {
          editor.setCursorBufferPosition(position);
          editor.insertText('change');
        }
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictOursBlock github-ConflictTopBlock github-ConflictModifiedBlock');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictBaseBlock github-ConflictMiddleBlock github-ConflictModifiedBlock');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictTheirsBlock github-ConflictBottomBlock github-ConflictModifiedBlock');
      });
      it('accesses the block CSS classes when the banner is modified', () => {
        for (let position of [[6, 1], [2, 1], [0, 1]]) {
          editor.setCursorBufferPosition(position);
          editor.insertText('change');
        }
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictOursBlock github-ConflictTopBlock github-ConflictModifiedBlock');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictBaseBlock github-ConflictMiddleBlock github-ConflictModifiedBlock');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictTheirsBlock github-ConflictBottomBlock github-ConflictModifiedBlock');
      });
    });
    describe('from a rebase', () => {
      beforeEach(async () => {
        editor = await editorOnFixture('single-3way-diff.txt');
        conflict = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), true)[0];
      });
      it('accesses the block decoration position', () => {
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getBlockPosition(), 'before');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getBlockPosition(), 'before');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getBlockPosition(), 'after');
      });
      it('accesses the line decoration CSS class', () => {
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getLineCSSClass(), 'github-ConflictTheirs');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getLineCSSClass(), 'github-ConflictBase');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getLineCSSClass(), 'github-ConflictOurs');
      });
      it('accesses the line decoration CSS class when modified', () => {
        for (let position of [[5, 1], [3, 1], [1, 1]]) {
          editor.setCursorBufferPosition(position);
          editor.insertText('change');
        }
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getLineCSSClass(), 'github-ConflictModified');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getLineCSSClass(), 'github-ConflictModified');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getLineCSSClass(), 'github-ConflictModified');
      });
      it('accesses the line decoration CSS class when the banner is modified', () => {
        for (let position of [[6, 1], [2, 1], [0, 1]]) {
          editor.setCursorBufferPosition(position);
          editor.insertText('change');
        }
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getLineCSSClass(), 'github-ConflictModified');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getLineCSSClass(), 'github-ConflictModified');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getLineCSSClass(), 'github-ConflictModified');
      });
      it('accesses the banner CSS class', () => {
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getBannerCSSClass(), 'github-ConflictTheirsBanner');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getBannerCSSClass(), 'github-ConflictBaseBanner');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getBannerCSSClass(), 'github-ConflictOursBanner');
      });
      it('accesses the banner CSS class when modified', () => {
        for (let position of [[5, 1], [3, 1], [1, 1]]) {
          editor.setCursorBufferPosition(position);
          editor.insertText('change');
        }
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getBannerCSSClass(), 'github-ConflictModifiedBanner');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getBannerCSSClass(), 'github-ConflictModifiedBanner');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getBannerCSSClass(), 'github-ConflictModifiedBanner');
      });
      it('accesses the banner CSS class when the banner is modified', () => {
        for (let position of [[6, 1], [2, 1], [0, 1]]) {
          editor.setCursorBufferPosition(position);
          editor.insertText('change');
        }
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getBannerCSSClass(), 'github-ConflictModifiedBanner');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getBannerCSSClass(), 'github-ConflictModifiedBanner');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getBannerCSSClass(), 'github-ConflictModifiedBanner');
      });
      it('accesses the block CSS classes', () => {
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictTheirsBlock github-ConflictTopBlock');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictBaseBlock github-ConflictMiddleBlock');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictOursBlock github-ConflictBottomBlock');
      });
      it('accesses the block CSS classes when modified', () => {
        for (let position of [[5, 1], [3, 1], [1, 1]]) {
          editor.setCursorBufferPosition(position);
          editor.insertText('change');
        }
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictTheirsBlock github-ConflictTopBlock github-ConflictModifiedBlock');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictBaseBlock github-ConflictMiddleBlock github-ConflictModifiedBlock');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictOursBlock github-ConflictBottomBlock github-ConflictModifiedBlock');
      });
      it('accesses the block CSS classes when the banner is modified', () => {
        for (let position of [[6, 1], [2, 1], [0, 1]]) {
          editor.setCursorBufferPosition(position);
          editor.insertText('change');
        }
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictTheirsBlock github-ConflictTopBlock github-ConflictModifiedBlock');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.BASE).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictBaseBlock github-ConflictMiddleBlock github-ConflictModifiedBlock');
        spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.OURS).getBlockCSSClasses(), 'github-ConflictBlock github-ConflictOursBlock github-ConflictBottomBlock github-ConflictModifiedBlock');
      });
    });
  });
  it('accesses a side range that encompasses the banner and content', async () => {
    let editor = await editorOnFixture('single-3way-diff.txt');
    let conflict = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), false)[0];
    spec_helpers.assert.deepEqual(conflict.getSide(lib_models_conflicts_source.OURS).getRange().serialize(), [[0, 0], [2, 0]]);
    spec_helpers.assert.deepEqual(conflict.getSide(lib_models_conflicts_source.BASE).getRange().serialize(), [[2, 0], [4, 0]]);
    spec_helpers.assert.deepEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getRange().serialize(), [[5, 0], [7, 0]]);
  });
  it('determines the inclusion of points', async () => {
    let editor = await editorOnFixture('single-3way-diff.txt');
    let conflict = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), false)[0];
    spec_helpers.assert.isTrue(conflict.getSide(lib_models_conflicts_source.OURS).includesPoint([0, 1]));
    spec_helpers.assert.isTrue(conflict.getSide(lib_models_conflicts_source.OURS).includesPoint([1, 3]));
    spec_helpers.assert.isFalse(conflict.getSide(lib_models_conflicts_source.OURS).includesPoint([2, 1]));
  });
  it('detects when a side is empty', async () => {
    let editor = await editorOnFixture('single-2way-diff-empty.txt');
    let conflict = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), false)[0];
    spec_helpers.assert.isFalse(conflict.getSide(lib_models_conflicts_source.OURS).isEmpty());
    spec_helpers.assert.isTrue(conflict.getSide(lib_models_conflicts_source.THEIRS).isEmpty());
  });
  it('reverts a modified Side', async () => {
    let editor = await editorOnFixture('single-3way-diff.txt');
    let conflict = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), false)[0];
    editor.setCursorBufferPosition([5, 10]);
    editor.insertText('MY-CHANGE');
    spec_helpers.assert.isTrue(conflict.getSide(lib_models_conflicts_source.THEIRS).isModified());
    spec_helpers.assert.match(editor.getText(), /MY-CHANGE/);
    conflict.getSide(lib_models_conflicts_source.THEIRS).revert();
    spec_helpers.assert.isFalse(conflict.getSide(lib_models_conflicts_source.THEIRS).isModified());
    spec_helpers.assert.notMatch(editor.getText(), /MY-CHANGE/);
  });
  it('reverts a modified Side banner', async () => {
    let editor = await editorOnFixture('single-3way-diff.txt');
    let conflict = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), false)[0];
    editor.setCursorBufferPosition([6, 4]);
    editor.insertText('MY-CHANGE');
    spec_helpers.assert.isTrue(conflict.getSide(lib_models_conflicts_source.THEIRS).isBannerModified());
    spec_helpers.assert.match(editor.getText(), /MY-CHANGE/);
    conflict.getSide(lib_models_conflicts_source.THEIRS).revertBanner();
    spec_helpers.assert.isFalse(conflict.getSide(lib_models_conflicts_source.THEIRS).isBannerModified());
    spec_helpers.assert.notMatch(editor.getText(), /MY-CHANGE/);
  });
  it('deletes a banner', async () => {
    let editor = await editorOnFixture('single-3way-diff.txt');
    let conflict = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), false)[0];
    spec_helpers.assert.match(editor.getText(), /<<<<<<< HEAD/);
    conflict.getSide(lib_models_conflicts_source.OURS).deleteBanner();
    spec_helpers.assert.notMatch(editor.getText(), /<<<<<<< HEAD/);
  });
  it('deletes a side', async () => {
    let editor = await editorOnFixture('single-3way-diff.txt');
    let conflict = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), false)[0];
    spec_helpers.assert.match(editor.getText(), /your/);
    conflict.getSide(lib_models_conflicts_source.THEIRS).delete();
    spec_helpers.assert.notMatch(editor.getText(), /your/);
  });
  it('appends text to a side', async () => {
    let editor = await editorOnFixture('single-3way-diff.txt');
    let conflict = lib_models_conflicts_conflict.default.allFromEditor(editor, editor.getDefaultMarkerLayer(), false)[0];
    spec_helpers.assert.notMatch(editor.getText(), /APPENDED/);
    conflict.getSide(lib_models_conflicts_source.THEIRS).appendText('APPENDED\n');
    spec_helpers.assert.match(editor.getText(), /APPENDED/);
    spec_helpers.assert.isTrue(conflict.getSide(lib_models_conflicts_source.THEIRS).isModified());
    spec_helpers.assert.strictEqual(conflict.getSide(lib_models_conflicts_source.THEIRS).getText(), 'These are your changes\nAPPENDED\n');
    spec_helpers.assert.isFalse(conflict.getSide(lib_models_conflicts_source.THEIRS).isBannerModified());
  });
});
