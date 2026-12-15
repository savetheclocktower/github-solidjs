'use strict';

var atom = require('atom');
var lib_models_patch_hunk = require('../../../lib/models/patch/hunk.js');
var lib_models_patch_patch = require('../../../lib/models/patch/patch.js');
var lib_models_patch_patchBuffer = require('../../../lib/models/patch/patch-buffer.js');
var lib_models_patch_region = require('../../../lib/models/patch/region.js');
var spec_helpers = require('../../helpers.js');
require('util');
require('../../../lib/solid-setup.js');
require('../../../web.js');
require('../../../solid.js');
require('@electron/remote');
require('../../../dedent.js');
require('electron');
require('../../../index.js');
require('../../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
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
require('../../../lib/models/patch/multi-file-patch.js');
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

describe('Patch', () => {
  it('has some standard accessors', () => {
    let buffer = new atom.TextBuffer({
      text: 'bufferText'
    });
    let layers = buildLayers(buffer);
    let marker = markRange(layers.patch, 0, Infinity);
    let p = new lib_models_patch_patch.default({
      status: 'modified',
      hunks: [],
      marker
    });
    spec_helpers.assert.strictEqual(p.getStatus(), 'modified');
    spec_helpers.assert.deepEqual(p.getHunks(), []);
    spec_helpers.assert.isTrue(p.isPresent());
  });
  it('computes the total changed line count', () => {
    let buffer = buildBuffer(15);
    let layers = buildLayers(buffer);
    let hunks = [new lib_models_patch_hunk({
      oldStartRow: 0,
      newStartRow: 0,
      oldRowCount: 1,
      newRowCount: 1,
      sectionHeading: 'zero',
      marker: markRange(layers.hunk, 0, 5),
      regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 0)), new lib_models_patch_region.Addition(markRange(layers.addition, 1)), new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 2)), new lib_models_patch_region.Deletion(markRange(layers.deletion, 3, 4)), new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 5))]
    }), new lib_models_patch_hunk({
      oldStartRow: 0,
      newStartRow: 0,
      oldRowCount: 1,
      newRowCount: 1,
      sectionHeading: 'one',
      marker: markRange(layers.hunk, 6, 15),
      regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 6)), new lib_models_patch_region.Deletion(markRange(layers.deletion, 7)), new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 8)), new lib_models_patch_region.Deletion(markRange(layers.deletion, 9, 11)), new lib_models_patch_region.Addition(markRange(layers.addition, 12, 14)), new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 15))]
    })];
    let marker = markRange(layers.patch, 0, Infinity);
    let p = new lib_models_patch_patch.default({
      status: 'modified',
      hunks,
      marker
    });
    spec_helpers.assert.strictEqual(p.getChangedLineCount(), 10);
  });
  it('computes the maximum number of digits needed to display a diff line number', () => {
    let buffer = buildBuffer(15);
    let layers = buildLayers(buffer);
    let hunks = [new lib_models_patch_hunk({
      oldStartRow: 0,
      oldRowCount: 1,
      newStartRow: 0,
      newRowCount: 1,
      sectionHeading: 'zero',
      marker: markRange(layers.hunk, 0, 5),
      regions: []
    }), new lib_models_patch_hunk({
      oldStartRow: 98,
      oldRowCount: 5,
      newStartRow: 95,
      newRowCount: 3,
      sectionHeading: 'one',
      marker: markRange(layers.hunk, 6, 15),
      regions: []
    })];
    let p0 = new lib_models_patch_patch.default({
      status: 'modified',
      hunks,
      marker: markRange(layers.patch, 0, 15)
    });
    spec_helpers.assert.strictEqual(p0.getMaxLineNumberWidth(), 3);
    let p1 = new lib_models_patch_patch.default({
      status: 'deleted',
      hunks: [],
      marker: markRange(layers.patch, 0)
    });
    spec_helpers.assert.strictEqual(p1.getMaxLineNumberWidth(), 0);
  });
  it('clones itself with optionally overridden properties', () => {
    let buffer = new atom.TextBuffer({
      text: 'bufferText'
    });
    let layers = buildLayers(buffer);
    let marker = markRange(layers.patch, 0, Infinity);
    let original = new lib_models_patch_patch.default({
      status: 'modified',
      hunks: [],
      marker
    });
    let dup0 = original.clone();
    spec_helpers.assert.notStrictEqual(dup0, original);
    spec_helpers.assert.strictEqual(dup0.getStatus(), 'modified');
    spec_helpers.assert.deepEqual(dup0.getHunks(), []);
    spec_helpers.assert.strictEqual(dup0.getMarker(), marker);
    let dup1 = original.clone({
      status: 'added'
    });
    spec_helpers.assert.notStrictEqual(dup1, original);
    spec_helpers.assert.strictEqual(dup1.getStatus(), 'added');
    spec_helpers.assert.deepEqual(dup1.getHunks(), []);
    spec_helpers.assert.strictEqual(dup0.getMarker(), marker);
    let hunks = [partialHunk({
      regions: []
    })];
    let dup2 = original.clone({
      hunks
    });
    spec_helpers.assert.notStrictEqual(dup2, original);
    spec_helpers.assert.strictEqual(dup2.getStatus(), 'modified');
    spec_helpers.assert.deepEqual(dup2.getHunks(), hunks);
    spec_helpers.assert.strictEqual(dup0.getMarker(), marker);
    let nBuffer = new atom.TextBuffer({
      text: 'changed'
    });
    let nLayers = buildLayers(nBuffer);
    let nMarker = markRange(nLayers.patch, 0, Infinity);
    let dup3 = original.clone({
      marker: nMarker
    });
    spec_helpers.assert.notStrictEqual(dup3, original);
    spec_helpers.assert.strictEqual(dup3.getStatus(), 'modified');
    spec_helpers.assert.deepEqual(dup3.getHunks(), []);
    spec_helpers.assert.strictEqual(dup3.getMarker(), nMarker);
  });
  it('clones a nullPatch as a nullPatch', () => {
    let nullPatch = lib_models_patch_patch.default.createNull();
    spec_helpers.assert.strictEqual(nullPatch, nullPatch.clone());
  });
  it('clones a nullPatch to a real Patch if properties are provided', () => {
    let nullPatch = lib_models_patch_patch.default.createNull();
    let dup0 = nullPatch.clone({
      status: 'added'
    });
    spec_helpers.assert.notStrictEqual(dup0, nullPatch);
    spec_helpers.assert.strictEqual(dup0.getStatus(), 'added');
    spec_helpers.assert.deepEqual(dup0.getHunks(), []);
    spec_helpers.assert.deepEqual(dup0.getMarker().getRange().serialize(), [[0, 0], [0, 0]]);
    let hunks = [partialHunk({
      regions: []
    })];
    let dup1 = nullPatch.clone({
      hunks
    });
    spec_helpers.assert.notStrictEqual(dup1, nullPatch);
    spec_helpers.assert.isNull(dup1.getStatus());
    spec_helpers.assert.deepEqual(dup1.getHunks(), hunks);
    spec_helpers.assert.deepEqual(dup0.getMarker().getRange().serialize(), [[0, 0], [0, 0]]);
    let nBuffer = new atom.TextBuffer({
      text: 'changed'
    });
    let nLayers = buildLayers(nBuffer);
    let nMarker = markRange(nLayers.patch, 0, Infinity);
    let dup2 = nullPatch.clone({
      marker: nMarker
    });
    spec_helpers.assert.notStrictEqual(dup2, nullPatch);
    spec_helpers.assert.isNull(dup2.getStatus());
    spec_helpers.assert.deepEqual(dup2.getHunks(), []);
    spec_helpers.assert.strictEqual(dup2.getMarker(), nMarker);
  });
  it('returns an empty Range at the beginning of its Marker', () => {
    let {
      patch
    } = buildPatchFixture();
    spec_helpers.assert.deepEqual(patch.getStartRange().serialize(), [[0, 0], [0, 0]]);
  });
  it('determines whether or not a buffer row belongs to this patch', () => {
    let {
      patch
    } = buildPatchFixture();
    spec_helpers.assert.isTrue(patch.containsRow(0));
    spec_helpers.assert.isTrue(patch.containsRow(5));
    spec_helpers.assert.isTrue(patch.containsRow(26));
    spec_helpers.assert.isFalse(patch.containsRow(27));
  });
  describe('stage patch generation', () => {
    let stagePatchBuffer;
    beforeEach(() => {
      stagePatchBuffer = new lib_models_patch_patchBuffer();
    });
    it('creates a patch that applies selected lines from only the first hunk', () => {
      let {
        patch,
        buffer: originalBuffer
      } = buildPatchFixture();
      let stagePatch = patch.buildStagePatchForLines(originalBuffer, stagePatchBuffer, new Set([2, 3, 4, 5]));
      // buffer rows:             0     1     2     3     4     5     6
      let expectedBufferText = '0000\n0001\n0002\n0003\n0004\n0005\n0006\n';
      spec_helpers.assert.strictEqual(stagePatchBuffer.buffer.getText(), expectedBufferText);
      spec_helpers.assertInPatch(stagePatch, stagePatchBuffer.buffer).hunks({
        startRow: 0,
        endRow: 6,
        header: '@@ -3,4 +3,6 @@',
        regions: [{
          kind: 'unchanged',
          string: ' 0000\n 0001\n',
          range: [[0, 0], [1, 4]]
        }, {
          kind: 'deletion',
          string: '-0002\n',
          range: [[2, 0], [2, 4]]
        }, {
          kind: 'addition',
          string: '+0003\n+0004\n+0005\n',
          range: [[3, 0], [5, 4]]
        }, {
          kind: 'unchanged',
          string: ' 0006\n',
          range: [[6, 0], [6, 4]]
        }]
      });
    });
    it('creates a patch that applies selected lines from a single non-first hunk', () => {
      let {
        patch,
        buffer: originalBuffer
      } = buildPatchFixture();
      let stagePatch = patch.buildStagePatchForLines(originalBuffer, stagePatchBuffer, new Set([8, 13, 14, 16]));
      // buffer rows:             0     1     2     3     4     5     6     7     8     9
      let expectedBufferText = '0007\n0008\n0010\n0011\n0012\n0013\n0014\n0015\n0016\n0018\n';
      spec_helpers.assert.strictEqual(stagePatchBuffer.buffer.getText(), expectedBufferText);
      spec_helpers.assertInPatch(stagePatch, stagePatchBuffer.buffer).hunks({
        startRow: 0,
        endRow: 9,
        header: '@@ -12,9 +12,7 @@',
        regions: [{
          kind: 'unchanged',
          string: ' 0007\n',
          range: [[0, 0], [0, 4]]
        }, {
          kind: 'addition',
          string: '+0008\n',
          range: [[1, 0], [1, 4]]
        }, {
          kind: 'unchanged',
          string: ' 0010\n 0011\n 0012\n',
          range: [[2, 0], [4, 4]]
        }, {
          kind: 'deletion',
          string: '-0013\n-0014\n',
          range: [[5, 0], [6, 4]]
        }, {
          kind: 'unchanged',
          string: ' 0015\n',
          range: [[7, 0], [7, 4]]
        }, {
          kind: 'deletion',
          string: '-0016\n',
          range: [[8, 0], [8, 4]]
        }, {
          kind: 'unchanged',
          string: ' 0018\n',
          range: [[9, 0], [9, 4]]
        }]
      });
    });
    it('creates a patch that applies selected lines from several hunks', () => {
      let {
        patch,
        buffer: originalBuffer
      } = buildPatchFixture();
      let stagePatch = patch.buildStagePatchForLines(originalBuffer, stagePatchBuffer, new Set([1, 5, 15, 16, 17, 25]));
      let expectedBufferText =
      // buffer rows
      // 0   1     2     3     4
      '0000\n0001\n0002\n0005\n0006\n' +
      // 5   6     7     8     9     10    11    12    13    14
      '0007\n0010\n0011\n0012\n0013\n0014\n0015\n0016\n0017\n0018\n' +
      // 15  16    17
      '0024\n0025\n No newline at end of file\n';
      spec_helpers.assert.strictEqual(stagePatchBuffer.buffer.getText(), expectedBufferText);
      spec_helpers.assertInPatch(stagePatch, stagePatchBuffer.buffer).hunks({
        startRow: 0,
        endRow: 4,
        header: '@@ -3,4 +3,4 @@',
        regions: [{
          kind: 'unchanged',
          string: ' 0000\n',
          range: [[0, 0], [0, 4]]
        }, {
          kind: 'deletion',
          string: '-0001\n',
          range: [[1, 0], [1, 4]]
        }, {
          kind: 'unchanged',
          string: ' 0002\n',
          range: [[2, 0], [2, 4]]
        }, {
          kind: 'addition',
          string: '+0005\n',
          range: [[3, 0], [3, 4]]
        }, {
          kind: 'unchanged',
          string: ' 0006\n',
          range: [[4, 0], [4, 4]]
        }]
      }, {
        startRow: 5,
        endRow: 14,
        header: '@@ -12,9 +12,8 @@',
        regions: [{
          kind: 'unchanged',
          string: ' 0007\n 0010\n 0011\n 0012\n 0013\n 0014\n',
          range: [[5, 0], [10, 4]]
        }, {
          kind: 'deletion',
          string: '-0015\n-0016\n',
          range: [[11, 0], [12, 4]]
        }, {
          kind: 'addition',
          string: '+0017\n',
          range: [[13, 0], [13, 4]]
        }, {
          kind: 'unchanged',
          string: ' 0018\n',
          range: [[14, 0], [14, 4]]
        }]
      }, {
        startRow: 15,
        endRow: 17,
        header: '@@ -32,1 +31,2 @@',
        regions: [{
          kind: 'unchanged',
          string: ' 0024\n',
          range: [[15, 0], [15, 4]]
        }, {
          kind: 'addition',
          string: '+0025\n',
          range: [[16, 0], [16, 4]]
        }, {
          kind: 'nonewline',
          string: '\\ No newline at end of file\n',
          range: [[17, 0], [17, 26]]
        }]
      });
    });
    it('marks ranges for each change region on the correct marker layer', () => {
      let {
        patch,
        buffer: originalBuffer
      } = buildPatchFixture();
      patch.buildStagePatchForLines(originalBuffer, stagePatchBuffer, new Set([1, 5, 15, 16, 17, 25]));
      let layerRanges = [lib_models_patch_hunk.layerName, lib_models_patch_region.Unchanged.layerName, lib_models_patch_region.Addition.layerName, lib_models_patch_region.Deletion.layerName, lib_models_patch_region.NoNewline.layerName].reduce((obj, layerName) => {
        obj[layerName] = stagePatchBuffer.findMarkers(layerName, {}).map(marker => marker.getRange().serialize());
        return obj;
      }, {});
      spec_helpers.assert.deepEqual(layerRanges, {
        hunk: [[[0, 0], [4, 4]], [[5, 0], [14, 4]], [[15, 0], [17, 26]]],
        unchanged: [[[0, 0], [0, 4]], [[2, 0], [2, 4]], [[4, 0], [4, 4]], [[5, 0], [10, 4]], [[14, 0], [14, 4]], [[15, 0], [15, 4]]],
        addition: [[[3, 0], [3, 4]], [[13, 0], [13, 4]], [[16, 0], [16, 4]]],
        deletion: [[[1, 0], [1, 4]], [[11, 0], [12, 4]]],
        nonewline: [[[17, 0], [17, 26]]]
      });
    });
    it('returns a modification patch if original patch is a deletion', () => {
      let buffer = new atom.TextBuffer({
        text: 'line-0\nline-1\nline-2\nline-3\nline-4\nline-5\n'
      });
      let layers = buildLayers(buffer);
      let hunks = [new lib_models_patch_hunk({
        oldStartRow: 1,
        oldRowCount: 5,
        newStartRow: 1,
        newRowCount: 0,
        sectionHeading: 'zero',
        marker: markRange(layers.hunk, 0, 5),
        regions: [new lib_models_patch_region.Deletion(markRange(layers.deletion, 0, 5))]
      })];
      let marker = markRange(layers.patch, 0, 5);
      let patch = new lib_models_patch_patch.default({
        status: 'deleted',
        hunks,
        marker
      });
      let stagedPatch = patch.buildStagePatchForLines(buffer, stagePatchBuffer, new Set([1, 3, 4]));
      spec_helpers.assert.strictEqual(stagedPatch.getStatus(), 'modified');
      spec_helpers.assertInPatch(stagedPatch, stagePatchBuffer.buffer).hunks({
        startRow: 0,
        endRow: 5,
        header: '@@ -1,5 +1,3 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-0\n',
          range: [[0, 0], [0, 6]]
        }, {
          kind: 'deletion',
          string: '-line-1\n',
          range: [[1, 0], [1, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-2\n',
          range: [[2, 0], [2, 6]]
        }, {
          kind: 'deletion',
          string: '-line-3\n-line-4\n',
          range: [[3, 0], [4, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-5\n',
          range: [[5, 0], [5, 6]]
        }]
      });
    });
    it('returns an deletion when staging an entire deletion patch', () => {
      let buffer = new atom.TextBuffer({
        text: '0000\n0001\n0002\n'
      });
      let layers = buildLayers(buffer);
      let hunks = [partialHunk({
        oldStartRow: 1,
        oldRowCount: 3,
        newStartRow: 1,
        newRowCount: 0,
        marker: markRange(layers.hunk, 0, 2),
        regions: [new lib_models_patch_region.Deletion(markRange(layers.deletion, 0, 2))]
      })];
      let marker = markRange(layers.patch, 0, 2);
      let patch = new lib_models_patch_patch.default({
        status: 'deleted',
        hunks,
        marker
      });
      let stagePatch0 = patch.buildStagePatchForLines(buffer, stagePatchBuffer, new Set([0, 1, 2]));
      spec_helpers.assert.strictEqual(stagePatch0.getStatus(), 'deleted');
    });
    it('returns a nullPatch as a nullPatch', () => {
      let nullPatch = lib_models_patch_patch.default.createNull();
      spec_helpers.assert.strictEqual(nullPatch.buildStagePatchForLines(new atom.TextBuffer(), new lib_models_patch_patchBuffer(), new Set([1, 2, 3])), nullPatch);
    });
  });
  describe('unstage patch generation', () => {
    let unstagePatchBuffer;
    beforeEach(() => {
      unstagePatchBuffer = new lib_models_patch_patchBuffer();
    });
    it('creates a patch that updates the index to unapply selected lines from a single hunk', () => {
      let {
        patch,
        buffer: originalBuffer
      } = buildPatchFixture();
      let unstagePatch = patch.buildUnstagePatchForLines(originalBuffer, unstagePatchBuffer, new Set([8, 12, 13]));
      spec_helpers.assert.strictEqual(unstagePatchBuffer.buffer.getText(),
      // 0   1     2     3     4     5     6     7     8
      '0007\n0008\n0009\n0010\n0011\n0012\n0013\n0017\n0018\n');
      spec_helpers.assertInPatch(unstagePatch, unstagePatchBuffer.buffer).hunks({
        startRow: 0,
        endRow: 8,
        header: '@@ -13,7 +13,8 @@',
        regions: [{
          kind: 'unchanged',
          string: ' 0007\n',
          range: [[0, 0], [0, 4]]
        }, {
          kind: 'deletion',
          string: '-0008\n',
          range: [[1, 0], [1, 4]]
        }, {
          kind: 'unchanged',
          string: ' 0009\n 0010\n 0011\n',
          range: [[2, 0], [4, 4]]
        }, {
          kind: 'addition',
          string: '+0012\n+0013\n',
          range: [[5, 0], [6, 4]]
        }, {
          kind: 'unchanged',
          string: ' 0017\n 0018\n',
          range: [[7, 0], [8, 4]]
        }]
      });
    });
    it('creates a patch that updates the index to unapply lines from several hunks', () => {
      let {
        patch,
        buffer: originalBuffer
      } = buildPatchFixture();
      let unstagePatch = patch.buildUnstagePatchForLines(originalBuffer, unstagePatchBuffer, new Set([1, 4, 5, 16, 17, 20, 25]));
      spec_helpers.assert.strictEqual(unstagePatchBuffer.buffer.getText(),
      // 0   1     2     3     4     5
      '0000\n0001\n0003\n0004\n0005\n0006\n' +
      // 6   7     8     9     10    11    12    13
      '0007\n0008\n0009\n0010\n0011\n0016\n0017\n0018\n' +
      // 14  15    16
      '0019\n0020\n0023\n' +
      // 17  18    19
      '0024\n0025\n No newline at end of file\n');
      spec_helpers.assertInPatch(unstagePatch, unstagePatchBuffer.buffer).hunks({
        startRow: 0,
        endRow: 5,
        header: '@@ -3,5 +3,4 @@',
        regions: [{
          kind: 'unchanged',
          string: ' 0000\n',
          range: [[0, 0], [0, 4]]
        }, {
          kind: 'addition',
          string: '+0001\n',
          range: [[1, 0], [1, 4]]
        }, {
          kind: 'unchanged',
          string: ' 0003\n',
          range: [[2, 0], [2, 4]]
        }, {
          kind: 'deletion',
          string: '-0004\n-0005\n',
          range: [[3, 0], [4, 4]]
        }, {
          kind: 'unchanged',
          string: ' 0006\n',
          range: [[5, 0], [5, 4]]
        }]
      }, {
        startRow: 6,
        endRow: 13,
        header: '@@ -13,7 +12,7 @@',
        regions: [{
          kind: 'unchanged',
          string: ' 0007\n 0008\n 0009\n 0010\n 0011\n',
          range: [[6, 0], [10, 4]]
        }, {
          kind: 'addition',
          string: '+0016\n',
          range: [[11, 0], [11, 4]]
        }, {
          kind: 'deletion',
          string: '-0017\n',
          range: [[12, 0], [12, 4]]
        }, {
          kind: 'unchanged',
          string: ' 0018\n',
          range: [[13, 0], [13, 4]]
        }]
      }, {
        startRow: 14,
        endRow: 16,
        header: '@@ -25,3 +24,2 @@',
        regions: [{
          kind: 'unchanged',
          string: ' 0019\n',
          range: [[14, 0], [14, 4]]
        }, {
          kind: 'deletion',
          string: '-0020\n',
          range: [[15, 0], [15, 4]]
        }, {
          kind: 'unchanged',
          string: ' 0023\n',
          range: [[16, 0], [16, 4]]
        }]
      }, {
        startRow: 17,
        endRow: 19,
        header: '@@ -30,2 +28,1 @@',
        regions: [{
          kind: 'unchanged',
          string: ' 0024\n',
          range: [[17, 0], [17, 4]]
        }, {
          kind: 'deletion',
          string: '-0025\n',
          range: [[18, 0], [18, 4]]
        }, {
          kind: 'nonewline',
          string: '\\ No newline at end of file\n',
          range: [[19, 0], [19, 26]]
        }]
      });
    });
    it('marks ranges for each change region on the correct marker layer', () => {
      let {
        patch,
        buffer: originalBuffer
      } = buildPatchFixture();
      patch.buildUnstagePatchForLines(originalBuffer, unstagePatchBuffer, new Set([1, 4, 5, 16, 17, 20, 25]));
      let layerRanges = [lib_models_patch_hunk.layerName, lib_models_patch_region.Unchanged.layerName, lib_models_patch_region.Addition.layerName, lib_models_patch_region.Deletion.layerName, lib_models_patch_region.NoNewline.layerName].reduce((obj, layerName) => {
        obj[layerName] = unstagePatchBuffer.findMarkers(layerName, {}).map(marker => marker.getRange().serialize());
        return obj;
      }, {});
      spec_helpers.assert.deepEqual(layerRanges, {
        hunk: [[[0, 0], [5, 4]], [[6, 0], [13, 4]], [[14, 0], [16, 4]], [[17, 0], [19, 26]]],
        unchanged: [[[0, 0], [0, 4]], [[2, 0], [2, 4]], [[5, 0], [5, 4]], [[6, 0], [10, 4]], [[13, 0], [13, 4]], [[14, 0], [14, 4]], [[16, 0], [16, 4]], [[17, 0], [17, 4]]],
        addition: [[[1, 0], [1, 4]], [[11, 0], [11, 4]]],
        deletion: [[[3, 0], [4, 4]], [[12, 0], [12, 4]], [[15, 0], [15, 4]], [[18, 0], [18, 4]]],
        nonewline: [[[19, 0], [19, 26]]]
      });
    });
    it('returns a modification if original patch is an addition', () => {
      let buffer = new atom.TextBuffer({
        text: '0000\n0001\n0002\n'
      });
      let layers = buildLayers(buffer);
      let hunks = [partialHunk({
        oldStartRow: 1,
        oldRowCount: 0,
        newStartRow: 1,
        newRowCount: 3,
        marker: markRange(layers.hunk, 0, 2),
        regions: [new lib_models_patch_region.Addition(markRange(layers.addition, 0, 2))]
      })];
      let marker = markRange(layers.patch, 0, 2);
      let patch = new lib_models_patch_patch.default({
        status: 'added',
        hunks,
        marker
      });
      let unstagePatch = patch.buildUnstagePatchForLines(buffer, unstagePatchBuffer, new Set([1, 2]));
      spec_helpers.assert.strictEqual(unstagePatch.getStatus(), 'modified');
      spec_helpers.assert.strictEqual(unstagePatchBuffer.buffer.getText(), '0000\n0001\n0002\n');
      spec_helpers.assertInPatch(unstagePatch, unstagePatchBuffer.buffer).hunks({
        startRow: 0,
        endRow: 2,
        header: '@@ -1,3 +1,1 @@',
        regions: [{
          kind: 'unchanged',
          string: ' 0000\n',
          range: [[0, 0], [0, 4]]
        }, {
          kind: 'deletion',
          string: '-0001\n-0002\n',
          range: [[1, 0], [2, 4]]
        }]
      });
    });
    it('returns a deletion when unstaging an entire addition patch', () => {
      let buffer = new atom.TextBuffer({
        text: '0000\n0001\n0002\n'
      });
      let layers = buildLayers(buffer);
      let hunks = [partialHunk({
        oldStartRow: 1,
        oldRowCount: 0,
        newStartRow: 1,
        newRowCount: 3,
        marker: markRange(layers.hunk, 0, 2),
        regions: [new lib_models_patch_region.Addition(markRange(layers.addition, 0, 2))]
      })];
      let marker = markRange(layers.patch, 0, 2);
      let patch = new lib_models_patch_patch.default({
        status: 'added',
        hunks,
        marker
      });
      let unstagePatch = patch.buildUnstagePatchForLines(buffer, unstagePatchBuffer, new Set([0, 1, 2]));
      spec_helpers.assert.strictEqual(unstagePatch.getStatus(), 'deleted');
    });
    it('returns an addition when unstaging a deletion', () => {
      let buffer = new atom.TextBuffer({
        text: '0000\n0001\n0002\n'
      });
      let layers = buildLayers(buffer);
      let hunks = [partialHunk({
        oldStartRow: 1,
        oldRowCount: 0,
        newStartRow: 1,
        newRowCount: 3,
        marker: markRange(layers.hunk, 0, 2),
        regions: [new lib_models_patch_region.Addition(markRange(layers.addition, 0, 2))]
      })];
      let marker = markRange(layers.patch, 0, 2);
      let patch = new lib_models_patch_patch.default({
        status: 'deleted',
        hunks,
        marker
      });
      let unstagePatch = patch.buildUnstagePatchForLines(buffer, unstagePatchBuffer, new Set([0, 1, 2]));
      spec_helpers.assert.strictEqual(unstagePatch.getStatus(), 'added');
    });
    it('returns a nullPatch as a nullPatch', () => {
      let nullPatch = lib_models_patch_patch.default.createNull();
      spec_helpers.assert.strictEqual(nullPatch.buildUnstagePatchForLines(new atom.TextBuffer(), new lib_models_patch_patchBuffer(), new Set([1, 2, 3])), nullPatch);
    });
  });
  describe('getFirstChangeRange', () => {
    it('accesses the range of the first change from the first hunk', () => {
      let {
        patch
      } = buildPatchFixture();
      spec_helpers.assert.deepEqual(patch.getFirstChangeRange().serialize(), [[1, 0], [1, Infinity]]);
    });
    it('returns the origin if the first hunk is empty', () => {
      let buffer = new atom.TextBuffer({
        text: ''
      });
      let layers = buildLayers(buffer);
      let hunks = [partialHunk({
        oldStartRow: 1,
        oldRowCount: 0,
        newStartRow: 1,
        newRowCount: 0,
        marker: markRange(layers.hunk, 0),
        regions: []
      })];
      let marker = markRange(layers.patch, 0);
      let patch = new lib_models_patch_patch.default({
        status: 'modified',
        hunks,
        marker
      });
      spec_helpers.assert.deepEqual(patch.getFirstChangeRange().serialize(), [[0, 0], [0, 0]]);
    });
    it('returns the origin if the patch is empty', () => {
      let buffer = new atom.TextBuffer({
        text: ''
      });
      let layers = buildLayers(buffer);
      let marker = markRange(layers.patch, 0);
      let patch = new lib_models_patch_patch.default({
        status: 'modified',
        hunks: [],
        marker
      });
      spec_helpers.assert.deepEqual(patch.getFirstChangeRange().serialize(), [[0, 0], [0, 0]]);
    });
  });
  it('prints itself as an apply-ready string', () => {
    let buffer = buildBuffer(10);
    let layers = buildLayers(buffer);
    let hunk0 = new lib_models_patch_hunk({
      oldStartRow: 0,
      newStartRow: 0,
      oldRowCount: 2,
      newRowCount: 3,
      sectionHeading: 'zero',
      marker: markRange(layers.hunk, 0, 2),
      regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 0)), new lib_models_patch_region.Addition(markRange(layers.addition, 1)), new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 2))]
    });
    let hunk1 = new lib_models_patch_hunk({
      oldStartRow: 5,
      newStartRow: 6,
      oldRowCount: 4,
      newRowCount: 2,
      sectionHeading: 'one',
      marker: markRange(layers.hunk, 6, 9),
      regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 6)), new lib_models_patch_region.Deletion(markRange(layers.deletion, 7, 8)), new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 9))]
    });
    let marker = markRange(layers.patch, 0, 9);
    let p = new lib_models_patch_patch.default({
      status: 'modified',
      hunks: [hunk0, hunk1],
      marker
    });
    spec_helpers.assert.strictEqual(p.toStringIn(buffer), ['@@ -0,2 +0,3 @@\n', ' 0000\n', '+0001\n', ' 0002\n', '@@ -5,4 +6,2 @@\n', ' 0006\n', '-0007\n', '-0008\n', ' 0009\n'].join(''));
  });
  it('correctly handles blank lines in added, removed, and unchanged regions', () => {
    let buffer = new atom.TextBuffer({
      text: '\n\n\n\n\n\n'
    });
    let layers = buildLayers(buffer);
    let hunk = new lib_models_patch_hunk({
      oldStartRow: 1,
      oldRowCount: 5,
      newStartRow: 1,
      newRowCount: 5,
      sectionHeading: 'only',
      marker: markRange(layers.hunk, 0, 5),
      regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 0, 1)), new lib_models_patch_region.Addition(markRange(layers.addition, 1, 2)), new lib_models_patch_region.Deletion(markRange(layers.deletion, 3, 4)), new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 5))]
    });
    let marker = markRange(layers.patch, 0, 5);
    let p = new lib_models_patch_patch.default({
      status: 'modified',
      hunks: [hunk],
      marker
    });
    spec_helpers.assert.strictEqual(p.toStringIn(buffer), ['@@ -1,5 +1,5 @@\n', ' \n', ' \n', '+\n', '+\n', '-\n', '-\n', ' \n'].join(''));
  });
  it('has a stubbed nullPatch counterpart', () => {
    let nullPatch = lib_models_patch_patch.default.createNull();
    spec_helpers.assert.isNull(nullPatch.getStatus());
    spec_helpers.assert.deepEqual(nullPatch.getMarker().getRange().serialize(), [[0, 0], [0, 0]]);
    spec_helpers.assert.deepEqual(nullPatch.getRange().serialize(), [[0, 0], [0, 0]]);
    spec_helpers.assert.deepEqual(nullPatch.getStartRange().serialize(), [[0, 0], [0, 0]]);
    spec_helpers.assert.deepEqual(nullPatch.getHunks(), []);
    spec_helpers.assert.strictEqual(nullPatch.getChangedLineCount(), 0);
    spec_helpers.assert.isFalse(nullPatch.containsRow(0));
    spec_helpers.assert.strictEqual(nullPatch.getMaxLineNumberWidth(), 0);
    spec_helpers.assert.deepEqual(nullPatch.getFirstChangeRange().serialize(), [[0, 0], [0, 0]]);
    spec_helpers.assert.strictEqual(nullPatch.toStringIn(new atom.TextBuffer()), '');
    spec_helpers.assert.isFalse(nullPatch.isPresent());
    spec_helpers.assert.lengthOf(nullPatch.getStartingMarkers(), 0);
    spec_helpers.assert.lengthOf(nullPatch.getEndingMarkers(), 0);
  });
});
function buildBuffer(lines, noNewline = false) {
  let buffer = new atom.TextBuffer();
  for (let i = 0; i < lines; i++) {
    let iStr = i.toString(10);
    let padding = '';
    for (let p = iStr.length; p < 4; p++) {
      padding += '0';
    }
    buffer.append(padding);
    buffer.append(iStr);
    buffer.append('\n');
  }
  if (noNewline) {
    buffer.append(' No newline at end of file\n');
  }
  return buffer;
}
function buildLayers(buffer) {
  return {
    patch: buffer.addMarkerLayer(),
    hunk: buffer.addMarkerLayer(),
    unchanged: buffer.addMarkerLayer(),
    addition: buffer.addMarkerLayer(),
    deletion: buffer.addMarkerLayer(),
    noNewline: buffer.addMarkerLayer()
  };
}
function markRange(buffer, start, end = start) {
  return buffer.markRange([[start, 0], [end, Infinity]]);
}
/**
 * A hunk built from only the fields a test cares about; real callers (the
 * patch builder) always supply them all.
 */
