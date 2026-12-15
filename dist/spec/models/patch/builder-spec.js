'use strict';

var lib_models_patch_builder = require('../../../lib/models/patch/builder.js');
var lib_models_patch_patch = require('../../../lib/models/patch/patch.js');
var spec_builder_patch = require('../../builder/patch.js');
var spec_helpers = require('../../helpers.js');
require('../../../console.js');
require('../../../lib/models/patch/file.js');
require('../../../lib/models/patch/file-patch.js');
require('atom');
require('../../../helpers.js');
require('../../../index.js');
require('../../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../../lib/items/changed-file-item.js');
require('../../../lib/atom/uri-pattern.js');
require('url');
require('../../../lib/package-config.js');
require('../../../package-json.js');
require('../../../lib/items/file-patch-pane-item.js');
require('../../../lib/atom/base-pane-item.js');
require('../../../event-kit.js');
require('../../../lib/models/author.js');
require('../../../lib/models/patch/hunk.js');
require('../../../lib/models/patch/region.js');
require('../../../lib/models/patch/multi-file-patch.js');
require('../../../lib/models/patch/patch-buffer.js');
require('../../../lib/solid-setup.js');
require('../../../web.js');
require('../../../solid.js');
require('@electron/remote');
require('../../../dedent.js');
require('electron');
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
require('../../../lib/models/branch-set.js');
require('../../../lib/models/branch.js');
require('../../../lib/models/commit.js');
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

