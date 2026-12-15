'use strict';

var atom = require('atom');
var lib_models_patch_file = require('../../../lib/models/patch/file.js');
var lib_models_patch_filePatch = require('../../../lib/models/patch/file-patch.js');
var lib_models_patch_hunk = require('../../../lib/models/patch/hunk.js');
var lib_models_patch_patch = require('../../../lib/models/patch/patch.js');
var lib_models_patch_patchBuffer = require('../../../lib/models/patch/patch-buffer.js');
var lib_models_patch_region = require('../../../lib/models/patch/region.js');
var spec_builder_patch = require('../../builder/patch.js');
var spec_helpers = require('../../helpers.js');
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
require('../../../lib/models/patch/builder.js');
require('../../../console.js');
require('../../../lib/models/patch/multi-file-patch.js');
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
describe('FilePatch', () => {
  it('delegates methods to its files and patch', () => {
    let buffer = new atom.TextBuffer({
      text: '0000\n0001\n0002\n'
    });
    let layers = buildLayers(buffer);
    let hunks = [new lib_models_patch_hunk({
      oldStartRow: 2,
      oldRowCount: 1,
      newStartRow: 2,
      newRowCount: 3,
      marker: markRange(layers.hunk, 0, 2),
      regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 0)), new lib_models_patch_region.Addition(markRange(layers.addition, 1, 2))]
    })];
    let marker = markRange(layers.patch, 0, 2);
    let patch = new lib_models_patch_patch.default({
      status: 'modified',
      hunks,
      marker
    });
    let oldFile = new lib_models_patch_file.default({
      path: 'a.txt',
      mode: '120000',
      symlink: 'dest.txt'
    });
    let newFile = new lib_models_patch_file.default({
      path: 'b.txt',
      mode: '100755'
    });
    let filePatch = new lib_models_patch_filePatch(oldFile, newFile, patch);
    spec_helpers.assert.isTrue(filePatch.isPresent());
    spec_helpers.assert.strictEqual(filePatch.getOldPath(), 'a.txt');
    spec_helpers.assert.strictEqual(filePatch.getOldMode(), '120000');
    spec_helpers.assert.strictEqual(filePatch.getOldSymlink(), 'dest.txt');
    spec_helpers.assert.strictEqual(filePatch.getNewPath(), 'b.txt');
    spec_helpers.assert.strictEqual(filePatch.getNewMode(), '100755');
    // The port normalizes a missing symlink to `null` (the original kept
    // `undefined`).
    spec_helpers.assert.isNull(filePatch.getNewSymlink());
    spec_helpers.assert.strictEqual(filePatch.getMarker(), marker);
    spec_helpers.assert.strictEqual(filePatch.getMaxLineNumberWidth(), 1);
    spec_helpers.assert.deepEqual(filePatch.getFirstChangeRange().serialize(), [[1, 0], [1, Infinity]]);
    spec_helpers.assert.isTrue(filePatch.containsRow(0));
    spec_helpers.assert.isFalse(filePatch.containsRow(3));
    let nMarker = markRange(layers.patch, 0, 2);
    filePatch.updateMarkers(new Map([[marker, nMarker]]));
    spec_helpers.assert.strictEqual(filePatch.getMarker(), nMarker);
  });
  it('accesses a file path from either side of the patch', () => {
    let oldFile = new lib_models_patch_file.default({
      path: 'old-file.txt',
      mode: '100644'
    });
    let newFile = new lib_models_patch_file.default({
      path: 'new-file.txt',
      mode: '100644'
    });
    let buffer = new atom.TextBuffer();
    let layers = buildLayers(buffer);
    let patch = new lib_models_patch_patch.default({
      status: 'modified',
      hunks: [],
      buffer,
      layers
    });
    spec_helpers.assert.strictEqual(new lib_models_patch_filePatch(oldFile, newFile, patch).getPath(), 'old-file.txt');
    spec_helpers.assert.strictEqual(new lib_models_patch_filePatch(oldFile, lib_models_patch_file.NULL_FILE, patch).getPath(), 'old-file.txt');
    spec_helpers.assert.strictEqual(new lib_models_patch_filePatch(lib_models_patch_file.NULL_FILE, newFile, patch).getPath(), 'new-file.txt');
    spec_helpers.assert.isNull(new lib_models_patch_filePatch(lib_models_patch_file.NULL_FILE, lib_models_patch_file.NULL_FILE, patch).getPath());
  });
  it('returns the starting range of the patch', () => {
    let buffer = new atom.TextBuffer({
      text: '0000\n0001\n0002\n0003\n'
    });
    let layers = buildLayers(buffer);
    let hunks = [new lib_models_patch_hunk({
      oldStartRow: 2,
      oldRowCount: 1,
      newStartRow: 2,
      newRowCount: 3,
      marker: markRange(layers.hunk, 1, 3),
      regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 1)), new lib_models_patch_region.Addition(markRange(layers.addition, 2, 3))]
    })];
    let marker = markRange(layers.patch, 1, 3);
    let patch = new lib_models_patch_patch.default({
      status: 'modified',
      hunks,
      buffer,
      layers,
      marker
    });
    let oldFile = new lib_models_patch_file.default({
      path: 'a.txt',
      mode: '100644'
    });
    let newFile = new lib_models_patch_file.default({
      path: 'a.txt',
      mode: '100644'
    });
    let filePatch = new lib_models_patch_filePatch(oldFile, newFile, patch);
    spec_helpers.assert.deepEqual(filePatch.getStartRange().serialize(), [[1, 0], [1, 0]]);
  });
  describe('file-level change detection', () => {
    let emptyPatch;
    beforeEach(() => {
      let buffer = new atom.TextBuffer();
      let layers = buildLayers(buffer);
      emptyPatch = new lib_models_patch_patch.default({
        status: 'modified',
        hunks: [],
        buffer,
        layers
      });
    });
    it('detects changes in executable mode', () => {
      let executableFile = new lib_models_patch_file.default({
        path: 'file.txt',
        mode: '100755'
      });
      let nonExecutableFile = new lib_models_patch_file.default({
        path: 'file.txt',
        mode: '100644'
      });
      spec_helpers.assert.isTrue(new lib_models_patch_filePatch(nonExecutableFile, executableFile, emptyPatch).didChangeExecutableMode());
      spec_helpers.assert.isTrue(new lib_models_patch_filePatch(executableFile, nonExecutableFile, emptyPatch).didChangeExecutableMode());
      spec_helpers.assert.isFalse(new lib_models_patch_filePatch(nonExecutableFile, nonExecutableFile, emptyPatch).didChangeExecutableMode());
      spec_helpers.assert.isFalse(new lib_models_patch_filePatch(executableFile, executableFile, emptyPatch).didChangeExecutableMode());
      spec_helpers.assert.isFalse(new lib_models_patch_filePatch(lib_models_patch_file.NULL_FILE, nonExecutableFile).didChangeExecutableMode());
      spec_helpers.assert.isFalse(new lib_models_patch_filePatch(lib_models_patch_file.NULL_FILE, executableFile).didChangeExecutableMode());
      spec_helpers.assert.isFalse(new lib_models_patch_filePatch(nonExecutableFile, lib_models_patch_file.NULL_FILE).didChangeExecutableMode());
      spec_helpers.assert.isFalse(new lib_models_patch_filePatch(executableFile, lib_models_patch_file.NULL_FILE).didChangeExecutableMode());
    });
    it('detects changes in symlink mode', () => {
      let symlinkFile = new lib_models_patch_file.default({
        path: 'file.txt',
        mode: '120000',
        symlink: 'dest.txt'
      });
      let nonSymlinkFile = new lib_models_patch_file.default({
        path: 'file.txt',
        mode: '100644'
      });
      spec_helpers.assert.isTrue(new lib_models_patch_filePatch(nonSymlinkFile, symlinkFile, emptyPatch).hasTypechange());
      spec_helpers.assert.isTrue(new lib_models_patch_filePatch(symlinkFile, nonSymlinkFile, emptyPatch).hasTypechange());
      spec_helpers.assert.isFalse(new lib_models_patch_filePatch(nonSymlinkFile, nonSymlinkFile, emptyPatch).hasTypechange());
      spec_helpers.assert.isFalse(new lib_models_patch_filePatch(symlinkFile, symlinkFile, emptyPatch).hasTypechange());
      spec_helpers.assert.isFalse(new lib_models_patch_filePatch(lib_models_patch_file.NULL_FILE, nonSymlinkFile).hasTypechange());
      spec_helpers.assert.isFalse(new lib_models_patch_filePatch(lib_models_patch_file.NULL_FILE, symlinkFile).hasTypechange());
      spec_helpers.assert.isFalse(new lib_models_patch_filePatch(nonSymlinkFile, lib_models_patch_file.NULL_FILE).hasTypechange());
      spec_helpers.assert.isFalse(new lib_models_patch_filePatch(symlinkFile, lib_models_patch_file.NULL_FILE).hasTypechange());
    });
    it('detects when either file has a symlink destination', () => {
      let symlinkFile = new lib_models_patch_file.default({
        path: 'file.txt',
        mode: '120000',
        symlink: 'dest.txt'
      });
      let nonSymlinkFile = new lib_models_patch_file.default({
        path: 'file.txt',
        mode: '100644'
      });
      spec_helpers.assert.isTrue(new lib_models_patch_filePatch(nonSymlinkFile, symlinkFile, emptyPatch).hasSymlink());
      spec_helpers.assert.isTrue(new lib_models_patch_filePatch(symlinkFile, nonSymlinkFile, emptyPatch).hasSymlink());
      spec_helpers.assert.isFalse(new lib_models_patch_filePatch(nonSymlinkFile, nonSymlinkFile, emptyPatch).hasSymlink());
      spec_helpers.assert.isTrue(new lib_models_patch_filePatch(symlinkFile, symlinkFile, emptyPatch).hasSymlink());
      spec_helpers.assert.isFalse(new lib_models_patch_filePatch(lib_models_patch_file.NULL_FILE, nonSymlinkFile).hasSymlink());
      spec_helpers.assert.isTrue(new lib_models_patch_filePatch(lib_models_patch_file.NULL_FILE, symlinkFile).hasSymlink());
      spec_helpers.assert.isFalse(new lib_models_patch_filePatch(nonSymlinkFile, lib_models_patch_file.NULL_FILE).hasSymlink());
      spec_helpers.assert.isTrue(new lib_models_patch_filePatch(symlinkFile, lib_models_patch_file.NULL_FILE).hasSymlink());
    });
  });
  it('clones itself and overrides select properties', () => {
    let file00 = new lib_models_patch_file.default({
      path: 'file-00.txt',
      mode: '100644'
    });
    let file01 = new lib_models_patch_file.default({
      path: 'file-01.txt',
      mode: '100644'
    });
    let file10 = new lib_models_patch_file.default({
      path: 'file-10.txt',
      mode: '100644'
    });
    let file11 = new lib_models_patch_file.default({
      path: 'file-11.txt',
      mode: '100644'
    });
    let buffer0 = new atom.TextBuffer({
      text: '0'
    });
    let layers0 = buildLayers(buffer0);
    let patch0 = new lib_models_patch_patch.default({
      status: 'modified',
      hunks: [],
      buffer: buffer0,
      layers: layers0
    });
    let buffer1 = new atom.TextBuffer({
      text: '1'
    });
    let layers1 = buildLayers(buffer1);
    let patch1 = new lib_models_patch_patch.default({
      status: 'modified',
      hunks: [],
      buffer: buffer1,
      layers: layers1
    });
    let original = new lib_models_patch_filePatch(file00, file01, patch0);
    let clone0 = original.clone();
    spec_helpers.assert.notStrictEqual(clone0, original);
    spec_helpers.assert.strictEqual(clone0.getOldFile(), file00);
    spec_helpers.assert.strictEqual(clone0.getNewFile(), file01);
    spec_helpers.assert.strictEqual(clone0.getPatch(), patch0);
    let clone1 = original.clone({
      oldFile: file10
    });
    spec_helpers.assert.notStrictEqual(clone1, original);
    spec_helpers.assert.strictEqual(clone1.getOldFile(), file10);
    spec_helpers.assert.strictEqual(clone1.getNewFile(), file01);
    spec_helpers.assert.strictEqual(clone1.getPatch(), patch0);
    let clone2 = original.clone({
      newFile: file11
    });
    spec_helpers.assert.notStrictEqual(clone2, original);
    spec_helpers.assert.strictEqual(clone2.getOldFile(), file00);
    spec_helpers.assert.strictEqual(clone2.getNewFile(), file11);
    spec_helpers.assert.strictEqual(clone2.getPatch(), patch0);
    let clone3 = original.clone({
      patch: patch1
    });
    spec_helpers.assert.notStrictEqual(clone3, original);
    spec_helpers.assert.strictEqual(clone3.getOldFile(), file00);
    spec_helpers.assert.strictEqual(clone3.getNewFile(), file01);
    spec_helpers.assert.strictEqual(clone3.getPatch(), patch1);
  });
  describe('buildStagePatchForLines()', () => {
    let stagedPatchBuffer;
    beforeEach(() => {
      stagedPatchBuffer = new lib_models_patch_patchBuffer();
    });
    it('returns a new FilePatch that applies only the selected lines', () => {
      let buffer = new atom.TextBuffer({
        text: '0000\n0001\n0002\n0003\n0004\n'
      });
      let layers = buildLayers(buffer);
      let hunks = [new lib_models_patch_hunk({
        oldStartRow: 5,
        oldRowCount: 3,
        newStartRow: 5,
        newRowCount: 4,
        marker: markRange(layers.hunk, 0, 4),
        regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 0)), new lib_models_patch_region.Addition(markRange(layers.addition, 1, 2)), new lib_models_patch_region.Deletion(markRange(layers.deletion, 3)), new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 4))]
      })];
      let marker = markRange(layers.patch, 0, 4);
      let patch = new lib_models_patch_patch.default({
        status: 'modified',
        hunks,
        marker
      });
      let oldFile = new lib_models_patch_file.default({
        path: 'file.txt',
        mode: '100644'
      });
      let newFile = new lib_models_patch_file.default({
        path: 'file.txt',
        mode: '100644'
      });
      let filePatch = new lib_models_patch_filePatch(oldFile, newFile, patch);
      let stagedPatch = filePatch.buildStagePatchForLines(buffer, stagedPatchBuffer, new Set([1, 3]));
      spec_helpers.assert.strictEqual(stagedPatch.getStatus(), 'modified');
      spec_helpers.assert.strictEqual(stagedPatch.getOldFile(), oldFile);
      spec_helpers.assert.strictEqual(stagedPatch.getNewFile(), newFile);
      spec_helpers.assert.strictEqual(stagedPatchBuffer.buffer.getText(), '0000\n0001\n0003\n0004\n');
      spec_helpers.assertInFilePatch(stagedPatch, stagedPatchBuffer.buffer).hunks({
        startRow: 0,
        endRow: 3,
        header: '@@ -5,3 +5,3 @@',
        regions: [{
          kind: 'unchanged',
          string: ' 0000\n',
          range: [[0, 0], [0, 4]]
        }, {
          kind: 'addition',
          string: '+0001\n',
          range: [[1, 0], [1, 4]]
        }, {
          kind: 'deletion',
          string: '-0003\n',
          range: [[2, 0], [2, 4]]
        }, {
          kind: 'unchanged',
          string: ' 0004\n',
          range: [[3, 0], [3, 4]]
        }]
      });
    });
    describe('staging lines from deleted files', () => {
      let buffer;
      let oldFile, deletionPatch;
      beforeEach(() => {
        buffer = new atom.TextBuffer({
          text: '0000\n0001\n0002\n'
        });
        let layers = buildLayers(buffer);
        let hunks = [new lib_models_patch_hunk({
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
        oldFile = new lib_models_patch_file.default({
          path: 'file.txt',
          mode: '100644'
        });
        deletionPatch = new lib_models_patch_filePatch(oldFile, lib_models_patch_file.NULL_FILE, patch);
      });
      it('handles staging part of the file', () => {
        let stagedPatch = deletionPatch.buildStagePatchForLines(buffer, stagedPatchBuffer, new Set([1, 2]));
        spec_helpers.assert.strictEqual(stagedPatch.getStatus(), 'modified');
        spec_helpers.assert.strictEqual(stagedPatch.getOldFile(), oldFile);
        spec_helpers.assert.strictEqual(stagedPatch.getNewFile(), oldFile);
        spec_helpers.assert.strictEqual(stagedPatchBuffer.buffer.getText(), '0000\n0001\n0002\n');
        spec_helpers.assertInFilePatch(stagedPatch, stagedPatchBuffer.buffer).hunks({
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
      it('handles staging all lines, leaving nothing unstaged', () => {
        let stagedPatch = deletionPatch.buildStagePatchForLines(buffer, stagedPatchBuffer, new Set([0, 1, 2]));
        spec_helpers.assert.strictEqual(stagedPatch.getStatus(), 'deleted');
        spec_helpers.assert.strictEqual(stagedPatch.getOldFile(), oldFile);
        spec_helpers.assert.isFalse(stagedPatch.getNewFile().isPresent());
        spec_helpers.assert.strictEqual(stagedPatchBuffer.buffer.getText(), '0000\n0001\n0002\n');
        spec_helpers.assertInFilePatch(stagedPatch, stagedPatchBuffer.buffer).hunks({
          startRow: 0,
          endRow: 2,
          header: '@@ -1,3 +1,0 @@',
          regions: [{
            kind: 'deletion',
            string: '-0000\n-0001\n-0002\n',
            range: [[0, 0], [2, 4]]
          }]
        });
      });
      it('unsets the newFile when a symlink is created where a file was deleted', () => {
        let nBuffer = new atom.TextBuffer({
          text: '0000\n0001\n0002\n'
        });
        let layers = buildLayers(nBuffer);
        let hunks = [new lib_models_patch_hunk({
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
        oldFile = new lib_models_patch_file.default({
          path: 'file.txt',
          mode: '100644'
        });
        let newFile = new lib_models_patch_file.default({
          path: 'file.txt',
          mode: '120000'
        });
        let replacePatch = new lib_models_patch_filePatch(oldFile, newFile, patch);
        let stagedPatch = replacePatch.buildStagePatchForLines(nBuffer, stagedPatchBuffer, new Set([0, 1, 2]));
        spec_helpers.assert.strictEqual(stagedPatch.getOldFile(), oldFile);
        spec_helpers.assert.isFalse(stagedPatch.getNewFile().isPresent());
      });
    });
  });
  describe('getUnstagePatchForLines()', () => {
    let unstagePatchBuffer;
    beforeEach(() => {
      unstagePatchBuffer = new lib_models_patch_patchBuffer();
    });
    it('returns a new FilePatch that unstages only the specified lines', () => {
      let buffer = new atom.TextBuffer({
        text: '0000\n0001\n0002\n0003\n0004\n'
      });
      let layers = buildLayers(buffer);
      let hunks = [new lib_models_patch_hunk({
        oldStartRow: 5,
        oldRowCount: 3,
        newStartRow: 5,
        newRowCount: 4,
        marker: markRange(layers.hunk, 0, 4),
        regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 0)), new lib_models_patch_region.Addition(markRange(layers.addition, 1, 2)), new lib_models_patch_region.Deletion(markRange(layers.deletion, 3)), new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 4))]
      })];
      let marker = markRange(layers.patch, 0, 4);
      let patch = new lib_models_patch_patch.default({
        status: 'modified',
        hunks,
        marker
      });
      let oldFile = new lib_models_patch_file.default({
        path: 'file.txt',
        mode: '100644'
      });
      let newFile = new lib_models_patch_file.default({
        path: 'file.txt',
        mode: '100644'
      });
      let filePatch = new lib_models_patch_filePatch(oldFile, newFile, patch);
      let unstagedPatch = filePatch.buildUnstagePatchForLines(buffer, unstagePatchBuffer, new Set([1, 3]));
      spec_helpers.assert.strictEqual(unstagedPatch.getStatus(), 'modified');
      spec_helpers.assert.strictEqual(unstagedPatch.getOldFile(), newFile);
      spec_helpers.assert.strictEqual(unstagedPatch.getNewFile(), newFile);
      spec_helpers.assert.strictEqual(unstagePatchBuffer.buffer.getText(), '0000\n0001\n0002\n0003\n0004\n');
      spec_helpers.assertInFilePatch(unstagedPatch, unstagePatchBuffer.buffer).hunks({
        startRow: 0,
        endRow: 4,
        header: '@@ -5,4 +5,4 @@',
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
          string: '+0003\n',
          range: [[3, 0], [3, 4]]
        }, {
          kind: 'unchanged',
          string: ' 0004\n',
          range: [[4, 0], [4, 4]]
        }]
      });
    });
    describe('unstaging lines from an added file', () => {
      let buffer;
      let newFile, addedPatch, addedFilePatch;
      beforeEach(() => {
        buffer = new atom.TextBuffer({
          text: '0000\n0001\n0002\n'
        });
        let layers = buildLayers(buffer);
        let hunks = [new lib_models_patch_hunk({
          oldStartRow: 1,
          oldRowCount: 0,
          newStartRow: 1,
          newRowCount: 3,
          marker: markRange(layers.hunk, 0, 2),
          regions: [new lib_models_patch_region.Addition(markRange(layers.addition, 0, 2))]
        })];
        let marker = markRange(layers.patch, 0, 2);
        newFile = new lib_models_patch_file.default({
          path: 'file.txt',
          mode: '100644'
        });
        addedPatch = new lib_models_patch_patch.default({
          status: 'added',
          hunks,
          marker
        });
        addedFilePatch = new lib_models_patch_filePatch(lib_models_patch_file.NULL_FILE, newFile, addedPatch);
      });
      it('handles unstaging part of the file', () => {
        let unstagePatch = addedFilePatch.buildUnstagePatchForLines(buffer, unstagePatchBuffer, new Set([2]));
        spec_helpers.assert.strictEqual(unstagePatch.getStatus(), 'modified');
        spec_helpers.assert.strictEqual(unstagePatch.getOldFile(), newFile);
        spec_helpers.assert.strictEqual(unstagePatch.getNewFile(), newFile);
        spec_helpers.assertInFilePatch(unstagePatch, unstagePatchBuffer.buffer).hunks({
          startRow: 0,
          endRow: 2,
          header: '@@ -1,3 +1,2 @@',
          regions: [{
            kind: 'unchanged',
            string: ' 0000\n 0001\n',
            range: [[0, 0], [1, 4]]
          }, {
            kind: 'deletion',
            string: '-0002\n',
            range: [[2, 0], [2, 4]]
          }]
        });
      });
      it('handles unstaging all lines, leaving nothing staged', () => {
        let unstagePatch = addedFilePatch.buildUnstagePatchForLines(buffer, unstagePatchBuffer, new Set([0, 1, 2]));
        spec_helpers.assert.strictEqual(unstagePatch.getStatus(), 'deleted');
        spec_helpers.assert.strictEqual(unstagePatch.getOldFile(), newFile);
        spec_helpers.assert.isFalse(unstagePatch.getNewFile().isPresent());
        spec_helpers.assertInFilePatch(unstagePatch, unstagePatchBuffer.buffer).hunks({
          startRow: 0,
          endRow: 2,
          header: '@@ -1,3 +1,0 @@',
          regions: [{
            kind: 'deletion',
            string: '-0000\n-0001\n-0002\n',
            range: [[0, 0], [2, 4]]
          }]
        });
      });
      it('unsets the newFile when a symlink is deleted and a file is created in its place', () => {
        let oldSymlink = new lib_models_patch_file.default({
          path: 'file.txt',
          mode: '120000',
          symlink: 'wat.txt'
        });
        let patch = new lib_models_patch_filePatch(oldSymlink, newFile, addedPatch);
        let unstagePatch = patch.buildUnstagePatchForLines(buffer, unstagePatchBuffer, new Set([0, 1, 2]));
        spec_helpers.assert.strictEqual(unstagePatch.getOldFile(), newFile);
        spec_helpers.assert.isFalse(unstagePatch.getNewFile().isPresent());
        spec_helpers.assertInFilePatch(unstagePatch, unstagePatchBuffer.buffer).hunks({
          startRow: 0,
          endRow: 2,
          header: '@@ -1,3 +1,0 @@',
          regions: [{
            kind: 'deletion',
            string: '-0000\n-0001\n-0002\n',
            range: [[0, 0], [2, 4]]
          }]
        });
      });
    });
    describe('unstaging lines from a removed file', () => {
      let oldFile, removedFilePatch, buffer;
      beforeEach(() => {
        buffer = new atom.TextBuffer({
          text: '0000\n0001\n0002\n'
        });
        let layers = buildLayers(buffer);
        let hunks = [new lib_models_patch_hunk({
          oldStartRow: 1,
          oldRowCount: 0,
          newStartRow: 1,
          newRowCount: 3,
          marker: markRange(layers.hunk, 0, 2),
          regions: [new lib_models_patch_region.Deletion(markRange(layers.deletion, 0, 2))]
        })];
        oldFile = new lib_models_patch_file.default({
          path: 'file.txt',
          mode: '100644'
        });
        let marker = markRange(layers.patch, 0, 2);
        let removedPatch = new lib_models_patch_patch.default({
          status: 'deleted',
          hunks,
          marker
        });
        removedFilePatch = new lib_models_patch_filePatch(oldFile, lib_models_patch_file.NULL_FILE, removedPatch);
      });
      it('handles unstaging part of the file', () => {
        let discardPatch = removedFilePatch.buildUnstagePatchForLines(buffer, unstagePatchBuffer, new Set([1]));
        spec_helpers.assert.strictEqual(discardPatch.getStatus(), 'added');
        spec_helpers.assert.strictEqual(discardPatch.getOldFile(), lib_models_patch_file.NULL_FILE);
        spec_helpers.assert.strictEqual(discardPatch.getNewFile(), oldFile);
        spec_helpers.assertInFilePatch(discardPatch, unstagePatchBuffer.buffer).hunks({
          startRow: 0,
          endRow: 0,
          header: '@@ -1,0 +1,1 @@',
          regions: [{
            kind: 'addition',
            string: '+0001\n',
            range: [[0, 0], [0, 4]]
          }]
        });
      });
      it('handles unstaging the entire file', () => {
        let discardPatch = removedFilePatch.buildUnstagePatchForLines(buffer, unstagePatchBuffer, new Set([0, 1, 2]));
        spec_helpers.assert.strictEqual(discardPatch.getStatus(), 'added');
        spec_helpers.assert.strictEqual(discardPatch.getOldFile(), lib_models_patch_file.NULL_FILE);
        spec_helpers.assert.strictEqual(discardPatch.getNewFile(), oldFile);
        spec_helpers.assertInFilePatch(discardPatch, unstagePatchBuffer.buffer).hunks({
          startRow: 0,
          endRow: 2,
          header: '@@ -1,0 +1,3 @@',
          regions: [{
            kind: 'addition',
            string: '+0000\n+0001\n+0002\n',
            range: [[0, 0], [2, 4]]
          }]
        });
      });
    });
  });
  describe('toStringIn()', () => {
    it('converts the patch to the standard textual format', () => {
      let buffer = new atom.TextBuffer({
        text: '0000\n0001\n0002\n0003\n0004\n0005\n0006\n0007\n'
      });
      let layers = buildLayers(buffer);
      let hunks = [new lib_models_patch_hunk({
        oldStartRow: 10,
        oldRowCount: 4,
        newStartRow: 10,
        newRowCount: 3,
        marker: markRange(layers.hunk, 0, 4),
        regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 0)), new lib_models_patch_region.Addition(markRange(layers.addition, 1)), new lib_models_patch_region.Deletion(markRange(layers.deletion, 2, 3)), new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 4))]
      }), new lib_models_patch_hunk({
        oldStartRow: 20,
        oldRowCount: 2,
        newStartRow: 20,
        newRowCount: 3,
        marker: markRange(layers.hunk, 5, 7),
        regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 5)), new lib_models_patch_region.Addition(markRange(layers.addition, 6)), new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 7))]
      })];
      let marker = markRange(layers.patch, 0, 7);
      let patch = new lib_models_patch_patch.default({
        status: 'modified',
        hunks,
        marker
      });
      let oldFile = new lib_models_patch_file.default({
        path: 'a.txt',
        mode: '100644'
      });
      let newFile = new lib_models_patch_file.default({
        path: 'b.txt',
        mode: '100755'
      });
      let filePatch = new lib_models_patch_filePatch(oldFile, newFile, patch);
      let expectedString = 'diff --git a/a.txt b/b.txt\n' + '--- a/a.txt\n' + '+++ b/b.txt\n' + '@@ -10,4 +10,3 @@\n' + ' 0000\n' + '+0001\n' + '-0002\n' + '-0003\n' + ' 0004\n' + '@@ -20,2 +20,3 @@\n' + ' 0005\n' + '+0006\n' + ' 0007\n';
      spec_helpers.assert.strictEqual(filePatch.toStringIn(buffer), expectedString);
    });
    it('correctly formats a file with no newline at the end', () => {
      let buffer = new atom.TextBuffer({
        text: '0000\n0001\n No newline at end of file\n'
      });
      let layers = buildLayers(buffer);
      let hunks = [new lib_models_patch_hunk({
        oldStartRow: 1,
        oldRowCount: 1,
        newStartRow: 1,
        newRowCount: 2,
        marker: markRange(layers.hunk, 0, 2),
        regions: [new lib_models_patch_region.Unchanged(markRange(layers.unchanged, 0)), new lib_models_patch_region.Addition(markRange(layers.addition, 1)), new lib_models_patch_region.NoNewline(markRange(layers.noNewline, 2))]
      })];
      let marker = markRange(layers.patch, 0, 2);
      let patch = new lib_models_patch_patch.default({
        status: 'modified',
        hunks,
        marker
      });
      let oldFile = new lib_models_patch_file.default({
        path: 'a.txt',
        mode: '100644'
      });
      let newFile = new lib_models_patch_file.default({
        path: 'b.txt',
        mode: '100755'
      });
      let filePatch = new lib_models_patch_filePatch(oldFile, newFile, patch);
      let expectedString = 'diff --git a/a.txt b/b.txt\n' + '--- a/a.txt\n' + '+++ b/b.txt\n' + '@@ -1,1 +1,2 @@\n' + ' 0000\n' + '+0001\n' + '\\ No newline at end of file\n';
      spec_helpers.assert.strictEqual(filePatch.toStringIn(buffer), expectedString);
    });
    describe('typechange file patches', () => {
      it('handles typechange patches for a symlink replaced with a file', () => {
        let buffer = new atom.TextBuffer({
          text: '0000\n0001\n'
        });
        let layers = buildLayers(buffer);
        let hunks = [new lib_models_patch_hunk({
          oldStartRow: 1,
          oldRowCount: 0,
          newStartRow: 1,
          newRowCount: 2,
          marker: markRange(layers.hunk, 0, 1),
          regions: [new lib_models_patch_region.Addition(markRange(layers.addition, 0, 1))]
        })];
        let marker = markRange(layers.patch, 0, 1);
        let patch = new lib_models_patch_patch.default({
          status: 'added',
          hunks,
          marker
        });
        let oldFile = new lib_models_patch_file.default({
          path: 'a.txt',
          mode: '120000',
          symlink: 'dest.txt'
        });
        let newFile = new lib_models_patch_file.default({
          path: 'a.txt',
          mode: '100644'
        });
        let filePatch = new lib_models_patch_filePatch(oldFile, newFile, patch);
        let expectedString = 'diff --git a/a.txt b/a.txt\n' + 'deleted file mode 120000\n' + '--- a/a.txt\n' + '+++ /dev/null\n' + '@@ -1 +0,0 @@\n' + '-dest.txt\n' + '\\ No newline at end of file\n' + 'diff --git a/a.txt b/a.txt\n' + 'new file mode 100644\n' + '--- /dev/null\n' + '+++ b/a.txt\n' + '@@ -1,0 +1,2 @@\n' + '+0000\n' + '+0001\n';
        spec_helpers.assert.strictEqual(filePatch.toStringIn(buffer), expectedString);
      });
      it('handles typechange patches for a file replaced with a symlink', () => {
        let buffer = new atom.TextBuffer({
          text: '0000\n0001\n'
        });
        let layers = buildLayers(buffer);
        let hunks = [new lib_models_patch_hunk({
          oldStartRow: 1,
          oldRowCount: 2,
          newStartRow: 1,
          newRowCount: 0,
          markers: markRange(layers.hunk, 0, 1),
          regions: [new lib_models_patch_region.Deletion(markRange(layers.deletion, 0, 1))]
        })];
        let marker = markRange(layers.patch, 0, 1);
        let patch = new lib_models_patch_patch.default({
          status: 'deleted',
          hunks,
          marker
        });
        let oldFile = new lib_models_patch_file.default({
          path: 'a.txt',
          mode: '100644'
        });
        let newFile = new lib_models_patch_file.default({
          path: 'a.txt',
          mode: '120000',
          symlink: 'dest.txt'
        });
        let filePatch = new lib_models_patch_filePatch(oldFile, newFile, patch);
        let expectedString = 'diff --git a/a.txt b/a.txt\n' + 'deleted file mode 100644\n' + '--- a/a.txt\n' + '+++ /dev/null\n' + '@@ -1,2 +1,0 @@\n' + '-0000\n' + '-0001\n' + 'diff --git a/a.txt b/a.txt\n' + 'new file mode 120000\n' + '--- /dev/null\n' + '+++ b/a.txt\n' + '@@ -0,0 +1 @@\n' + '+dest.txt\n' + '\\ No newline at end of file\n';
        spec_helpers.assert.strictEqual(filePatch.toStringIn(buffer), expectedString);
      });
    });
  });
  it('has a nullFilePatch that stubs all FilePatch methods', () => {
    let nullFilePatch = lib_models_patch_filePatch.createNull();
    spec_helpers.assert.isFalse(nullFilePatch.isPresent());
    spec_helpers.assert.isFalse(nullFilePatch.getOldFile().isPresent());
    spec_helpers.assert.isFalse(nullFilePatch.getNewFile().isPresent());
    spec_helpers.assert.isFalse(nullFilePatch.getPatch().isPresent());
    spec_helpers.assert.isNull(nullFilePatch.getOldPath());
    spec_helpers.assert.isNull(nullFilePatch.getNewPath());
    spec_helpers.assert.isNull(nullFilePatch.getOldMode());
    spec_helpers.assert.isNull(nullFilePatch.getNewMode());
    spec_helpers.assert.isNull(nullFilePatch.getOldSymlink());
    spec_helpers.assert.isNull(nullFilePatch.getNewSymlink());
    spec_helpers.assert.isFalse(nullFilePatch.didChangeExecutableMode());
    spec_helpers.assert.isFalse(nullFilePatch.hasSymlink());
    spec_helpers.assert.isFalse(nullFilePatch.hasTypechange());
    spec_helpers.assert.isNull(nullFilePatch.getPath());
    spec_helpers.assert.isNull(nullFilePatch.getStatus());
    spec_helpers.assert.lengthOf(nullFilePatch.getHunks(), 0);
    spec_helpers.assert.isFalse(nullFilePatch.buildStagePatchForLines(new Set([0])).isPresent());
    spec_helpers.assert.isFalse(nullFilePatch.buildUnstagePatchForLines(new Set([0])).isPresent());
    spec_helpers.assert.strictEqual(nullFilePatch.toStringIn(new atom.TextBuffer()), '');
  });
  describe('render status changes', () => {
    let sub;
    afterEach(() => {
      sub && sub.dispose();
    });
    it('announces the collapse of an expanded patch', () => {
      let {
        multiFilePatch
      } = spec_builder_patch.multiFilePatchBuilder().addFilePatch().build();
      let filePatch = multiFilePatch.getFilePatches()[0];
      let callback = jasmine.createSpy('spy');
      sub = filePatch.onDidChangeRenderStatus(callback);
      spec_helpers.assert.strictEqual(lib_models_patch_patch.EXPANDED, filePatch.getRenderStatus());
      multiFilePatch.collapseFilePatch(filePatch);
      spec_helpers.assert.strictEqual(lib_models_patch_patch.COLLAPSED, filePatch.getRenderStatus());
      spec_helpers.assert.isTrue(spec_helpers.calledWith(callback, filePatch));
    });
    it('triggerCollapseIn returns false if patch is not visible', () => {
      let {
        multiFilePatch
      } = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.renderStatus(lib_models_patch_patch.DEFERRED);
      }).build();
      let filePatch = multiFilePatch.getFilePatches()[0];
      spec_helpers.assert.isFalse(filePatch.triggerCollapseIn(new lib_models_patch_patchBuffer(), {
        before: [],
        after: []
      }));
    });
    it('triggerCollapseIn does not delete the trailing line if the collapsed patch has no content', () => {
      let {
        multiFilePatch
      } = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.setOldFile(f => f.path('0.txt'));
        fp.addHunk(h => h.added('0'));
      }).addFilePatch(fp => {
        fp.setOldFile(f => f.path('1.txt'));
        fp.setNewFile(f => f.path('1.txt').executable());
        fp.empty();
      }).build();
      spec_helpers.assert.strictEqual(multiFilePatch.getBuffer().getText(), '0');
      multiFilePatch.collapseFilePatch(multiFilePatch.getFilePatches()[1]);
      spec_helpers.assert.strictEqual(multiFilePatch.getBuffer().getText(), '0');
    });
    it('announces the expansion of a collapsed patch', () => {
      let {
        multiFilePatch
      } = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.renderStatus(lib_models_patch_patch.COLLAPSED);
      }).build();
      let filePatch = multiFilePatch.getFilePatches()[0];
      let callback = jasmine.createSpy('spy');
      sub = filePatch.onDidChangeRenderStatus(callback);
      spec_helpers.assert.deepEqual(lib_models_patch_patch.COLLAPSED, filePatch.getRenderStatus());
      multiFilePatch.expandFilePatch(filePatch);
      spec_helpers.assert.deepEqual(lib_models_patch_patch.EXPANDED, filePatch.getRenderStatus());
      spec_helpers.assert.isTrue(spec_helpers.calledWith(callback, filePatch));
    });
    it('does not announce non-changes', () => {
      let {
        multiFilePatch
      } = spec_builder_patch.multiFilePatchBuilder().addFilePatch().build();
      let filePatch = multiFilePatch.getFilePatches()[0];
      let callback = jasmine.createSpy('spy');
      sub = filePatch.onDidChangeRenderStatus(callback);
      spec_helpers.assert.deepEqual(lib_models_patch_patch.EXPANDED, filePatch.getRenderStatus());
      multiFilePatch.expandFilePatch(filePatch);
      spec_helpers.assert.isFalse(callback.wasCalled);
    });
  });
});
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