function partialHunk(options) {
  return new lib_models_patch_hunk(options);
}
function buildPatchFixture() {
  let buffer = buildBuffer(26, true);
  buffer.append('\n\n\n\n\n\n');
  let layers = buildLayers(buffer);
  let hunks = [new lib_models_patch_hunk({
    oldStartRow: 3,
    oldRowCount: 4,
    newStartRow: 3,
    newRowCount: 5,
    sectionHeading: 'zero',
    marker: markRange(layers.hunk, 0, 6),
    regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 0)), new lib_models_patch_region.Deletion(markRange(layers.deletion, 1, 2)), new lib_models_patch_region.Addition(markRange(layers.addition, 3, 5)), new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 6))]
  }), new lib_models_patch_hunk({
    oldStartRow: 12,
    oldRowCount: 9,
    newStartRow: 13,
    newRowCount: 7,
    sectionHeading: 'one',
    marker: markRange(layers.hunk, 7, 18),
    regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 7)), new lib_models_patch_region.Addition(markRange(layers.addition, 8, 9)), new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 10, 11)), new lib_models_patch_region.Deletion(markRange(layers.deletion, 12, 16)), new lib_models_patch_region.Addition(markRange(layers.addition, 17, 17)), new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 18))]
  }), new lib_models_patch_hunk({
    oldStartRow: 26,
    oldRowCount: 4,
    newStartRow: 25,
    newRowCount: 3,
    sectionHeading: 'two',
    marker: markRange(layers.hunk, 19, 23),
    regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 19)), new lib_models_patch_region.Addition(markRange(layers.addition, 20)), new lib_models_patch_region.Deletion(markRange(layers.deletion, 21, 22)), new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 23))]
  }), new lib_models_patch_hunk({
    oldStartRow: 32,
    oldRowCount: 1,
    newStartRow: 30,
    newRowCount: 2,
    sectionHeading: 'three',
    marker: markRange(layers.hunk, 24, 26),
    regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 24)), new lib_models_patch_region.Addition(markRange(layers.addition, 25)), new lib_models_patch_region.NoNewline(markRange(layers.noNewline, 26))]
  })];
  let marker = markRange(layers.patch, 0, 26);
  return {
    patch: new lib_models_patch_patch.default({
      status: 'modified',
      hunks,
      marker
    }),
    buffer,
    layers,
    marker
  };
}
