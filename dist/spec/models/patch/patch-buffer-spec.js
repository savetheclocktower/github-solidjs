'use strict';

var lib_models_patch_patchBuffer = require('../../../lib/models/patch/patch-buffer.js');
var spec_helpers = require('../../helpers.js');
require('atom');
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
require('../../../lib/models/patch/patch.js');
require('../../../lib/models/patch/hunk.js');
require('../../../lib/models/patch/region.js');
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

describe('PatchBuffer', () => {
  let patchBuffer;
  beforeEach(() => {
    patchBuffer = new lib_models_patch_patchBuffer();
    patchBuffer.getBuffer().setText(TEXT);
  });
  it('has simple accessors', () => {
    spec_helpers.assert.strictEqual(patchBuffer.getBuffer().getText(), TEXT);
    spec_helpers.assert.deepEqual(patchBuffer.getInsertionPoint().serialize(), [10, 0]);
    spec_helpers.assert.isDefined(patchBuffer.getLayer('patch'));
  });
  it('creates and finds markers on specified layers', () => {
    let patchMarker = patchBuffer.markRange('patch', [[1, 0], [2, 4]]);
    let hunkMarker = patchBuffer.markRange('hunk', [[2, 0], [3, 4]]);
    spec_helpers.assert.sameDeepMembers(patchBuffer.findMarkers('patch', {}), [patchMarker]);
    spec_helpers.assert.sameDeepMembers(patchBuffer.findMarkers('hunk', {}), [hunkMarker]);
    spec_helpers.assert.sameDeepMembers(patchBuffer.findAllMarkers({}), [patchMarker, hunkMarker]);
  });
  it('clears markers from all layers at once', () => {
    patchBuffer.markRange('patch', [[0, 0], [0, 4]]);
    patchBuffer.markPosition('hunk', [0, 1]);
    patchBuffer.clearAllLayers();
    spec_helpers.assert.lengthOf(patchBuffer.findMarkers('patch', {}), 0);
    spec_helpers.assert.lengthOf(patchBuffer.findMarkers('hunk', {}), 0);
  });
  describe('createSubBuffer', () => {
    it('creates a new PatchBuffer containing a subset of the original', () => {
      let m0 = patchBuffer.markRange('patch', [[1, 0], [3, 0]]); // before
      let m1 = patchBuffer.markRange('hunk', [[2, 0], [4, 2]]); // before, ending at the extraction point
      let m2 = patchBuffer.markRange('hunk', [[4, 2], [5, 0]]); // within
      let m3 = patchBuffer.markRange('patch', [[6, 0], [7, 1]]); // within
      let m4 = patchBuffer.markRange('hunk', [[7, 1], [9, 0]]); // after, starting at the extraction point
      let m5 = patchBuffer.markRange('patch', [[8, 0], [10, 0]]); // after
      let {
        patchBuffer: subPatchBuffer,
        markerMap
      } = patchBuffer.createSubBuffer([[4, 2], [7, 1]]);
      // Original PatchBuffer should not be modified
      spec_helpers.assert.strictEqual(patchBuffer.getBuffer().getText(), TEXT);
      spec_helpers.assert.deepEqual(patchBuffer.findMarkers('patch', {}).map(m => m.getRange().serialize()), [[[1, 0], [3, 0]], [[6, 0], [7, 1]], [[8, 0], [10, 0]]]);
      spec_helpers.assert.deepEqual(patchBuffer.findMarkers('hunk', {}).map(m => m.getRange().serialize()), [[[2, 0], [4, 2]], [[4, 2], [5, 0]], [[7, 1], [9, 0]]]);
      spec_helpers.assert.deepEqual(m0.getRange().serialize(), [[1, 0], [3, 0]]);
      spec_helpers.assert.deepEqual(m1.getRange().serialize(), [[2, 0], [4, 2]]);
      spec_helpers.assert.deepEqual(m2.getRange().serialize(), [[4, 2], [5, 0]]);
      spec_helpers.assert.deepEqual(m3.getRange().serialize(), [[6, 0], [7, 1]]);
      spec_helpers.assert.deepEqual(m4.getRange().serialize(), [[7, 1], [9, 0]]);
      spec_helpers.assert.deepEqual(m5.getRange().serialize(), [[8, 0], [10, 0]]);
      spec_helpers.assert.isFalse(markerMap.has(m0));
      spec_helpers.assert.isFalse(markerMap.has(m1));
      spec_helpers.assert.isFalse(markerMap.has(m4));
      spec_helpers.assert.isFalse(markerMap.has(m5));
      spec_helpers.assert.strictEqual(subPatchBuffer.getBuffer().getText(), spec_helpers.dedentJs`
        04
        0005
        0006
        0
      `);
      spec_helpers.assert.deepEqual(subPatchBuffer.findMarkers('hunk', {}).map(m => m.getRange().serialize()), [[[0, 0], [1, 0]]]);
      spec_helpers.assert.deepEqual(subPatchBuffer.findMarkers('patch', {}).map(m => m.getRange().serialize()), [[[2, 0], [3, 1]]]);
      spec_helpers.assert.deepEqual(markerMap.get(m2).getRange().serialize(), [[0, 0], [1, 0]]);
      spec_helpers.assert.deepEqual(markerMap.get(m3).getRange().serialize(), [[2, 0], [3, 1]]);
    });
    it('includes markers that cross into or across the chosen range', () => {
      patchBuffer.markRange('patch', [[0, 0], [4, 2]]); // before -> within
      patchBuffer.markRange('hunk', [[6, 1], [8, 0]]); // within -> after
      patchBuffer.markRange('addition', [[1, 0], [9, 4]]); // before -> after
      let {
        patchBuffer: subPatchBuffer
      } = patchBuffer.createSubBuffer([[3, 1], [7, 3]]);
      spec_helpers.assert.strictEqual(subPatchBuffer.getBuffer().getText(), spec_helpers.dedentJs`
        003
        0004
        0005
        0006
        000
      `);
      spec_helpers.assertMarkerRanges(subPatchBuffer.getLayer('patch'), [[0, 0], [1, 2]]);
      spec_helpers.assertMarkerRanges(subPatchBuffer.getLayer('hunk'), [[3, 1], [4, 3]]);
      spec_helpers.assertMarkerRanges(subPatchBuffer.getLayer('addition'), [[0, 0], [4, 3]]);
    });
  });
  describe('extractPatchBuffer', () => {
    it('extracts a subset of the buffer and layers as a new PatchBuffer', () => {
      let m0 = patchBuffer.markRange('patch', [[1, 0], [3, 0]]); // before
      let m1 = patchBuffer.markRange('hunk', [[2, 0], [4, 2]]); // before, ending at the extraction point
      let m2 = patchBuffer.markRange('hunk', [[4, 2], [5, 0]]); // within
      let m3 = patchBuffer.markRange('patch', [[6, 0], [7, 1]]); // within
      let m4 = patchBuffer.markRange('hunk', [[7, 1], [9, 0]]); // after, starting at the extraction point
      let m5 = patchBuffer.markRange('patch', [[8, 0], [10, 0]]); // after
      let {
        patchBuffer: subPatchBuffer,
        markerMap
      } = patchBuffer.extractPatchBuffer([[4, 2], [7, 1]]);
      spec_helpers.assert.strictEqual(patchBuffer.getBuffer().getText(), spec_helpers.dedentJs`
        0000
        0001
        0002
        0003
        00007
        0008
        0009

      `);
      spec_helpers.assert.deepEqual(patchBuffer.findMarkers('patch', {}).map(m => m.getRange().serialize()), [[[1, 0], [3, 0]], [[5, 0], [7, 0]]]);
      spec_helpers.assert.deepEqual(patchBuffer.findMarkers('hunk', {}).map(m => m.getRange().serialize()), [[[2, 0], [4, 2]], [[4, 2], [6, 0]]]);
      spec_helpers.assert.deepEqual(m0.getRange().serialize(), [[1, 0], [3, 0]]);
      spec_helpers.assert.deepEqual(m1.getRange().serialize(), [[2, 0], [4, 2]]);
      spec_helpers.assert.isTrue(m2.isDestroyed());
      spec_helpers.assert.isTrue(m3.isDestroyed());
      spec_helpers.assert.deepEqual(m4.getRange().serialize(), [[4, 2], [6, 0]]);
      spec_helpers.assert.deepEqual(m5.getRange().serialize(), [[5, 0], [7, 0]]);
      spec_helpers.assert.isFalse(markerMap.has(m0));
      spec_helpers.assert.isFalse(markerMap.has(m1));
      spec_helpers.assert.isFalse(markerMap.has(m4));
      spec_helpers.assert.isFalse(markerMap.has(m5));
      spec_helpers.assert.strictEqual(subPatchBuffer.getBuffer().getText(), spec_helpers.dedentJs`
        04
        0005
        0006
        0
      `);
      spec_helpers.assert.deepEqual(subPatchBuffer.findMarkers('hunk', {}).map(m => m.getRange().serialize()), [[[0, 0], [1, 0]]]);
      spec_helpers.assert.deepEqual(subPatchBuffer.findMarkers('patch', {}).map(m => m.getRange().serialize()), [[[2, 0], [3, 1]]]);
      spec_helpers.assert.deepEqual(markerMap.get(m2).getRange().serialize(), [[0, 0], [1, 0]]);
      spec_helpers.assert.deepEqual(markerMap.get(m3).getRange().serialize(), [[2, 0], [3, 1]]);
    });
    it("does not destroy excluded markers at the extraction range's boundaries", () => {
      let before0 = patchBuffer.markRange('patch', [[2, 0], [2, 0]]);
      let before1 = patchBuffer.markRange('patch', [[2, 0], [2, 0]]);
      let within0 = patchBuffer.markRange('patch', [[2, 0], [2, 1]]);
      let within1 = patchBuffer.markRange('patch', [[3, 0], [3, 4]]);
      let within2 = patchBuffer.markRange('patch', [[4, 0], [4, 0]]);
      let after0 = patchBuffer.markRange('patch', [[4, 0], [4, 0]]);
      let after1 = patchBuffer.markRange('patch', [[4, 0], [4, 0]]);
      let {
        patchBuffer: subPatchBuffer,
        markerMap
      } = patchBuffer.extractPatchBuffer([[2, 0], [4, 0]], {
        exclude: new Set([before0, before1, after0, after1])
      });
      spec_helpers.assert.strictEqual(patchBuffer.getBuffer().getText(), spec_helpers.dedentJs`
        0000
        0001
        0004
        0005
        0006
        0007
        0008
        0009

      `);
      spec_helpers.assert.deepEqual(patchBuffer.findMarkers('patch', {}).map(m => m.getRange().serialize()), [[[2, 0], [2, 0]], [[2, 0], [2, 0]], [[2, 0], [2, 0]], [[2, 0], [2, 0]]]);
      spec_helpers.assert.strictEqual(subPatchBuffer.getBuffer().getText(), spec_helpers.dedentJs`
        0002
        0003

      `);
      spec_helpers.assert.deepEqual(subPatchBuffer.findMarkers('patch', {}).map(m => m.getRange().serialize()), [[[0, 0], [0, 1]], [[1, 0], [1, 4]], [[2, 0], [2, 0]]]);
      spec_helpers.assert.isFalse(markerMap.has(before0));
      spec_helpers.assert.isFalse(markerMap.has(before1));
      spec_helpers.assert.isTrue(markerMap.has(within0));
      spec_helpers.assert.isTrue(markerMap.has(within1));
      spec_helpers.assert.isTrue(markerMap.has(within2));
      spec_helpers.assert.isFalse(markerMap.has(after0));
      spec_helpers.assert.isFalse(markerMap.has(after1));
      spec_helpers.assert.isFalse(before0.isDestroyed());
      spec_helpers.assert.isFalse(before1.isDestroyed());
      spec_helpers.assert.isTrue(within0.isDestroyed());
      spec_helpers.assert.isTrue(within1.isDestroyed());
      spec_helpers.assert.isTrue(within2.isDestroyed());
      spec_helpers.assert.isFalse(after0.isDestroyed());
      spec_helpers.assert.isFalse(after1.isDestroyed());
    });
  });
  describe('deleteLastNewline', () => {
    it('is a no-op on an empty buffer', () => {
      let empty = new lib_models_patch_patchBuffer();
      spec_helpers.assert.strictEqual(empty.getBuffer().getText(), '');
      empty.deleteLastNewline();
      spec_helpers.assert.strictEqual(empty.getBuffer().getText(), '');
    });
    it('is a no-op if the buffer does not end with a newline', () => {
      let endsWithoutNL = new lib_models_patch_patchBuffer();
      endsWithoutNL.getBuffer().setText('0\n1\n2\n3');
      endsWithoutNL.deleteLastNewline();
      spec_helpers.assert.strictEqual(endsWithoutNL.getBuffer().getText(), '0\n1\n2\n3');
    });
    it('deletes the final newline', () => {
      let endsWithNL = new lib_models_patch_patchBuffer();
      endsWithNL.getBuffer().setText('0\n1\n2\n3\n');
      endsWithNL.deleteLastNewline();
      spec_helpers.assert.strictEqual(endsWithNL.getBuffer().getText(), '0\n1\n2\n3');
    });
    it('deletes at most one trailing newline', () => {
      let endsWithMultiNL = new lib_models_patch_patchBuffer();
      endsWithMultiNL.getBuffer().setText('0\n1\n2\n3\n\n\n');
      endsWithMultiNL.deleteLastNewline();
      spec_helpers.assert.strictEqual(endsWithMultiNL.getBuffer().getText(), '0\n1\n2\n3\n\n');
    });
  });
  describe('adopt', () => {
    it('destroys existing content and markers and replaces them with those from the argument', () => {
      let original = new lib_models_patch_patchBuffer();
      original.getBuffer().setText(spec_helpers.dedentJs`
        before 0
        before 1
        before 2
      `);
      let originalMarkers = [original.markRange('patch', [[0, 0], [2, 3]]), original.markRange('patch', [[1, 3], [2, 0]]), original.markRange('hunk', [[0, 0], [0, 7]])];
      let adoptee = new lib_models_patch_patchBuffer();
      adoptee.getBuffer().setText(spec_helpers.dedentJs`
        after 0
        after 1
        after 2
        after 3
      `);
      let adopteeMarkers = [adoptee.markRange('addition', [[2, 0], [3, 7]]), adoptee.markRange('patch', [[1, 0], [2, 0]])];
      let map = original.adopt(adoptee);
      spec_helpers.assert.strictEqual(original.getBuffer().getText(), spec_helpers.dedentJs`
        after 0
        after 1
        after 2
        after 3
      `);
      spec_helpers.assert.sameDeepMembers(original.findMarkers('patch', {}).map(m => m.getRange().serialize()), [[[1, 0], [2, 0]]]);
      spec_helpers.assert.sameDeepMembers(original.findMarkers('addition', {}).map(m => m.getRange().serialize()), [[[2, 0], [3, 7]]]);
      spec_helpers.assert.lengthOf(original.findMarkers('hunk', {}), 0);
      for (let originalMarker of originalMarkers) {
        spec_helpers.assert.isFalse(map.has(originalMarker));
        spec_helpers.assert.isTrue(originalMarker.isDestroyed());
      }
      for (let adopteeMarker of adopteeMarkers) {
        spec_helpers.assert.isTrue(map.has(adopteeMarker));
        spec_helpers.assert.isFalse(adopteeMarker.isDestroyed());
        spec_helpers.assert.isFalse(map.get(adopteeMarker).isDestroyed());
        spec_helpers.assert.deepEqual(adopteeMarker.getRange().serialize(), map.get(adopteeMarker).getRange().serialize());
      }
    });
  });
  describe('deferred-marking modifications', () => {
    it('performs multiple modifications and only creates markers at the end', () => {
      let inserter = patchBuffer.createInserterAtEnd();
      let cb0 = jasmine.createSpy('spy');
      let cb1 = jasmine.createSpy('spy');
      let cb2 = jasmine.createSpy('spy');
      inserter.markWhile('addition', () => {
        inserter.insert('0010\n');
        inserter.insertMarked('0011\n', 'patch', {
          invalidate: 'never',
          callback: cb0
        });
        inserter.insert('0012\n');
        inserter.insertMarked('0013\n0014\n', 'hunk', {
          invalidate: 'surround',
          callback: cb1
        });
      }, {
        invalidate: 'never',
        callback: cb2
      });
      spec_helpers.assert.strictEqual(patchBuffer.getBuffer().getText(), spec_helpers.dedentJs`
        ${TEXT}0010
        0011
        0012
        0013
        0014

      `);
      spec_helpers.assert.isFalse(cb0.wasCalled);
      spec_helpers.assert.isFalse(cb1.wasCalled);
      spec_helpers.assert.isFalse(cb2.wasCalled);
      spec_helpers.assert.lengthOf(patchBuffer.findMarkers('addition', {}), 0);
      spec_helpers.assert.lengthOf(patchBuffer.findMarkers('patch', {}), 0);
      spec_helpers.assert.lengthOf(patchBuffer.findMarkers('hunk', {}), 0);
      inserter.apply();
      spec_helpers.assert.lengthOf(patchBuffer.findMarkers('patch', {}), 1);
      let [marker0] = patchBuffer.findMarkers('patch', {});
      spec_helpers.assert.isTrue(spec_helpers.calledWith(cb0, marker0));
      spec_helpers.assert.lengthOf(patchBuffer.findMarkers('hunk', {}), 1);
      let [marker1] = patchBuffer.findMarkers('hunk', {});
      spec_helpers.assert.isTrue(spec_helpers.calledWith(cb1, marker1));
      spec_helpers.assert.lengthOf(patchBuffer.findMarkers('addition', {}), 1);
      let [marker2] = patchBuffer.findMarkers('addition', {});
      spec_helpers.assert.isTrue(spec_helpers.calledWith(cb2, marker2));
    });
    it('inserts into the middle of an existing buffer', () => {
      let inserter = patchBuffer.createInserterAt([4, 2]);
      let callback = jasmine.createSpy('spy');
      inserter.insert('aa\nbbbb\n');
      inserter.insertMarked('-patch-\n-patch-\n', 'patch', {
        callback
      });
      inserter.insertMarked('-hunk-\ndd', 'hunk', {});
      spec_helpers.assert.strictEqual(patchBuffer.getBuffer().getText(), spec_helpers.dedentJs`
        0000
        0001
        0002
        0003
        00aa
        bbbb
        -patch-
        -patch-
        -hunk-
        dd04
        0005
        0006
        0007
        0008
        0009

      `);
      spec_helpers.assert.lengthOf(patchBuffer.findMarkers('patch', {}), 0);
      spec_helpers.assert.lengthOf(patchBuffer.findMarkers('hunk', {}), 0);
      spec_helpers.assert.isFalse(callback.wasCalled);
      inserter.apply();
      spec_helpers.assert.lengthOf(patchBuffer.findMarkers('patch', {}), 1);
      let [marker] = patchBuffer.findMarkers('patch', {});
      spec_helpers.assert.isTrue(spec_helpers.calledWith(callback, marker));
    });
    it('preserves markers that should be before or after the modification region', () => {
      let invalidBefore = patchBuffer.markRange('patch', [[1, 0], [1, 0]]);
      let before0 = patchBuffer.markRange('patch', [[1, 0], [4, 0]], {
        exclusive: true
      });
      let before1 = patchBuffer.markRange('hunk', [[4, 0], [4, 0]], {
        exclusive: true
      });
      let before2 = patchBuffer.markRange('addition', [[3, 0], [4, 0]], {
        exclusive: true,
        reversed: true
      });
      let before3 = patchBuffer.markRange('nonewline', [[4, 0], [4, 0]], {
        exclusive: true,
        reversed: true
      });
      let after0 = patchBuffer.markPosition('patch', [4, 0], {
        exclusive: true
      });
      let after1 = patchBuffer.markRange('patch', [[4, 0], [4, 3]], {
        exclusive: true
      });
      let after2 = patchBuffer.markRange('deletion', [[4, 0], [5, 0]], {
        exclusive: true,
        reversed: true
      });
      let after3 = patchBuffer.markRange('nonewline', [[4, 0], [4, 0]], {
        exclusive: true,
        reversed: true
      });
      let invalidAfter = patchBuffer.markRange('hunk', [[5, 0], [6, 0]]);
      let inserter = patchBuffer.createInserterAt([4, 0]);
      inserter.keepBefore([before0, before1, before2, before3, invalidBefore]);
      inserter.keepAfter([after0, after1, after2, after3, invalidAfter]);
      let marker = null;
      let callback = m => {
        marker = m;
      };
      inserter.insertMarked('A\nB\nC\nD\nE\n', 'addition', {
        callback
      });
      inserter.apply();
      spec_helpers.assert.deepEqual(before0.getRange().serialize(), [[1, 0], [4, 0]]);
      spec_helpers.assert.deepEqual(before1.getRange().serialize(), [[4, 0], [4, 0]]);
      spec_helpers.assert.deepEqual(before2.getRange().serialize(), [[3, 0], [4, 0]]);
      spec_helpers.assert.deepEqual(before3.getRange().serialize(), [[4, 0], [4, 0]]);
      spec_helpers.assert.deepEqual(marker.getRange().serialize(), [[4, 0], [9, 0]]);
      spec_helpers.assert.deepEqual(after0.getRange().serialize(), [[9, 0], [9, 0]]);
      spec_helpers.assert.deepEqual(after1.getRange().serialize(), [[9, 0], [9, 3]]);
      spec_helpers.assert.deepEqual(after2.getRange().serialize(), [[9, 0], [10, 0]]);
      spec_helpers.assert.deepEqual(after3.getRange().serialize(), [[9, 0], [9, 0]]);
      spec_helpers.assert.deepEqual(invalidBefore.getRange().serialize(), [[1, 0], [1, 0]]);
      spec_helpers.assert.deepEqual(invalidAfter.getRange().serialize(), [[10, 0], [11, 0]]);
    });
    it('appends another PatchBuffer at its insertion point', () => {
      let subPatchBuffer = new lib_models_patch_patchBuffer();
      subPatchBuffer.getBuffer().setText(spec_helpers.dedentJs`
        aaaa
        bbbb
        cc
      `);
      let m0 = subPatchBuffer.markPosition('patch', [0, 0]);
      let m1 = subPatchBuffer.markRange('hunk', [[0, 0], [1, 4]]);
      let m2 = subPatchBuffer.markRange('addition', [[1, 2], [2, 2]]);
      let mBefore = patchBuffer.markRange('deletion', [[0, 0], [2, 0]]);
      let mAfter = patchBuffer.markRange('deletion', [[7, 0], [7, 4]]);
      let markerMap;
      patchBuffer.createInserterAt([3, 2]).insertPatchBuffer(subPatchBuffer, {
        callback: m => {
          markerMap = m;
        }
      }).apply();
      spec_helpers.assert.strictEqual(patchBuffer.getBuffer().getText(), spec_helpers.dedentJs`
        0000
        0001
        0002
        00aaaa
        bbbb
        cc03
        0004
        0005
        0006
        0007
        0008
        0009

      `);
      spec_helpers.assert.deepEqual(mBefore.getRange().serialize(), [[0, 0], [2, 0]]);
      spec_helpers.assert.deepEqual(mAfter.getRange().serialize(), [[9, 0], [9, 4]]);
      spec_helpers.assert.isFalse(markerMap.has(mBefore));
      spec_helpers.assert.isFalse(markerMap.has(mAfter));
      spec_helpers.assert.deepEqual(patchBuffer.findMarkers('patch', {}).map(m => m.getRange().serialize()), [[[3, 2], [3, 2]]]);
      spec_helpers.assert.deepEqual(patchBuffer.findMarkers('hunk', {}).map(m => m.getRange().serialize()), [[[3, 2], [4, 4]]]);
      spec_helpers.assert.deepEqual(patchBuffer.findMarkers('addition', {}).map(m => m.getRange().serialize()), [[[4, 2], [5, 2]]]);
      spec_helpers.assert.deepEqual(markerMap.get(m0).getRange().serialize(), [[3, 2], [3, 2]]);
      spec_helpers.assert.deepEqual(markerMap.get(m1).getRange().serialize(), [[3, 2], [4, 4]]);
      spec_helpers.assert.deepEqual(markerMap.get(m2).getRange().serialize(), [[4, 2], [5, 2]]);
    });
  });
});
let TEXT = spec_helpers.dedentJs`
  0000
  0001
  0002
  0003
  0004
  0005
  0006
  0007
  0008
  0009

`;
