'use strict';

var atom = require('atom');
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
require('../../../lib/models/patch/hunk.js');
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

describe('Region', () => {
  let buffer, marker;
  beforeEach(() => {
    buffer = new atom.TextBuffer({
      text: '0000\n1111\n2222\n3333\n4444\n5555\n6666\n7777\n8888\n9999\n'
    });
    marker = buffer.markRange([[1, 0], [3, 4]]);
  });
  describe('Addition', () => {
    let addition;
    beforeEach(() => {
      addition = new lib_models_patch_region.Addition(marker);
    });
    it('has marker and range accessors', () => {
      spec_helpers.assert.strictEqual(addition.getMarker(), marker);
      spec_helpers.assert.deepEqual(addition.getRange().serialize(), [[1, 0], [3, 4]]);
      spec_helpers.assert.strictEqual(addition.getStartBufferRow(), 1);
      spec_helpers.assert.strictEqual(addition.getEndBufferRow(), 3);
    });
    it('delegates some methods to its row range', () => {
      spec_helpers.assert.sameMembers(Array.from(addition.getBufferRows()), [1, 2, 3]);
      spec_helpers.assert.strictEqual(addition.bufferRowCount(), 3);
      spec_helpers.assert.isTrue(addition.includesBufferRow(2));
    });
    it('can be recognized by the isAddition predicate', () => {
      spec_helpers.assert.isTrue(addition.isAddition());
      spec_helpers.assert.isFalse(addition.isDeletion());
      spec_helpers.assert.isFalse(addition.isUnchanged());
      spec_helpers.assert.isFalse(addition.isNoNewline());
      spec_helpers.assert.isTrue(addition.isChange());
    });
    it('executes the "addition" branch of a when() call', () => {
      let result = addition.when({
        addition: () => 'correct',
        deletion: () => 'wrong: deletion',
        unchanged: () => 'wrong: unchanged',
        nonewline: () => 'wrong: nonewline',
        default: () => 'wrong: default'
      });
      spec_helpers.assert.strictEqual(result, 'correct');
    });
    it('executes the "default" branch of a when() call when no "addition" is provided', () => {
      let result = addition.when({
        deletion: () => 'wrong: deletion',
        unchanged: () => 'wrong: unchanged',
        nonewline: () => 'wrong: nonewline',
        default: () => 'correct'
      });
      spec_helpers.assert.strictEqual(result, 'correct');
    });
    // The port throws here; the original returned `undefined`. Every caller
    // in lib/ either handles all region kinds or passes `default`.
    it('throws from when() if neither "addition" nor "default" are provided', () => {
      spec_helpers.assert.throws(() =>
      // @ts-expect-error -- deliberately incomplete, to test the throw
      addition.when({
        deletion: () => 'wrong: deletion',
        unchanged: () => 'wrong: unchanged',
        nonewline: () => 'wrong: nonewline'
      }), /Incomplete implementation of Region#when/);
    });
    it('uses "+" as a prefix for toStringIn()', () => {
      spec_helpers.assert.strictEqual(addition.toStringIn(buffer), '+1111\n+2222\n+3333\n');
    });
    it('inverts to a deletion', () => {
      let inverted = addition.invertIn(buffer);
      spec_helpers.assert.isTrue(inverted.isDeletion());
      spec_helpers.assert.deepEqual(inverted.getRange().serialize(), addition.getRange().serialize());
    });
  });
  describe('Deletion', () => {
    let deletion;
    beforeEach(() => {
      deletion = new lib_models_patch_region.Deletion(marker);
    });
    it('can be recognized by the isDeletion predicate', () => {
      spec_helpers.assert.isFalse(deletion.isAddition());
      spec_helpers.assert.isTrue(deletion.isDeletion());
      spec_helpers.assert.isFalse(deletion.isUnchanged());
      spec_helpers.assert.isFalse(deletion.isNoNewline());
      spec_helpers.assert.isTrue(deletion.isChange());
    });
    it('executes the "deletion" branch of a when() call', () => {
      let result = deletion.when({
        addition: () => 'wrong: addition',
        deletion: () => 'correct',
        unchanged: () => 'wrong: unchanged',
        nonewline: () => 'wrong: nonewline',
        default: () => 'wrong: default'
      });
      spec_helpers.assert.strictEqual(result, 'correct');
    });
    it('executes the "default" branch of a when() call when no "deletion" is provided', () => {
      let result = deletion.when({
        addition: () => 'wrong: addition',
        unchanged: () => 'wrong: unchanged',
        nonewline: () => 'wrong: nonewline',
        default: () => 'correct'
      });
      spec_helpers.assert.strictEqual(result, 'correct');
    });
    // The port throws here; the original returned `undefined`. Every caller
    // in lib/ either handles all region kinds or passes `default`.
    it('throws from when() if neither "deletion" nor "default" are provided', () => {
      spec_helpers.assert.throws(() =>
      // @ts-expect-error -- deliberately incomplete, to test the throw
      deletion.when({
        addition: () => 'wrong: addition',
        unchanged: () => 'wrong: unchanged',
        nonewline: () => 'wrong: nonewline'
      }), /Incomplete implementation of Region#when/);
    });
    it('uses "-" as a prefix for toStringIn()', () => {
      spec_helpers.assert.strictEqual(deletion.toStringIn(buffer), '-1111\n-2222\n-3333\n');
    });
    it('inverts to an addition', () => {
      let inverted = deletion.invertIn(buffer);
      spec_helpers.assert.isTrue(inverted.isAddition());
      spec_helpers.assert.deepEqual(inverted.getRange().serialize(), deletion.getRange().serialize());
    });
  });
  describe('Unchanged', () => {
    let unchanged;
    beforeEach(() => {
      unchanged = new lib_models_patch_region.Unchanged(marker);
    });
    it('can be recognized by the isUnchanged predicate', () => {
      spec_helpers.assert.isFalse(unchanged.isAddition());
      spec_helpers.assert.isFalse(unchanged.isDeletion());
      spec_helpers.assert.isTrue(unchanged.isUnchanged());
      spec_helpers.assert.isFalse(unchanged.isNoNewline());
      spec_helpers.assert.isFalse(unchanged.isChange());
    });
    it('executes the "unchanged" branch of a when() call', () => {
      let result = unchanged.when({
        addition: () => 'wrong: addition',
        deletion: () => 'wrong: deletion',
        unchanged: () => 'correct',
        nonewline: () => 'wrong: nonewline',
        default: () => 'wrong: default'
      });
      spec_helpers.assert.strictEqual(result, 'correct');
    });
    it('executes the "default" branch of a when() call when no "unchanged" is provided', () => {
      let result = unchanged.when({
        addition: () => 'wrong: addition',
        deletion: () => 'wrong: deletion',
        nonewline: () => 'wrong: nonewline',
        default: () => 'correct'
      });
      spec_helpers.assert.strictEqual(result, 'correct');
    });
    // The port throws here; the original returned `undefined`. Every caller
    // in lib/ either handles all region kinds or passes `default`.
    it('throws from when() if neither "unchanged" nor "default" are provided', () => {
      spec_helpers.assert.throws(() =>
      // @ts-expect-error -- deliberately incomplete, to test the throw
      unchanged.when({
        addition: () => 'wrong: addition',
        deletion: () => 'wrong: deletion',
        nonewline: () => 'wrong: nonewline'
      }), /Incomplete implementation of Region#when/);
    });
    it('uses " " as a prefix for toStringIn()', () => {
      spec_helpers.assert.strictEqual(unchanged.toStringIn(buffer), ' 1111\n 2222\n 3333\n');
    });
    it('inverts as itself', () => {
      let inverted = unchanged.invertIn(buffer);
      spec_helpers.assert.isTrue(inverted.isUnchanged());
      spec_helpers.assert.deepEqual(inverted.getRange().serialize(), unchanged.getRange().serialize());
    });
  });
  describe('NoNewline', () => {
    let noNewline;
    beforeEach(() => {
      noNewline = new lib_models_patch_region.NoNewline(marker);
    });
    it('can be recognized by the isNoNewline predicate', () => {
      spec_helpers.assert.isFalse(noNewline.isAddition());
      spec_helpers.assert.isFalse(noNewline.isDeletion());
      spec_helpers.assert.isFalse(noNewline.isUnchanged());
      spec_helpers.assert.isTrue(noNewline.isNoNewline());
      spec_helpers.assert.isFalse(noNewline.isChange());
    });
    it('executes the "nonewline" branch of a when() call', () => {
      let result = noNewline.when({
        addition: () => 'wrong: addition',
        deletion: () => 'wrong: deletion',
        unchanged: () => 'wrong: unchanged',
        nonewline: () => 'correct',
        default: () => 'wrong: default'
      });
      spec_helpers.assert.strictEqual(result, 'correct');
    });
    it('executes the "default" branch of a when() call when no "nonewline" is provided', () => {
      let result = noNewline.when({
        addition: () => 'wrong: addition',
        deletion: () => 'wrong: deletion',
        unchanged: () => 'wrong: unchanged',
        default: () => 'correct'
      });
      spec_helpers.assert.strictEqual(result, 'correct');
    });
    // The port throws here; the original returned `undefined`. Every caller
    // in lib/ either handles all region kinds or passes `default`.
    it('throws from when() if neither "nonewline" nor "default" are provided', () => {
      spec_helpers.assert.throws(() =>
      // @ts-expect-error -- deliberately incomplete, to test the throw
      noNewline.when({
        addition: () => 'wrong: addition',
        deletion: () => 'wrong: deletion',
        unchanged: () => 'wrong: unchanged'
      }), /Incomplete implementation of Region#when/);
    });
    it('uses "\\" as a prefix for toStringIn()', () => {
      spec_helpers.assert.strictEqual(noNewline.toStringIn(buffer), '\\1111\n\\2222\n\\3333\n');
    });
    it('inverts as another nonewline change', () => {
      let inverted = noNewline.invertIn(buffer);
      spec_helpers.assert.isTrue(inverted.isNoNewline());
      spec_helpers.assert.deepEqual(inverted.getRange().serialize(), noNewline.getRange().serialize());
    });
  });
  describe('intersectRows()', () => {
    function assertIntersections(actual, expected) {
      let serialized = actual.map(({
        intersection,
        gap
      }) => ({
        intersection: intersection.serialize(),
        gap
      }));
      spec_helpers.assert.deepEqual(serialized, expected);
    }
    it('returns an array containing all gaps with no intersection rows', () => {
      let region = new lib_models_patch_region.Addition(buffer.markRange([[1, 0], [3, Infinity]]));
      assertIntersections(region.intersectRows(new Set([0, 5, 6]), false), []);
      assertIntersections(region.intersectRows(new Set([0, 5, 6]), true), [{
        intersection: [[1, 0], [3, Infinity]],
        gap: true
      }]);
    });
    it('detects an intersection at the beginning of the range', () => {
      let region = new lib_models_patch_region.Deletion(buffer.markRange([[2, 0], [6, Infinity]]));
      let rowSet = new Set([0, 1, 2, 3]);
      assertIntersections(region.intersectRows(rowSet, false), [{
        intersection: [[2, 0], [3, Infinity]],
        gap: false
      }]);
      assertIntersections(region.intersectRows(rowSet, true), [{
        intersection: [[2, 0], [3, Infinity]],
        gap: false
      }, {
        intersection: [[4, 0], [6, Infinity]],
        gap: true
      }]);
    });
    it('detects an intersection in the middle of the range', () => {
      let region = new lib_models_patch_region.Unchanged(buffer.markRange([[2, 0], [6, Infinity]]));
      let rowSet = new Set([0, 3, 4, 8, 9]);
      assertIntersections(region.intersectRows(rowSet, false), [{
        intersection: [[3, 0], [4, Infinity]],
        gap: false
      }]);
      assertIntersections(region.intersectRows(rowSet, true), [{
        intersection: [[2, 0], [2, Infinity]],
        gap: true
      }, {
        intersection: [[3, 0], [4, Infinity]],
        gap: false
      }, {
        intersection: [[5, 0], [6, Infinity]],
        gap: true
      }]);
    });
    it('detects an intersection at the end of the range', () => {
      let region = new lib_models_patch_region.Addition(buffer.markRange([[2, 0], [6, Infinity]]));
      let rowSet = new Set([4, 5, 6, 7, 10, 11]);
      assertIntersections(region.intersectRows(rowSet, false), [{
        intersection: [[4, 0], [6, Infinity]],
        gap: false
      }]);
      assertIntersections(region.intersectRows(rowSet, true), [{
        intersection: [[2, 0], [3, Infinity]],
        gap: true
      }, {
        intersection: [[4, 0], [6, Infinity]],
        gap: false
      }]);
    });
    it('detects multiple intersections', () => {
      let region = new lib_models_patch_region.Deletion(buffer.markRange([[2, 0], [8, Infinity]]));
      let rowSet = new Set([0, 3, 4, 6, 7, 10]);
      assertIntersections(region.intersectRows(rowSet, false), [{
        intersection: [[3, 0], [4, Infinity]],
        gap: false
      }, {
        intersection: [[6, 0], [7, Infinity]],
        gap: false
      }]);
      assertIntersections(region.intersectRows(rowSet, true), [{
        intersection: [[2, 0], [2, Infinity]],
        gap: true
      }, {
        intersection: [[3, 0], [4, Infinity]],
        gap: false
      }, {
        intersection: [[5, 0], [5, Infinity]],
        gap: true
      }, {
        intersection: [[6, 0], [7, Infinity]],
        gap: false
      }, {
        intersection: [[8, 0], [8, Infinity]],
        gap: true
      }]);
    });
  });
  it('correctly prefixes empty lines in its range', () => {
    //                               0      1 2     3 4 5     6 7      8
    let b = new atom.TextBuffer({
      text: 'before\n\n0001\n\n\n0002\n\nafter\n'
    });
    let region = new lib_models_patch_region.Addition(b.markRange([[1, 0], [6, 0]]));
    spec_helpers.assert.strictEqual(region.toStringIn(b), '+\n+0001\n+\n+\n+0002\n+\n');
  });
});