// @ts-nocheck -- Ported mechanically from the original package's JS spec;
// not yet typed. See the spec-porting notes (TODO: type this file).
describe('buildFilePatch', () => {
  it('returns a null patch for an empty diff list', () => {
    let multiFilePatch = lib_models_patch_builder.buildFilePatch([]);
    let [filePatch] = multiFilePatch.getFilePatches();
    spec_helpers.assert.isFalse(filePatch.getOldFile().isPresent());
    spec_helpers.assert.isFalse(filePatch.getNewFile().isPresent());
    spec_helpers.assert.isFalse(filePatch.getPatch().isPresent());
  });
  describe('with a single diff', () => {
    it('assembles a patch from non-symlink sides', () => {
      let multiFilePatch = lib_models_patch_builder.buildFilePatch([{
        oldPath: 'old/path',
        oldMode: '100644',
        newPath: 'new/path',
        newMode: '100755',
        status: 'modified',
        hunks: [{
          oldStartLine: 0,
          newStartLine: 0,
          oldLineCount: 7,
          newLineCount: 6,
          lines: [' line-0', '-line-1', '-line-2', '-line-3', ' line-4', '+line-5', '+line-6', ' line-7', ' line-8']
        }, {
          oldStartLine: 10,
          newStartLine: 11,
          oldLineCount: 3,
          newLineCount: 3,
          lines: ['-line-9', ' line-10', ' line-11', '+line-12']
        }, {
          oldStartLine: 20,
          newStartLine: 21,
          oldLineCount: 4,
          newLineCount: 4,
          lines: [' line-13', '-line-14', '-line-15', '+line-16', '+line-17', ' line-18']
        }]
      }]);
      spec_helpers.assert.lengthOf(multiFilePatch.getFilePatches(), 1);
      let [p] = multiFilePatch.getFilePatches();
      let buffer = multiFilePatch.getBuffer();
      spec_helpers.assert.strictEqual(p.getOldPath(), 'old/path');
      spec_helpers.assert.strictEqual(p.getOldMode(), '100644');
      spec_helpers.assert.strictEqual(p.getNewPath(), 'new/path');
      spec_helpers.assert.strictEqual(p.getNewMode(), '100755');
      spec_helpers.assert.strictEqual(p.getPatch().getStatus(), 'modified');
      let bufferText = 'line-0\nline-1\nline-2\nline-3\nline-4\nline-5\nline-6\nline-7\nline-8\nline-9\nline-10\n' + 'line-11\nline-12\nline-13\nline-14\nline-15\nline-16\nline-17\nline-18';
      spec_helpers.assert.strictEqual(buffer.getText(), bufferText);
      spec_helpers.assertInPatch(p, buffer).hunks({
        startRow: 0,
        endRow: 8,
        header: '@@ -0,7 +0,6 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-0\n',
          range: [[0, 0], [0, 6]]
        }, {
          kind: 'deletion',
          string: '-line-1\n-line-2\n-line-3\n',
          range: [[1, 0], [3, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-4\n',
          range: [[4, 0], [4, 6]]
        }, {
          kind: 'addition',
          string: '+line-5\n+line-6\n',
          range: [[5, 0], [6, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-7\n line-8\n',
          range: [[7, 0], [8, 6]]
        }]
      }, {
        startRow: 9,
        endRow: 12,
        header: '@@ -10,3 +11,3 @@',
        regions: [{
          kind: 'deletion',
          string: '-line-9\n',
          range: [[9, 0], [9, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-10\n line-11\n',
          range: [[10, 0], [11, 7]]
        }, {
          kind: 'addition',
          string: '+line-12\n',
          range: [[12, 0], [12, 7]]
        }]
      }, {
        startRow: 13,
        endRow: 18,
        header: '@@ -20,4 +21,4 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-13\n',
          range: [[13, 0], [13, 7]]
        }, {
          kind: 'deletion',
          string: '-line-14\n-line-15\n',
          range: [[14, 0], [15, 7]]
        }, {
          kind: 'addition',
          string: '+line-16\n+line-17\n',
          range: [[16, 0], [17, 7]]
        }, {
          kind: 'unchanged',
          string: ' line-18',
          range: [[18, 0], [18, 7]]
        }]
      });
    });
    it('assembles a patch containing a blank context line', () => {
      let {
        raw
      } = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.setOldFile(f => f.path('file.txt'));
        fp.addHunk(h => h.oldRow(10).unchanged('', '').added('').deleted('', '').added('', '', '').unchanged(''));
      }).build();
      let mfp = lib_models_patch_builder.buildFilePatch(raw, {});
      spec_helpers.assert.lengthOf(mfp.getFilePatches(), 1);
      let [fp] = mfp.getFilePatches();
      spec_helpers.assertInFilePatch(fp, mfp.getBuffer()).hunks({
        startRow: 0,
        endRow: 8,
        header: '@@ -10,5 +10,7 @@',
        regions: [{
          kind: 'unchanged',
          string: ' \n \n',
          range: [[0, 0], [1, 0]]
        }, {
          kind: 'addition',
          string: '+\n',
          range: [[2, 0], [2, 0]]
        }, {
          kind: 'deletion',
          string: '-\n-\n',
          range: [[3, 0], [4, 0]]
        }, {
          kind: 'addition',
          string: '+\n+\n+\n',
          range: [[5, 0], [7, 0]]
        }, {
          kind: 'unchanged',
          string: ' ',
          range: [[8, 0], [8, 0]]
        }]
      });
    });
    it("sets the old file's symlink destination", () => {
      let multiFilePatch = lib_models_patch_builder.buildFilePatch([{
        oldPath: 'old/path',
        oldMode: '120000',
        newPath: 'new/path',
        newMode: '100644',
        status: 'modified',
        hunks: [{
          oldStartLine: 0,
          newStartLine: 0,
          oldLineCount: 0,
          newLineCount: 0,
          lines: [' old/destination']
        }]
      }]);
      spec_helpers.assert.lengthOf(multiFilePatch.getFilePatches(), 1);
      let [p] = multiFilePatch.getFilePatches();
      spec_helpers.assert.strictEqual(p.getOldSymlink(), 'old/destination');
      spec_helpers.assert.isNull(p.getNewSymlink());
    });
    it("sets the new file's symlink destination", () => {
      let multiFilePatch = lib_models_patch_builder.buildFilePatch([{
        oldPath: 'old/path',
        oldMode: '100644',
        newPath: 'new/path',
        newMode: '120000',
        status: 'modified',
        hunks: [{
          oldStartLine: 0,
          newStartLine: 0,
          oldLineCount: 0,
          newLineCount: 0,
          lines: [' new/destination']
        }]
      }]);
      spec_helpers.assert.lengthOf(multiFilePatch.getFilePatches(), 1);
      let [p] = multiFilePatch.getFilePatches();
      spec_helpers.assert.isNull(p.getOldSymlink());
      spec_helpers.assert.strictEqual(p.getNewSymlink(), 'new/destination');
    });
    it("sets both files' symlink destinations", () => {
      let multiFilePatch = lib_models_patch_builder.buildFilePatch([{
        oldPath: 'old/path',
        oldMode: '120000',
        newPath: 'new/path',
        newMode: '120000',
        status: 'modified',
        hunks: [{
          oldStartLine: 0,
          newStartLine: 0,
          oldLineCount: 0,
          newLineCount: 0,
          lines: [' old/destination', ' --', ' new/destination']
        }]
      }]);
      spec_helpers.assert.lengthOf(multiFilePatch.getFilePatches(), 1);
      let [p] = multiFilePatch.getFilePatches();
      spec_helpers.assert.strictEqual(p.getOldSymlink(), 'old/destination');
      spec_helpers.assert.strictEqual(p.getNewSymlink(), 'new/destination');
    });
    it('assembles a patch from a file deletion', () => {
      let multiFilePatch = lib_models_patch_builder.buildFilePatch([{
        oldPath: 'old/path',
        oldMode: '100644',
        newPath: null,
        newMode: null,
        status: 'deleted',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 5,
          newStartLine: 0,
          newLineCount: 0,
          lines: ['-line-0', '-line-1', '-line-2', '-line-3', '-']
        }]
      }]);
      spec_helpers.assert.lengthOf(multiFilePatch.getFilePatches(), 1);
      let [p] = multiFilePatch.getFilePatches();
      let buffer = multiFilePatch.getBuffer();
      spec_helpers.assert.isTrue(p.getOldFile().isPresent());
      spec_helpers.assert.strictEqual(p.getOldPath(), 'old/path');
      spec_helpers.assert.strictEqual(p.getOldMode(), '100644');
      spec_helpers.assert.isFalse(p.getNewFile().isPresent());
      spec_helpers.assert.strictEqual(p.getPatch().getStatus(), 'deleted');
      let bufferText = 'line-0\nline-1\nline-2\nline-3\n';
      spec_helpers.assert.strictEqual(buffer.getText(), bufferText);
      spec_helpers.assertInPatch(p, buffer).hunks({
        startRow: 0,
        endRow: 4,
        header: '@@ -1,5 +0,0 @@',
        regions: [{
          kind: 'deletion',
          string: '-line-0\n-line-1\n-line-2\n-line-3\n-',
          range: [[0, 0], [4, 0]]
        }]
      });
    });
    it('assembles a patch from a file addition', () => {
      let multiFilePatch = lib_models_patch_builder.buildFilePatch([{
        oldPath: null,
        oldMode: null,
        newPath: 'new/path',
        newMode: '100755',
        status: 'added',
        hunks: [{
          oldStartLine: 0,
          oldLineCount: 0,
          newStartLine: 1,
          newLineCount: 3,
          lines: ['+line-0', '+line-1', '+line-2']
        }]
      }]);
      spec_helpers.assert.lengthOf(multiFilePatch.getFilePatches(), 1);
      let [p] = multiFilePatch.getFilePatches();
      let buffer = multiFilePatch.getBuffer();
      spec_helpers.assert.isFalse(p.getOldFile().isPresent());
      spec_helpers.assert.isTrue(p.getNewFile().isPresent());
      spec_helpers.assert.strictEqual(p.getNewPath(), 'new/path');
      spec_helpers.assert.strictEqual(p.getNewMode(), '100755');
      spec_helpers.assert.strictEqual(p.getPatch().getStatus(), 'added');
      let bufferText = 'line-0\nline-1\nline-2';
      spec_helpers.assert.strictEqual(buffer.getText(), bufferText);
      spec_helpers.assertInPatch(p, buffer).hunks({
        startRow: 0,
        endRow: 2,
        header: '@@ -0,0 +1,3 @@',
        regions: [{
          kind: 'addition',
          string: '+line-0\n+line-1\n+line-2',
          range: [[0, 0], [2, 6]]
        }]
      });
    });
    it('throws an error with an unknown diff status character', () => {
      spec_helpers.assert.throws(() => {
        lib_models_patch_builder.buildFilePatch([{
          oldPath: 'old/path',
          oldMode: '100644',
          newPath: 'new/path',
          newMode: '100644',
          status: 'modified',
          hunks: [{
            oldStartLine: 0,
            newStartLine: 0,
            oldLineCount: 1,
            newLineCount: 1,
            lines: ['xline-0']
          }]
        }]);
      }, /diff status character: "x"/);
    });
    it('parses a no-newline marker', () => {
      let multiFilePatch = lib_models_patch_builder.buildFilePatch([{
        oldPath: 'old/path',
        oldMode: '100644',
        newPath: 'new/path',
        newMode: '100644',
        status: 'modified',
        hunks: [{
          oldStartLine: 0,
          newStartLine: 0,
          oldLineCount: 1,
          newLineCount: 1,
          lines: ['+line-0', '-line-1', '\\ No newline at end of file']
        }]
      }]);
      spec_helpers.assert.lengthOf(multiFilePatch.getFilePatches(), 1);
      let [p] = multiFilePatch.getFilePatches();
      let buffer = multiFilePatch.getBuffer();
      spec_helpers.assert.strictEqual(buffer.getText(), 'line-0\nline-1\n No newline at end of file');
      spec_helpers.assertInPatch(p, buffer).hunks({
        startRow: 0,
        endRow: 2,
        header: '@@ -0,1 +0,1 @@',
        regions: [{
          kind: 'addition',
          string: '+line-0\n',
          range: [[0, 0], [0, 6]]
        }, {
          kind: 'deletion',
          string: '-line-1\n',
          range: [[1, 0], [1, 6]]
        }, {
          kind: 'nonewline',
          string: '\\ No newline at end of file',
          range: [[2, 0], [2, 26]]
        }]
      });
    });
  });
  describe('with a mode change and a content diff', () => {
    it('identifies a file that was deleted and replaced by a symlink', () => {
      let multiFilePatch = lib_models_patch_builder.buildFilePatch([{
        oldPath: 'the-path',
        oldMode: '000000',
        newPath: 'the-path',
        newMode: '120000',
        status: 'added',
        hunks: [{
          oldStartLine: 0,
          newStartLine: 0,
          oldLineCount: 0,
          newLineCount: 0,
          lines: [' the-destination']
        }]
      }, {
        oldPath: 'the-path',
        oldMode: '100644',
        newPath: 'the-path',
        newMode: '000000',
        status: 'deleted',
        hunks: [{
          oldStartLine: 0,
          newStartLine: 0,
          oldLineCount: 0,
          newLineCount: 2,
          lines: ['+line-0', '+line-1']
        }]
      }]);
      spec_helpers.assert.lengthOf(multiFilePatch.getFilePatches(), 1);
      let [p] = multiFilePatch.getFilePatches();
      let buffer = multiFilePatch.getBuffer();
      spec_helpers.assert.strictEqual(p.getOldPath(), 'the-path');
      spec_helpers.assert.strictEqual(p.getOldMode(), '100644');
      spec_helpers.assert.isNull(p.getOldSymlink());
      spec_helpers.assert.strictEqual(p.getNewPath(), 'the-path');
      spec_helpers.assert.strictEqual(p.getNewMode(), '120000');
      spec_helpers.assert.strictEqual(p.getNewSymlink(), 'the-destination');
      spec_helpers.assert.strictEqual(p.getStatus(), 'deleted');
      spec_helpers.assert.strictEqual(buffer.getText(), 'line-0\nline-1');
      spec_helpers.assertInPatch(p, buffer).hunks({
        startRow: 0,
        endRow: 1,
        header: '@@ -0,0 +0,2 @@',
        regions: [{
          kind: 'addition',
          string: '+line-0\n+line-1',
          range: [[0, 0], [1, 6]]
        }]
      });
    });
    it('identifies a symlink that was deleted and replaced by a file', () => {
      let multiFilePatch = lib_models_patch_builder.buildFilePatch([{
        oldPath: 'the-path',
        oldMode: '120000',
        newPath: 'the-path',
        newMode: '000000',
        status: 'deleted',
        hunks: [{
          oldStartLine: 0,
          newStartLine: 0,
          oldLineCount: 0,
          newLineCount: 0,
          lines: [' the-destination']
        }]
      }, {
        oldPath: 'the-path',
        oldMode: '000000',
        newPath: 'the-path',
        newMode: '100644',
        status: 'added',
        hunks: [{
          oldStartLine: 0,
          newStartLine: 0,
          oldLineCount: 2,
          newLineCount: 0,
          lines: ['-line-0', '-line-1']
        }]
      }]);
      spec_helpers.assert.lengthOf(multiFilePatch.getFilePatches(), 1);
      let [p] = multiFilePatch.getFilePatches();
      let buffer = multiFilePatch.getBuffer();
      spec_helpers.assert.strictEqual(p.getOldPath(), 'the-path');
      spec_helpers.assert.strictEqual(p.getOldMode(), '120000');
      spec_helpers.assert.strictEqual(p.getOldSymlink(), 'the-destination');
      spec_helpers.assert.strictEqual(p.getNewPath(), 'the-path');
      spec_helpers.assert.strictEqual(p.getNewMode(), '100644');
      spec_helpers.assert.isNull(p.getNewSymlink());
      spec_helpers.assert.strictEqual(p.getStatus(), 'added');
      spec_helpers.assert.strictEqual(buffer.getText(), 'line-0\nline-1');
      spec_helpers.assertInPatch(p, buffer).hunks({
        startRow: 0,
        endRow: 1,
        header: '@@ -0,2 +0,0 @@',
        regions: [{
          kind: 'deletion',
          string: '-line-0\n-line-1',
          range: [[0, 0], [1, 6]]
        }]
      });
    });
    it('is indifferent to the order of the diffs', () => {
      let multiFilePatch = lib_models_patch_builder.buildFilePatch([{
        oldMode: '100644',
        newPath: 'the-path',
        newMode: '000000',
        status: 'deleted',
        hunks: [{
          oldStartLine: 0,
          newStartLine: 0,
          oldLineCount: 0,
          newLineCount: 2,
          lines: ['+line-0', '+line-1']
        }]
      }, {
        oldPath: 'the-path',
        oldMode: '000000',
        newPath: 'the-path',
        newMode: '120000',
        status: 'added',
        hunks: [{
          oldStartLine: 0,
          newStartLine: 0,
          oldLineCount: 0,
          newLineCount: 0,
          lines: [' the-destination']
        }]
      }]);
      spec_helpers.assert.lengthOf(multiFilePatch.getFilePatches(), 1);
      let [p] = multiFilePatch.getFilePatches();
      let buffer = multiFilePatch.getBuffer();
      spec_helpers.assert.strictEqual(p.getOldPath(), 'the-path');
      spec_helpers.assert.strictEqual(p.getOldMode(), '100644');
      spec_helpers.assert.isNull(p.getOldSymlink());
      spec_helpers.assert.strictEqual(p.getNewPath(), 'the-path');
      spec_helpers.assert.strictEqual(p.getNewMode(), '120000');
      spec_helpers.assert.strictEqual(p.getNewSymlink(), 'the-destination');
      spec_helpers.assert.strictEqual(p.getStatus(), 'deleted');
      spec_helpers.assert.strictEqual(buffer.getText(), 'line-0\nline-1');
      spec_helpers.assertInPatch(p, buffer).hunks({
        startRow: 0,
        endRow: 1,
        header: '@@ -0,0 +0,2 @@',
        regions: [{
          kind: 'addition',
          string: '+line-0\n+line-1',
          range: [[0, 0], [1, 6]]
        }]
      });
    });
    it('throws an error on an invalid mode diff status', () => {
      spec_helpers.assert.throws(() => {
        lib_models_patch_builder.buildFilePatch([{
          oldMode: '100644',
          newPath: 'the-path',
          newMode: '000000',
          status: 'deleted',
          hunks: [{
            oldStartLine: 0,
            newStartLine: 0,
            oldLineCount: 0,
            newLineCount: 2,
            lines: ['+line-0', '+line-1']
          }]
        }, {
          oldPath: 'the-path',
          oldMode: '000000',
          newMode: '120000',
          status: 'modified',
          hunks: [{
            oldStartLine: 0,
            newStartLine: 0,
            oldLineCount: 0,
            newLineCount: 0,
            lines: [' the-destination']
          }]
        }]);
      }, /mode change diff status: modified/);
    });
  });
  describe('with multiple diffs', () => {
    it('creates a MultiFilePatch containing each', () => {
      let mp = lib_models_patch_builder.buildMultiFilePatch([{
        oldPath: 'first',
        oldMode: '100644',
        newPath: 'first',
        newMode: '100755',
        status: 'modified',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 2,
          newStartLine: 1,
          newLineCount: 4,
          lines: [' line-0', '+line-1', '+line-2', ' line-3']
        }, {
          oldStartLine: 10,
          oldLineCount: 3,
          newStartLine: 12,
          newLineCount: 2,
          lines: [' line-4', '-line-5', ' line-6']
        }]
      }, {
        oldPath: 'second',
        oldMode: '100644',
        newPath: 'second',
        newMode: '100644',
        status: 'modified',
        hunks: [{
          oldStartLine: 5,
          oldLineCount: 3,
          newStartLine: 5,
          newLineCount: 3,
          lines: [' line-5', '+line-6', '-line-7', ' line-8']
        }]
      }, {
        oldPath: 'third',
        oldMode: '100755',
        newPath: 'third',
        newMode: '100755',
        status: 'added',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 0,
          newStartLine: 1,
          newLineCount: 3,
          lines: ['+line-0', '+line-1', '+line-2']
        }]
      }]);
      let buffer = mp.getBuffer();
      spec_helpers.assert.lengthOf(mp.getFilePatches(), 3);
      spec_helpers.assert.strictEqual(mp.getBuffer().getText(), 'line-0\nline-1\nline-2\nline-3\nline-4\nline-5\nline-6\n' + 'line-5\nline-6\nline-7\nline-8\n' + 'line-0\nline-1\nline-2');
      spec_helpers.assert.strictEqual(mp.getFilePatches()[0].getOldPath(), 'first');
      spec_helpers.assert.deepEqual(mp.getFilePatches()[0].getMarker().getRange().serialize(), [[0, 0], [6, 6]]);
      spec_helpers.assertInFilePatch(mp.getFilePatches()[0], buffer).hunks({
        startRow: 0,
        endRow: 3,
        header: '@@ -1,2 +1,4 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-0\n',
          range: [[0, 0], [0, 6]]
        }, {
          kind: 'addition',
          string: '+line-1\n+line-2\n',
          range: [[1, 0], [2, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-3\n',
          range: [[3, 0], [3, 6]]
        }]
      }, {
        startRow: 4,
        endRow: 6,
        header: '@@ -10,3 +12,2 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-4\n',
          range: [[4, 0], [4, 6]]
        }, {
          kind: 'deletion',
          string: '-line-5\n',
          range: [[5, 0], [5, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-6\n',
          range: [[6, 0], [6, 6]]
        }]
      });
      spec_helpers.assert.strictEqual(mp.getFilePatches()[1].getOldPath(), 'second');
      spec_helpers.assert.deepEqual(mp.getFilePatches()[1].getMarker().getRange().serialize(), [[7, 0], [10, 6]]);
      spec_helpers.assertInFilePatch(mp.getFilePatches()[1], buffer).hunks({
        startRow: 7,
        endRow: 10,
        header: '@@ -5,3 +5,3 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-5\n',
          range: [[7, 0], [7, 6]]
        }, {
          kind: 'addition',
          string: '+line-6\n',
          range: [[8, 0], [8, 6]]
        }, {
          kind: 'deletion',
          string: '-line-7\n',
          range: [[9, 0], [9, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-8\n',
          range: [[10, 0], [10, 6]]
        }]
      });
      spec_helpers.assert.strictEqual(mp.getFilePatches()[2].getOldPath(), 'third');
      spec_helpers.assert.deepEqual(mp.getFilePatches()[2].getMarker().getRange().serialize(), [[11, 0], [13, 6]]);
      spec_helpers.assertInFilePatch(mp.getFilePatches()[2], buffer).hunks({
        startRow: 11,
        endRow: 13,
        header: '@@ -1,0 +1,3 @@',
        regions: [{
          kind: 'addition',
          string: '+line-0\n+line-1\n+line-2',
          range: [[11, 0], [13, 6]]
        }]
      });
    });
    it('identifies mode and content change pairs within the patch list', () => {
      let mp = lib_models_patch_builder.buildMultiFilePatch([{
        oldPath: 'first',
        oldMode: '100644',
        newPath: 'first',
        newMode: '100755',
        status: 'modified',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 2,
          newStartLine: 1,
          newLineCount: 3,
          lines: [' line-0', '+line-1', ' line-2']
        }]
      }, {
        oldPath: 'was-non-symlink',
        oldMode: '100644',
        newPath: 'was-non-symlink',
        newMode: '000000',
        status: 'deleted',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 2,
          newStartLine: 1,
          newLineCount: 0,
          lines: ['-line-0', '-line-1']
        }]
      }, {
        oldPath: 'was-symlink',
        oldMode: '000000',
        newPath: 'was-symlink',
        newMode: '100755',
        status: 'added',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 0,
          newStartLine: 1,
          newLineCount: 2,
          lines: ['+line-0', '+line-1']
        }]
      }, {
        oldMode: '100644',
        newPath: 'third',
        newMode: '100644',
        status: 'deleted',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 3,
          newStartLine: 1,
          newLineCount: 0,
          lines: ['-line-0', '-line-1', '-line-2']
        }]
      }, {
        oldPath: 'was-symlink',
        oldMode: '120000',
        newPath: 'was-non-symlink',
        newMode: '000000',
        status: 'deleted',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 0,
          newStartLine: 0,
          newLineCount: 0,
          lines: ['-was-symlink-destination']
        }]
      }, {
        oldPath: 'was-non-symlink',
        oldMode: '000000',
        newPath: 'was-non-symlink',
        newMode: '120000',
        status: 'added',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 0,
          newStartLine: 1,
          newLineCount: 1,
          lines: ['+was-non-symlink-destination']
        }]
      }]);
      let buffer = mp.getBuffer();
      spec_helpers.assert.lengthOf(mp.getFilePatches(), 4);
      let [fp0, fp1, fp2, fp3] = mp.getFilePatches();
      spec_helpers.assert.strictEqual(fp0.getOldPath(), 'first');
      spec_helpers.assertInFilePatch(fp0, buffer).hunks({
        startRow: 0,
        endRow: 2,
        header: '@@ -1,2 +1,3 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-0\n',
          range: [[0, 0], [0, 6]]
        }, {
          kind: 'addition',
          string: '+line-1\n',
          range: [[1, 0], [1, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-2\n',
          range: [[2, 0], [2, 6]]
        }]
      });
      spec_helpers.assert.strictEqual(fp1.getOldPath(), 'was-non-symlink');
      spec_helpers.assert.isTrue(fp1.hasTypechange());
      spec_helpers.assert.strictEqual(fp1.getNewSymlink(), 'was-non-symlink-destination');
      spec_helpers.assertInFilePatch(fp1, buffer).hunks({
        startRow: 3,
        endRow: 4,
        header: '@@ -1,2 +1,0 @@',
        regions: [{
          kind: 'deletion',
          string: '-line-0\n-line-1\n',
          range: [[3, 0], [4, 6]]
        }]
      });
      spec_helpers.assert.strictEqual(fp2.getOldPath(), 'was-symlink');
      spec_helpers.assert.isTrue(fp2.hasTypechange());
      spec_helpers.assert.strictEqual(fp2.getOldSymlink(), 'was-symlink-destination');
      spec_helpers.assertInFilePatch(fp2, buffer).hunks({
        startRow: 5,
        endRow: 6,
        header: '@@ -1,0 +1,2 @@',
        regions: [{
          kind: 'addition',
          string: '+line-0\n+line-1\n',
          range: [[5, 0], [6, 6]]
        }]
      });
      spec_helpers.assert.strictEqual(fp3.getNewPath(), 'third');
      spec_helpers.assertInFilePatch(fp3, buffer).hunks({
        startRow: 7,
        endRow: 9,
        header: '@@ -1,3 +1,0 @@',
        regions: [{
          kind: 'deletion',
          string: '-line-0\n-line-1\n-line-2',
          range: [[7, 0], [9, 6]]
        }]
      });
    });
    it('sets the correct marker range for diffs with no hunks', () => {
      let mp = lib_models_patch_builder.buildMultiFilePatch([{
        oldPath: 'first',
        oldMode: '100644',
        newPath: 'first',
        newMode: '100755',
        status: 'modified',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 2,
          newStartLine: 1,
          newLineCount: 4,
          lines: [' line-0', '+line-1', '+line-2', ' line-3']
        }, {
          oldStartLine: 10,
          oldLineCount: 3,
          newStartLine: 12,
          newLineCount: 2,
          lines: [' line-4', '-line-5', ' line-6']
        }]
      }, {
        oldPath: 'second',
        oldMode: '100644',
        newPath: 'second',
        newMode: '100755',
        status: 'modified',
        hunks: []
      }, {
        oldPath: 'third',
        oldMode: '100755',
        newPath: 'third',
        newMode: '100755',
        status: 'added',
        hunks: [{
          oldStartLine: 5,
          oldLineCount: 3,
          newStartLine: 5,
          newLineCount: 3,
          lines: [' line-5', '+line-6', '-line-7', ' line-8']
        }]
      }]);
      spec_helpers.assert.strictEqual(mp.getFilePatches()[0].getOldPath(), 'first');
      spec_helpers.assert.deepEqual(mp.getFilePatches()[0].getMarker().getRange().serialize(), [[0, 0], [6, 6]]);
      spec_helpers.assert.strictEqual(mp.getFilePatches()[1].getOldPath(), 'second');
      spec_helpers.assert.deepEqual(mp.getFilePatches()[1].getHunks(), []);
      spec_helpers.assert.deepEqual(mp.getFilePatches()[1].getMarker().getRange().serialize(), [[7, 0], [7, 0]]);
      spec_helpers.assert.strictEqual(mp.getFilePatches()[2].getOldPath(), 'third');
      spec_helpers.assert.deepEqual(mp.getFilePatches()[2].getMarker().getRange().serialize(), [[7, 0], [10, 6]]);
    });
  });
  describe('with a large diff', () => {
    it('creates a HiddenPatch when the diff is "too large"', () => {
      let mfp = lib_models_patch_builder.buildMultiFilePatch([{
        oldPath: 'first',
        oldMode: '100644',
        newPath: 'first',
        newMode: '100755',
        status: 'modified',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 3,
          newStartLine: 1,
          newLineCount: 3,
          lines: [' line-0', '+line-1', '-line-2', ' line-3']
        }]
      }, {
        oldPath: 'second',
        oldMode: '100644',
        newPath: 'second',
        newMode: '100755',
        status: 'modified',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 1,
          newStartLine: 1,
          newLineCount: 2,
          lines: [' line-4', '+line-5']
        }]
      }], {
        largeDiffThreshold: 3
      });
      spec_helpers.assert.lengthOf(mfp.getFilePatches(), 2);
      let [fp0, fp1] = mfp.getFilePatches();
      spec_helpers.assert.strictEqual(fp0.getRenderStatus(), lib_models_patch_patch.DEFERRED);
      spec_helpers.assert.strictEqual(fp0.getOldPath(), 'first');
      spec_helpers.assert.strictEqual(fp0.getNewPath(), 'first');
      spec_helpers.assert.deepEqual(fp0.getStartRange().serialize(), [[0, 0], [0, 0]]);
      spec_helpers.assertInFilePatch(fp0).hunks();
      spec_helpers.assert.strictEqual(fp1.getRenderStatus(), lib_models_patch_patch.EXPANDED);
      spec_helpers.assert.strictEqual(fp1.getOldPath(), 'second');
      spec_helpers.assert.strictEqual(fp1.getNewPath(), 'second');
      spec_helpers.assert.deepEqual(fp1.getMarker().getRange().serialize(), [[0, 0], [1, 6]]);
      spec_helpers.assertInFilePatch(fp1, mfp.getBuffer()).hunks({
        startRow: 0,
        endRow: 1,
        header: '@@ -1,1 +1,2 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-4\n',
          range: [[0, 0], [0, 6]]
        }, {
          kind: 'addition',
          string: '+line-5',
          range: [[1, 0], [1, 6]]
        }]
      });
    });
    it('creates a HiddenPatch from a paired symlink diff', () => {
      let {
        raw
      } = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.status('deleted');
        fp.setOldFile(f => f.path('big').symlinkTo('/somewhere'));
        fp.nullNewFile();
      }).addFilePatch(fp => {
        fp.status('added');
        fp.nullOldFile();
        fp.setNewFile(f => f.path('big'));
        fp.addHunk(h => h.oldRow(1).added('0', '1', '2', '3', '4', '5'));
      }).addFilePatch(fp => {
        fp.status('deleted');
        fp.setOldFile(f => f.path('small'));
        fp.nullNewFile();
        fp.addHunk(h => h.oldRow(1).deleted('0', '1'));
      }).addFilePatch(fp => {
        fp.status('added');
        fp.nullOldFile();
        fp.setNewFile(f => f.path('small').symlinkTo('/elsewhere'));
      }).build();
      let mfp = lib_models_patch_builder.buildMultiFilePatch(raw, {
        largeDiffThreshold: 3
      });
      spec_helpers.assert.lengthOf(mfp.getFilePatches(), 2);
      let [fp0, fp1] = mfp.getFilePatches();
      spec_helpers.assert.strictEqual(fp0.getRenderStatus(), lib_models_patch_patch.DEFERRED);
      spec_helpers.assert.strictEqual(fp0.getOldPath(), 'big');
      spec_helpers.assert.strictEqual(fp0.getNewPath(), 'big');
      spec_helpers.assert.deepEqual(fp0.getMarker().getRange().serialize(), [[0, 0], [0, 0]]);
      spec_helpers.assertInFilePatch(fp0, mfp.getBuffer()).hunks();
      spec_helpers.assert.strictEqual(fp1.getRenderStatus(), lib_models_patch_patch.EXPANDED);
      spec_helpers.assert.strictEqual(fp1.getOldPath(), 'small');
      spec_helpers.assert.strictEqual(fp1.getNewPath(), 'small');
      spec_helpers.assert.deepEqual(fp1.getMarker().getRange().serialize(), [[0, 0], [1, 1]]);
      spec_helpers.assertInFilePatch(fp1, mfp.getBuffer()).hunks({
        startRow: 0,
        endRow: 1,
        header: '@@ -1,2 +1,0 @@',
        regions: [{
          kind: 'deletion',
          string: '-0\n-1',
          range: [[0, 0], [1, 1]]
        }]
      });
    });
    it('re-parses a HiddenPatch as a Patch', () => {
      let mfp = lib_models_patch_builder.buildMultiFilePatch([{
        oldPath: 'first',
        oldMode: '100644',
        newPath: 'first',
        newMode: '100644',
        status: 'modified',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 3,
          newStartLine: 1,
          newLineCount: 3,
          lines: [' line-0', '+line-1', '-line-2', ' line-3']
        }]
      }], {
        largeDiffThreshold: 3
      });
      spec_helpers.assert.lengthOf(mfp.getFilePatches(), 1);
      let [fp] = mfp.getFilePatches();
      spec_helpers.assert.strictEqual(fp.getRenderStatus(), lib_models_patch_patch.DEFERRED);
      spec_helpers.assert.strictEqual(fp.getOldPath(), 'first');
      spec_helpers.assert.strictEqual(fp.getNewPath(), 'first');
      spec_helpers.assert.deepEqual(fp.getStartRange().serialize(), [[0, 0], [0, 0]]);
      spec_helpers.assertInFilePatch(fp).hunks();
      mfp.expandFilePatch(fp);
      spec_helpers.assert.strictEqual(fp.getRenderStatus(), lib_models_patch_patch.EXPANDED);
      spec_helpers.assert.deepEqual(fp.getMarker().getRange().serialize(), [[0, 0], [3, 6]]);
      spec_helpers.assertInFilePatch(fp, mfp.getBuffer()).hunks({
        startRow: 0,
        endRow: 3,
        header: '@@ -1,3 +1,3 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-0\n',
          range: [[0, 0], [0, 6]]
        }, {
          kind: 'addition',
          string: '+line-1\n',
          range: [[1, 0], [1, 6]]
        }, {
          kind: 'deletion',
          string: '-line-2\n',
          range: [[2, 0], [2, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-3',
          range: [[3, 0], [3, 6]]
        }]
      });
    });
    it('re-parses a HiddenPatch from a paired symlink diff as a Patch', () => {
      let {
        raw
      } = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.status('deleted');
        fp.setOldFile(f => f.path('big').symlinkTo('/somewhere'));
        fp.nullNewFile();
      }).addFilePatch(fp => {
        fp.status('added');
        fp.nullOldFile();
        fp.setNewFile(f => f.path('big'));
        fp.addHunk(h => h.oldRow(1).added('0', '1', '2', '3', '4', '5'));
      }).build();
      let mfp = lib_models_patch_builder.buildMultiFilePatch(raw, {
        largeDiffThreshold: 3
      });
      spec_helpers.assert.lengthOf(mfp.getFilePatches(), 1);
      let [fp] = mfp.getFilePatches();
      spec_helpers.assert.strictEqual(fp.getRenderStatus(), lib_models_patch_patch.DEFERRED);
      spec_helpers.assert.strictEqual(fp.getOldPath(), 'big');
      spec_helpers.assert.strictEqual(fp.getNewPath(), 'big');
      spec_helpers.assert.deepEqual(fp.getStartRange().serialize(), [[0, 0], [0, 0]]);
      spec_helpers.assertInFilePatch(fp).hunks();
      mfp.expandFilePatch(fp);
      spec_helpers.assert.strictEqual(fp.getRenderStatus(), lib_models_patch_patch.EXPANDED);
      spec_helpers.assert.deepEqual(fp.getMarker().getRange().serialize(), [[0, 0], [5, 1]]);
      spec_helpers.assertInFilePatch(fp, mfp.getBuffer()).hunks({
        startRow: 0,
        endRow: 5,
        header: '@@ -1,0 +1,6 @@',
        regions: [{
          kind: 'addition',
          string: '+0\n+1\n+2\n+3\n+4\n+5',
          range: [[0, 0], [5, 1]]
        }]
      });
    });
    it('does not interfere with markers from surrounding visible patches when expanded', () => {
      let mfp = lib_models_patch_builder.buildMultiFilePatch([{
        oldPath: 'first',
        oldMode: '100644',
        newPath: 'first',
        newMode: '100644',
        status: 'modified',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 3,
          newStartLine: 1,
          newLineCount: 3,
          lines: [' line-0', '+line-1', '-line-2', ' line-3']
        }]
      }, {
        oldPath: 'big',
        oldMode: '100644',
        newPath: 'big',
        newMode: '100644',
        status: 'modified',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 3,
          newStartLine: 1,
          newLineCount: 4,
          lines: [' line-0', '+line-1', '+line-2', '-line-3', ' line-4']
        }]
      }, {
        oldPath: 'last',
        oldMode: '100644',
        newPath: 'last',
        newMode: '100644',
        status: 'modified',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 3,
          newStartLine: 1,
          newLineCount: 3,
          lines: [' line-0', '+line-1', '-line-2', ' line-3']
        }]
      }], {
        largeDiffThreshold: 4
      });
      spec_helpers.assert.lengthOf(mfp.getFilePatches(), 3);
      let [fp0, fp1, fp2] = mfp.getFilePatches();
      spec_helpers.assert.strictEqual(fp0.getRenderStatus(), lib_models_patch_patch.EXPANDED);
      spec_helpers.assertInFilePatch(fp0, mfp.getBuffer()).hunks({
        startRow: 0,
        endRow: 3,
        header: '@@ -1,3 +1,3 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-0\n',
          range: [[0, 0], [0, 6]]
        }, {
          kind: 'addition',
          string: '+line-1\n',
          range: [[1, 0], [1, 6]]
        }, {
          kind: 'deletion',
          string: '-line-2\n',
          range: [[2, 0], [2, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-3\n',
          range: [[3, 0], [3, 6]]
        }]
      });
      spec_helpers.assert.strictEqual(fp1.getRenderStatus(), lib_models_patch_patch.DEFERRED);
      spec_helpers.assert.deepEqual(fp1.getPatch().getMarker().getRange().serialize(), [[4, 0], [4, 0]]);
      spec_helpers.assertInFilePatch(fp1, mfp.getBuffer()).hunks();
      spec_helpers.assert.strictEqual(fp2.getRenderStatus(), lib_models_patch_patch.EXPANDED);
      spec_helpers.assertInFilePatch(fp2, mfp.getBuffer()).hunks({
        startRow: 4,
        endRow: 7,
        header: '@@ -1,3 +1,3 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-0\n',
          range: [[4, 0], [4, 6]]
        }, {
          kind: 'addition',
          string: '+line-1\n',
          range: [[5, 0], [5, 6]]
        }, {
          kind: 'deletion',
          string: '-line-2\n',
          range: [[6, 0], [6, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-3',
          range: [[7, 0], [7, 6]]
        }]
      });
      mfp.expandFilePatch(fp1);
      spec_helpers.assert.strictEqual(fp0.getRenderStatus(), lib_models_patch_patch.EXPANDED);
      spec_helpers.assertInFilePatch(fp0, mfp.getBuffer()).hunks({
        startRow: 0,
        endRow: 3,
        header: '@@ -1,3 +1,3 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-0\n',
          range: [[0, 0], [0, 6]]
        }, {
          kind: 'addition',
          string: '+line-1\n',
          range: [[1, 0], [1, 6]]
        }, {
          kind: 'deletion',
          string: '-line-2\n',
          range: [[2, 0], [2, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-3\n',
          range: [[3, 0], [3, 6]]
        }]
      });
      spec_helpers.assert.strictEqual(fp1.getRenderStatus(), lib_models_patch_patch.EXPANDED);
      spec_helpers.assertInFilePatch(fp1, mfp.getBuffer()).hunks({
        startRow: 4,
        endRow: 8,
        header: '@@ -1,3 +1,4 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-0\n',
          range: [[4, 0], [4, 6]]
        }, {
          kind: 'addition',
          string: '+line-1\n+line-2\n',
          range: [[5, 0], [6, 6]]
        }, {
          kind: 'deletion',
          string: '-line-3\n',
          range: [[7, 0], [7, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-4\n',
          range: [[8, 0], [8, 6]]
        }]
      });
      spec_helpers.assert.strictEqual(fp2.getRenderStatus(), lib_models_patch_patch.EXPANDED);
      spec_helpers.assertInFilePatch(fp2, mfp.getBuffer()).hunks({
        startRow: 9,
        endRow: 12,
        header: '@@ -1,3 +1,3 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-0\n',
          range: [[9, 0], [9, 6]]
        }, {
          kind: 'addition',
          string: '+line-1\n',
          range: [[10, 0], [10, 6]]
        }, {
          kind: 'deletion',
          string: '-line-2\n',
          range: [[11, 0], [11, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-3',
          range: [[12, 0], [12, 6]]
        }]
      });
    });
    it('does not interfere with markers from surrounding non-visible patches when expanded', () => {
      let mfp = lib_models_patch_builder.buildMultiFilePatch([{
        oldPath: 'first',
        oldMode: '100644',
        newPath: 'first',
        newMode: '100644',
        status: 'modified',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 3,
          newStartLine: 1,
          newLineCount: 3,
          lines: [' line-0', '+line-1', '-line-2', ' line-3']
        }]
      }, {
        oldPath: 'second',
        oldMode: '100644',
        newPath: 'second',
        newMode: '100644',
        status: 'modified',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 3,
          newStartLine: 1,
          newLineCount: 3,
          lines: [' line-0', '+line-1', '-line-2', ' line-3']
        }]
      }, {
        oldPath: 'third',
        oldMode: '100644',
        newPath: 'third',
        newMode: '100644',
        status: 'modified',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 3,
          newStartLine: 1,
          newLineCount: 3,
          lines: [' line-0', '+line-1', '-line-2', ' line-3']
        }]
      }], {
        largeDiffThreshold: 3
      });
      spec_helpers.assert.lengthOf(mfp.getFilePatches(), 3);
      let [fp0, fp1, fp2] = mfp.getFilePatches();
      spec_helpers.assert.deepEqual(fp0.getMarker().getRange().serialize(), [[0, 0], [0, 0]]);
      spec_helpers.assert.deepEqual(fp1.getMarker().getRange().serialize(), [[0, 0], [0, 0]]);
      spec_helpers.assert.deepEqual(fp2.getMarker().getRange().serialize(), [[0, 0], [0, 0]]);
      mfp.expandFilePatch(fp1);
      spec_helpers.assert.deepEqual(fp0.getMarker().getRange().serialize(), [[0, 0], [0, 0]]);
      spec_helpers.assert.deepEqual(fp1.getMarker().getRange().serialize(), [[0, 0], [3, 6]]);
      spec_helpers.assert.deepEqual(fp2.getMarker().getRange().serialize(), [[3, 6], [3, 6]]);
    });
    it('does not create a HiddenPatch when the patch has been explicitly expanded', () => {
      let mfp = lib_models_patch_builder.buildMultiFilePatch([{
        oldPath: 'big/file.txt',
        oldMode: '100644',
        newPath: 'big/file.txt',
        newMode: '100755',
        status: 'modified',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 3,
          newStartLine: 1,
          newLineCount: 3,
          lines: [' line-0', '+line-1', '-line-2', ' line-3']
        }]
      }], {
        largeDiffThreshold: 3,
        renderStatusOverrides: {
          'big/file.txt': lib_models_patch_patch.EXPANDED
        }
      });
      spec_helpers.assert.lengthOf(mfp.getFilePatches(), 1);
      let [fp] = mfp.getFilePatches();
      spec_helpers.assert.strictEqual(fp.getRenderStatus(), lib_models_patch_patch.EXPANDED);
      spec_helpers.assert.strictEqual(fp.getOldPath(), 'big/file.txt');
      spec_helpers.assert.strictEqual(fp.getNewPath(), 'big/file.txt');
      spec_helpers.assert.deepEqual(fp.getMarker().getRange().serialize(), [[0, 0], [3, 6]]);
      spec_helpers.assertInFilePatch(fp, mfp.getBuffer()).hunks({
        startRow: 0,
        endRow: 3,
        header: '@@ -1,3 +1,3 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-0\n',
          range: [[0, 0], [0, 6]]
        }, {
          kind: 'addition',
          string: '+line-1\n',
          range: [[1, 0], [1, 6]]
        }, {
          kind: 'deletion',
          string: '-line-2\n',
          range: [[2, 0], [2, 6]]
        }, {
          kind: 'unchanged',
          string: ' line-3',
          range: [[3, 0], [3, 6]]
        }]
      });
    });
  });
  describe('with a removed diff', () => {
    it('creates a HiddenPatch when the diff has been removed', () => {
      let mfp = lib_models_patch_builder.buildMultiFilePatch([{
        oldPath: 'only',
        oldMode: '100644',
        newPath: 'only',
        newMode: '100755',
        status: 'modified',
        hunks: [{
          oldStartLine: 1,
          oldLineCount: 1,
          newStartLine: 1,
          newLineCount: 2,
          lines: [' line-4', '+line-5']
        }]
      }], {
        removed: new Set(['removed'])
      });
      spec_helpers.assert.lengthOf(mfp.getFilePatches(), 2);
      let [fp0, fp1] = mfp.getFilePatches();
      spec_helpers.assert.strictEqual(fp0.getRenderStatus(), lib_models_patch_patch.EXPANDED);
      spec_helpers.assert.strictEqual(fp0.getOldPath(), 'only');
      spec_helpers.assert.strictEqual(fp0.getNewPath(), 'only');
      spec_helpers.assert.deepEqual(fp0.getMarker().getRange().serialize(), [[0, 0], [1, 6]]);
      spec_helpers.assertInFilePatch(fp0, mfp.getBuffer()).hunks({
        startRow: 0,
        endRow: 1,
        header: '@@ -1,1 +1,2 @@',
        regions: [{
          kind: 'unchanged',
          string: ' line-4\n',
          range: [[0, 0], [0, 6]]
        }, {
          kind: 'addition',
          string: '+line-5',
          range: [[1, 0], [1, 6]]
        }]
      });
      spec_helpers.assert.strictEqual(fp1.getRenderStatus(), lib_models_patch_patch.REMOVED);
      spec_helpers.assert.strictEqual(fp1.getOldPath(), 'removed');
      spec_helpers.assert.strictEqual(fp1.getNewPath(), 'removed');
      spec_helpers.assert.deepEqual(fp1.getMarker().getRange().serialize(), [[1, 6], [1, 6]]);
      spec_helpers.assertInFilePatch(fp1, mfp.getBuffer()).hunks();
    });
  });
  it('throws an error with an unexpected number of diffs', () => {
    spec_helpers.assert.throws(() => lib_models_patch_builder.buildFilePatch([1, 2, 3]), /Unexpected number of diffs: 3/);
  });
});
