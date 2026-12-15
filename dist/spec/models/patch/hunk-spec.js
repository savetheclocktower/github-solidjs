'use strict';

var atom = require('atom');
var lib_models_patch_hunk = require('../../../lib/models/patch/hunk.js');
var lib_models_patch_region = require('../../../lib/models/patch/region.js');
var spec_helpers = require('../../helpers.js');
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

describe('Hunk', () => {
  let buffer = new atom.TextBuffer({
    text: '0000\n0001\n0002\n0003\n0004\n0005\n0006\n0007\n0008\n0009\n' + '0010\n0011\n0012\n0013\n0014\n0015\n0016\n0017\n0018\n0019\n'
  });
  let attrs = {
    oldStartRow: 0,
    newStartRow: 0,
    oldRowCount: 0,
    newRowCount: 0,
    sectionHeading: 'sectionHeading',
    marker: buffer.markRange([[1, 0], [10, 4]]),
    regions: [new lib_models_patch_region.Addition(buffer.markRange([[1, 0], [2, 4]])), new lib_models_patch_region.Deletion(buffer.markRange([[3, 0], [4, 4]])), new lib_models_patch_region.Deletion(buffer.markRange([[5, 0], [6, 4]])), new lib_models_patch_region.Unchanged(buffer.markRange([[7, 0], [10, 4]]))]
  };
  it('has some basic accessors', () => {
    let h = new lib_models_patch_hunk({
      oldStartRow: 0,
      newStartRow: 1,
      oldRowCount: 2,
      newRowCount: 3,
      sectionHeading: 'sectionHeading',
      marker: buffer.markRange([[0, 0], [10, 4]]),
      regions: [new lib_models_patch_region.Addition(buffer.markRange([[1, 0], [2, 4]])), new lib_models_patch_region.Deletion(buffer.markRange([[3, 0], [4, 4]])), new lib_models_patch_region.Deletion(buffer.markRange([[5, 0], [6, 4]])), new lib_models_patch_region.Unchanged(buffer.markRange([[7, 0], [10, 4]]))]
    });
    spec_helpers.assert.strictEqual(h.getOldStartRow(), 0);
    spec_helpers.assert.strictEqual(h.getNewStartRow(), 1);
    spec_helpers.assert.strictEqual(h.getOldRowCount(), 2);
    spec_helpers.assert.strictEqual(h.getNewRowCount(), 3);
    spec_helpers.assert.strictEqual(h.getSectionHeading(), 'sectionHeading');
    spec_helpers.assert.deepEqual(h.getRange().serialize(), [[0, 0], [10, 4]]);
    spec_helpers.assert.strictEqual(h.bufferRowCount(), 11);
    spec_helpers.assert.lengthOf(h.getChanges(), 3);
    spec_helpers.assert.lengthOf(h.getRegions(), 4);
  });
  it('generates a patch section header', () => {
    let h = new lib_models_patch_hunk({
      ...attrs,
      oldStartRow: 0,
      newStartRow: 1,
      oldRowCount: 2,
      newRowCount: 3
    });
    spec_helpers.assert.strictEqual(h.getHeader(), '@@ -0,2 +1,3 @@');
  });
  it('returns a set of covered buffer rows', () => {
    let h = new lib_models_patch_hunk({
      ...attrs,
      marker: buffer.markRange([[6, 0], [10, 60]])
    });
    spec_helpers.assert.sameMembers(Array.from(h.getBufferRows()), [6, 7, 8, 9, 10]);
  });
  it('determines if a buffer row is part of this hunk', () => {
    let h = new lib_models_patch_hunk({
      ...attrs,
      marker: buffer.markRange([[3, 0], [5, 4]])
    });
    spec_helpers.assert.isFalse(h.includesBufferRow(2));
    spec_helpers.assert.isTrue(h.includesBufferRow(3));
    spec_helpers.assert.isTrue(h.includesBufferRow(4));
    spec_helpers.assert.isTrue(h.includesBufferRow(5));
    spec_helpers.assert.isFalse(h.includesBufferRow(6));
  });
  it('computes the old file row for a buffer row', () => {
    let h = new lib_models_patch_hunk({
      ...attrs,
      oldStartRow: 10,
      oldRowCount: 6,
      newStartRow: 20,
      newRowCount: 7,
      marker: buffer.markRange([[2, 0], [12, 4]]),
      regions: [new lib_models_patch_region.Unchanged(buffer.markRange([[2, 0], [2, 4]])), new lib_models_patch_region.Addition(buffer.markRange([[3, 0], [5, 4]])), new lib_models_patch_region.Unchanged(buffer.markRange([[6, 0], [6, 4]])), new lib_models_patch_region.Deletion(buffer.markRange([[7, 0], [9, 4]])), new lib_models_patch_region.Unchanged(buffer.markRange([[10, 0], [10, 4]])), new lib_models_patch_region.Addition(buffer.markRange([[11, 0], [11, 4]])), new lib_models_patch_region.NoNewline(buffer.markRange([[12, 0], [12, 4]]))]
    });
    spec_helpers.assert.strictEqual(h.getOldRowAt(2), 10);
    spec_helpers.assert.isNull(h.getOldRowAt(3));
    spec_helpers.assert.isNull(h.getOldRowAt(4));
    spec_helpers.assert.isNull(h.getOldRowAt(5));
    spec_helpers.assert.strictEqual(h.getOldRowAt(6), 11);
    spec_helpers.assert.strictEqual(h.getOldRowAt(7), 12);
    spec_helpers.assert.strictEqual(h.getOldRowAt(8), 13);
    spec_helpers.assert.strictEqual(h.getOldRowAt(9), 14);
    spec_helpers.assert.strictEqual(h.getOldRowAt(10), 15);
    spec_helpers.assert.isNull(h.getOldRowAt(11));
    spec_helpers.assert.isNull(h.getOldRowAt(12));
    spec_helpers.assert.isNull(h.getOldRowAt(13));
  });
  it('computes the new file row for a buffer row', () => {
    let h = new lib_models_patch_hunk({
      ...attrs,
      oldStartRow: 10,
      oldRowCount: 6,
      newStartRow: 20,
      newRowCount: 7,
      marker: buffer.markRange([[2, 0], [12, 4]]),
      regions: [new lib_models_patch_region.Unchanged(buffer.markRange([[2, 0], [2, 4]])), new lib_models_patch_region.Addition(buffer.markRange([[3, 0], [5, 4]])), new lib_models_patch_region.Unchanged(buffer.markRange([[6, 0], [6, 4]])), new lib_models_patch_region.Deletion(buffer.markRange([[7, 0], [9, 4]])), new lib_models_patch_region.Unchanged(buffer.markRange([[10, 0], [10, 4]])), new lib_models_patch_region.Addition(buffer.markRange([[11, 0], [11, 4]])), new lib_models_patch_region.NoNewline(buffer.markRange([[12, 0], [12, 4]]))]
    });
    spec_helpers.assert.strictEqual(h.getNewRowAt(2), 20);
    spec_helpers.assert.strictEqual(h.getNewRowAt(3), 21);
    spec_helpers.assert.strictEqual(h.getNewRowAt(4), 22);
    spec_helpers.assert.strictEqual(h.getNewRowAt(5), 23);
    spec_helpers.assert.strictEqual(h.getNewRowAt(6), 24);
    spec_helpers.assert.isNull(h.getNewRowAt(7));
    spec_helpers.assert.isNull(h.getNewRowAt(8));
    spec_helpers.assert.isNull(h.getNewRowAt(9));
    spec_helpers.assert.strictEqual(h.getNewRowAt(10), 25);
    spec_helpers.assert.strictEqual(h.getNewRowAt(11), 26);
    spec_helpers.assert.isNull(h.getNewRowAt(12));
    spec_helpers.assert.isNull(h.getNewRowAt(13));
  });
  it('computes the total number of changed lines', () => {
    let h0 = new lib_models_patch_hunk({
      ...attrs,
      regions: [new lib_models_patch_region.Unchanged(buffer.markRange([[1, 0], [1, 4]])), new lib_models_patch_region.Addition(buffer.markRange([[2, 0], [4, 4]])), new lib_models_patch_region.Unchanged(buffer.markRange([[5, 0], [5, 4]])), new lib_models_patch_region.Addition(buffer.markRange([[6, 0], [6, 4]])), new lib_models_patch_region.Deletion(buffer.markRange([[7, 0], [10, 4]])), new lib_models_patch_region.Unchanged(buffer.markRange([[11, 0], [11, 4]])), new lib_models_patch_region.NoNewline(buffer.markRange([[12, 0], [12, 4]]))]
    });
    spec_helpers.assert.strictEqual(h0.changedLineCount(), 8);
    let h1 = new lib_models_patch_hunk({
      ...attrs,
      regions: []
    });
    spec_helpers.assert.strictEqual(h1.changedLineCount(), 0);
  });
  it('determines the maximum number of digits necessary to represent a diff line number', () => {
    let h0 = new lib_models_patch_hunk({
      ...attrs,
      oldStartRow: 200,
      oldRowCount: 10,
      newStartRow: 999,
      newRowCount: 1
    });
    spec_helpers.assert.strictEqual(h0.getMaxLineNumberWidth(), 4);
    let h1 = new lib_models_patch_hunk({
      ...attrs,
      oldStartRow: 5000,
      oldRowCount: 10,
      newStartRow: 20000,
      newRowCount: 20
    });
    spec_helpers.assert.strictEqual(h1.getMaxLineNumberWidth(), 5);
  });
  it('updates markers from a marker map', () => {
    let oMarker = buffer.markRange([[0, 0], [10, 4]]);
    let h = new lib_models_patch_hunk({
      oldStartRow: 0,
      newStartRow: 1,
      oldRowCount: 2,
      newRowCount: 3,
      sectionHeading: 'sectionHeading',
      marker: oMarker,
      regions: [new lib_models_patch_region.Addition(buffer.markRange([[1, 0], [2, 4]])), new lib_models_patch_region.Deletion(buffer.markRange([[3, 0], [4, 4]])), new lib_models_patch_region.Deletion(buffer.markRange([[5, 0], [6, 4]])), new lib_models_patch_region.Unchanged(buffer.markRange([[7, 0], [10, 4]]))]
    });
    h.updateMarkers(new Map());
    spec_helpers.assert.strictEqual(h.getMarker(), oMarker);
    let regionUpdateMaps = h.getRegions().map(r => spyOn(r, 'updateMarkers').andCallThrough());
    let layer = buffer.addMarkerLayer();
    let nMarker = layer.markRange([[0, 0], [10, 4]]);
    let map = new Map([[oMarker, nMarker]]);
    h.updateMarkers(map);
    spec_helpers.assert.strictEqual(h.getMarker(), nMarker);
    spec_helpers.assert.isTrue(regionUpdateMaps.every(spy => spec_helpers.calledWith(spy, map)));
  });
  it('destroys all of its markers', () => {
    let h = new lib_models_patch_hunk({
      oldStartRow: 0,
      newStartRow: 1,
      oldRowCount: 2,
      newRowCount: 3,
      sectionHeading: 'sectionHeading',
      marker: buffer.markRange([[0, 0], [10, 4]]),
      regions: [new lib_models_patch_region.Addition(buffer.markRange([[1, 0], [2, 4]])), new lib_models_patch_region.Deletion(buffer.markRange([[3, 0], [4, 4]])), new lib_models_patch_region.Deletion(buffer.markRange([[5, 0], [6, 4]])), new lib_models_patch_region.Unchanged(buffer.markRange([[7, 0], [10, 4]]))]
    });
    let allMarkers = [h.getMarker(), ...h.getRegions().map(r => r.getMarker())];
    spec_helpers.assert.isFalse(allMarkers.some(m => m.isDestroyed()));
    h.destroyMarkers();
    spec_helpers.assert.isTrue(allMarkers.every(m => m.isDestroyed()));
  });
  describe('toStringIn()', () => {
    it('prints its header', () => {
      let h = new lib_models_patch_hunk({
        ...attrs,
        oldStartRow: 0,
        newStartRow: 1,
        oldRowCount: 2,
        newRowCount: 3
      });
      spec_helpers.assert.match(h.toStringIn(new atom.TextBuffer()), /^@@ -0,2 \+1,3 @@/);
    });
    it('renders changed and unchanged lines with the appropriate origin characters', () => {
      let nBuffer = new atom.TextBuffer({
        text: '0000\n0111\n0222\n0333\n0444\n0555\n0666\n0777\n0888\n0999\n' + '1000\n1111\n1222\n' + ' No newline at end of file\n'
      });
      let h = new lib_models_patch_hunk({
        ...attrs,
        oldStartRow: 1,
        newStartRow: 1,
        oldRowCount: 6,
        newRowCount: 6,
        marker: nBuffer.markRange([[1, 0], [13, 26]]),
        regions: [new lib_models_patch_region.Unchanged(nBuffer.markRange([[1, 0], [1, 4]])), new lib_models_patch_region.Addition(nBuffer.markRange([[2, 0], [3, 4]])), new lib_models_patch_region.Unchanged(nBuffer.markRange([[4, 0], [4, 4]])), new lib_models_patch_region.Deletion(nBuffer.markRange([[5, 0], [5, 4]])), new lib_models_patch_region.Unchanged(nBuffer.markRange([[6, 0], [6, 4]])), new lib_models_patch_region.Addition(nBuffer.markRange([[7, 0], [7, 4]])), new lib_models_patch_region.Deletion(nBuffer.markRange([[8, 0], [9, 4]])), new lib_models_patch_region.Addition(nBuffer.markRange([[10, 0], [10, 4]])), new lib_models_patch_region.Unchanged(nBuffer.markRange([[11, 0], [12, 4]])), new lib_models_patch_region.NoNewline(nBuffer.markRange([[13, 0], [13, 26]]))]
      });
      spec_helpers.assert.strictEqual(h.toStringIn(nBuffer), ['@@ -1,6 +1,6 @@\n', ' 0111\n', '+0222\n', '+0333\n', ' 0444\n', '-0555\n', ' 0666\n', '+0777\n', '-0888\n', '-0999\n', '+1000\n', ' 1111\n', ' 1222\n', '\\ No newline at end of file\n'].join(''));
    });
    it('renders a hunk without a nonewline', () => {
      let nBuffer = new atom.TextBuffer({
        text: '0000\n1111\n2222\n3333\n4444\n'
      });
      let h = new lib_models_patch_hunk({
        ...attrs,
        oldStartRow: 1,
        newStartRow: 1,
        oldRowCount: 1,
        newRowCount: 1,
        marker: nBuffer.markRange([[0, 0], [3, 4]]),
        regions: [new lib_models_patch_region.Unchanged(nBuffer.markRange([[0, 0], [0, 4]])), new lib_models_patch_region.Addition(nBuffer.markRange([[1, 0], [1, 4]])), new lib_models_patch_region.Deletion(nBuffer.markRange([[2, 0], [2, 4]])), new lib_models_patch_region.Unchanged(nBuffer.markRange([[3, 0], [3, 4]]))]
      });
      spec_helpers.assert.strictEqual(h.toStringIn(nBuffer), ['@@ -1,1 +1,1 @@\n', ' 0000\n', '+1111\n', '-2222\n', ' 3333\n'].join(''));
    });
  });
});
