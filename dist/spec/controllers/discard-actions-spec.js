'use strict';

var index = require('../../index.js');
var path = require('path');
var lib_controllers_discardActions = require('../../lib/controllers/discard-actions.js');
var spec_builder_patch = require('../builder/patch.js');
var spec_helpers = require('../helpers.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../../composite-git-strategy.js');
require('os');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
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
require('../../web.js');
require('../../solid.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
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

// Formerly part of RootController's spec: the actions RootController hands to
// the Git tab and diff views.
describe('discard actions', () => {
  let repository;
  let confirm;
  let addError;
  let actions;
  async function setUp(fixture) {
    // Pulsar fakes timers in specs; these wait on real git and file I/O.
    jasmine.useRealClock();
    let workdirPath = await spec_helpers.cloneRepository(fixture);
    repository = await spec_helpers.buildRepository(workdirPath);
    confirm = jasmine.createSpy('confirm');
    addError = spyOn(atom.notifications, 'addError').andCallThrough();
    actions = lib_controllers_discardActions.createDiscardActions({
      repository: () => repository,
      workspace: atom.workspace,
      notifications: atom.notifications,
      confirm: confirm
    });
    return workdirPath;
  }
  let read = filePath => {
    try {
      return index.fs.readFileSync(filePath, 'utf8');
    } catch (e) {
      if (e.code === 'ENOENT') return null;
      throw e;
    }
  };
  let firstHunkRows = (mfp, start, end) => new Set(mfp.getFilePatches()[0].getHunks()[0].getBufferRows().slice(start, end));
  describe('openFiles()', () => {
    it('opens each file, as a pending item only when there is just one', async () => {
      let workdirPath = await setUp('three-files');
      let open = spyOn(atom.workspace, 'open').andCallFake(async () => ({}));
      await actions.openFiles(['file1.txt']);
      spec_helpers.assert.deepEqual(open.argsForCall, [[path.join(workdirPath, 'file1.txt'), {
        pending: true
      }]]);
      open.reset();
      await actions.openFiles(['file2.txt', 'file3.txt']);
      spec_helpers.assert.deepEqual(open.argsForCall, [[path.join(workdirPath, 'file2.txt'), {
        pending: false
      }], [path.join(workdirPath, 'file3.txt'), {
        pending: false
      }]]);
    });
  });
  describe('discardLines()', () => {
    it('does nothing for a patch of more than one file', async () => {
      await setUp('three-files');
      let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch().addFilePatch().build().multiFilePatch;
      let apply = spyOn(repository, 'applyPatchToWorkdir').andCallThrough();
      await actions.discardLines(multiFilePatch, new Set([0]));
      spec_helpers.assert.isFalse(apply.wasCalled);
    });
    it('discards only if the file has no unsaved changes, and otherwise says why', async () => {
      let workdirPath = await setUp('three-files');
      index.fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'modification\n');
      let multiFilePatch = await repository.getFilePatchForPath('a.txt');
      let [filePatch] = multiFilePatch.getFilePatches();
      let editor = await atom.workspace.open(path.join(workdirPath, 'a.txt'));
      let apply = spyOn(repository, 'applyPatchToWorkdir').andCallFake(async () => {});
      let rows = filePatch.getHunks()[0].getBufferRows();
      await actions.discardLines(multiFilePatch, new Set([rows[0]]));
      spec_helpers.assert.equal(apply.callCount, 1);
      spec_helpers.assert.isFalse(addError.wasCalled);
      apply.reset();
      editor.setText('modify contents');
      await actions.discardLines(multiFilePatch, new Set(rows));
      spec_helpers.assert.isFalse(apply.wasCalled);
      let [message, {
        description
      }] = addError.argsForCall[0];
      spec_helpers.assert.strictEqual(message, 'Cannot discard lines.');
      spec_helpers.assert.match(description, /You have unsaved changes in/);
    });
  });
  describe('discardWorkDirChangesForPaths()', () => {
    it('discards only if no file has unsaved changes, and otherwise says why', async () => {
      let workdirPath = await setUp('three-files');
      index.fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'do\n');
      index.fs.writeFileSync(path.join(workdirPath, 'b.txt'), 'ray\n');
      index.fs.writeFileSync(path.join(workdirPath, 'c.txt'), 'me\n');
      let editor = await atom.workspace.open(path.join(workdirPath, 'a.txt'));
      let discard = spyOn(repository, 'discardWorkDirChangesForPaths').andCallFake(async () => {});
      await actions.discardWorkDirChangesForPaths(['a.txt', 'b.txt', 'c.txt']);
      spec_helpers.assert.equal(discard.callCount, 1);
      spec_helpers.assert.isFalse(addError.wasCalled);
      discard.reset();
      editor.setText('modify contents');
      await actions.discardWorkDirChangesForPaths(['a.txt', 'b.txt', 'c.txt']);
      spec_helpers.assert.isFalse(discard.wasCalled);
      let [message, {
        description
      }] = addError.argsForCall[0];
      spec_helpers.assert.strictEqual(message, 'Cannot discard changes in selected files.');
      spec_helpers.assert.match(description, /You have unsaved changes in.*a\.txt/);
    });
    // pulsar-edit/pulsar#1719: in the original, discarding a deleted file ran
    // `git hash-object` on the missing file and failed before restoring it.
    it('restores a deleted file, and undoing deletes it again', async () => {
      let workdirPath = await setUp('three-files');
      let absFilePath = path.join(workdirPath, 'a.txt');
      let original = read(absFilePath);
      index.fs.unlinkSync(absFilePath);
      await actions.discardWorkDirChangesForPaths(['a.txt']);
      spec_helpers.assert.strictEqual(read(absFilePath), original);
      spec_helpers.assert.isFalse(addError.wasCalled);
      await actions.undoLastDiscard();
      await spec_helpers.waitForCondition(() => read(absFilePath) === null, 'the file to be deleted again');
      spec_helpers.assert.isFalse(addError.wasCalled);
    });
  });
  describe('undoLastDiscard()', () => {
    describe('for one file', () => {
      let multiFilePatch;
      let absFilePath;
      beforeEach(async () => {
        let workdirPath = await setUp('multi-line-file');
        absFilePath = path.join(workdirPath, 'sample.js');
        index.fs.writeFileSync(absFilePath, 'foo\nbar\nbaz\n');
        multiFilePatch = await repository.getFilePatchForPath('sample.js');
      });
      it('reverses the file’s discards, most recent first', async () => {
        let contents1 = read(absFilePath);
        await actions.discardLines(multiFilePatch, firstHunkRows(multiFilePatch, 0, 2), repository);
        let contents2 = read(absFilePath);
        spec_helpers.assert.notEqual(contents1, contents2);
        await repository.refresh();
        multiFilePatch = await repository.getFilePatchForPath('sample.js');
        await actions.discardLines(multiFilePatch, firstHunkRows(multiFilePatch, 2, 4));
        let contents3 = read(absFilePath);
        spec_helpers.assert.notEqual(contents2, contents3);
        await actions.undoLastDiscard('sample.js');
        await spec_helpers.waitForCondition(() => read(absFilePath) === contents2);
        await actions.undoLastDiscard('sample.js');
        await spec_helpers.waitForCondition(() => read(absFilePath) === contents1);
      });
      it('does not undo if the file has unsaved changes', async () => {
        await actions.discardLines(multiFilePatch, firstHunkRows(multiFilePatch, 0, 2));
        let editor = await atom.workspace.open(absFilePath);
        editor.getBuffer().append('new line');
        let expand = spyOn(repository, 'expandBlobToFile').andCallThrough();
        await repository.refresh();
        await actions.undoLastDiscard('sample.js');
        let [message, {
          description
        }] = addError.argsForCall[0];
        spec_helpers.assert.strictEqual(message, 'Cannot undo last discard.');
        spec_helpers.assert.match(description, /You have unsaved changes./);
        spec_helpers.assert.isFalse(expand.wasCalled);
      });
      describe('when the file has changed since the discard', () => {
        it('undoes it if the changes do not conflict', async () => {
          let contents1 = read(absFilePath);
          await actions.discardLines(multiFilePatch, firstHunkRows(multiFilePatch, 0, 2));
          let contents2 = read(absFilePath);
          spec_helpers.assert.notEqual(contents1, contents2);
          let change = '\nchange file contents';
          index.fs.writeFileSync(absFilePath, contents2 + change);
          await repository.refresh();
          await actions.undoLastDiscard('sample.js');
          await spec_helpers.waitForCondition(() => read(absFilePath) === contents1 + change);
        });
        it('asks how to proceed if they conflict, and does as told', async () => {
          await repository.git.exec(['config', 'merge.conflictstyle', 'diff3']);
          let contents1 = read(absFilePath);
          await actions.discardLines(multiFilePatch, firstHunkRows(multiFilePatch, 0, 2));
          let contents2 = read(absFilePath);
          spec_helpers.assert.notEqual(contents1, contents2);
          let change = '\nchange file contents';
          index.fs.writeFileSync(absFilePath, change + contents2);
          await repository.refresh();
          // "Cancel"
          confirm.andReturn(2);
          await actions.undoLastDiscard('sample.js');
          spec_helpers.assert.equal(confirm.callCount, 1);
          spec_helpers.assert.match(confirm.argsForCall[0][0].message, /Undoing will result in conflicts/);
          spec_helpers.assert.strictEqual(read(absFilePath), change + contents2);
          // "Open in new file"
          confirm.andReturn(1);
          await actions.undoLastDiscard('sample.js');
          spec_helpers.assert.equal(confirm.callCount, 2);
          let activeEditor = atom.workspace.getActiveTextEditor();
          spec_helpers.assert.match(activeEditor.getFileName(), /sample.js-/);
          spec_helpers.assert.isTrue(activeEditor.getText().includes('<<<<<<<'));
          spec_helpers.assert.isTrue(activeEditor.getText().includes('>>>>>>>'));
          // "Merge with conflict markers"
          confirm.andReturn(0);
          await actions.undoLastDiscard('sample.js');
          spec_helpers.assert.equal(confirm.callCount, 3);
          await spec_helpers.waitForCondition(() => read(absFilePath).includes('<<<<<<<'));
          spec_helpers.assert.isTrue(read(absFilePath).includes('>>>>>>>'));
          let diff = await repository.git.exec(['diff', '--', 'sample.js']);
          spec_helpers.assert.strictEqual(diff.trimEnd(), spec_helpers.dedentJs`
              diff --cc sample.js
              index 0443956,86e041d..0000000
              --- a/sample.js
              +++ b/sample.js
              @@@ -1,6 -1,3 +1,12 @@@
              ++<<<<<<< current
               +
               +change file contentsconst quicksort = function() {
               +  const sort = function(items) {
              ++||||||| after discard
              ++const quicksort = function() {
              ++  const sort = function(items) {
              ++=======
              ++>>>>>>> before discard
                foo
                bar
                baz
            `);
        });
      });
      it('clears the discard history if its last blob is gone', async () => {
        // As after garbage collection removes the blob.
        await actions.discardLines(multiFilePatch, firstHunkRows(multiFilePatch, 0, 2));
        await repository.refresh();
        let multiFilePatch1 = await repository.getFilePatchForPath('sample.js');
        let {
          beforeSha
        } = await actions.discardLines(multiFilePatch1, firstHunkRows(multiFilePatch1, 2, 4));
        index.fs.unlinkSync(path.join(repository.getGitDirectoryPath(), 'objects', beforeSha.slice(0, 2), beforeSha.slice(2)));
        spec_helpers.assert.lengthOf(repository.getDiscardHistory('sample.js'), 2);
        await actions.undoLastDiscard('sample.js');
        let [message, {
          description
        }] = addError.argsForCall[0];
        spec_helpers.assert.strictEqual(message, 'Discard history has expired.');
        spec_helpers.assert.match(description, /Stale discard history has been deleted./);
        spec_helpers.assert.lengthOf(repository.getDiscardHistory('sample.js'), 0);
      });
    });
    describe('for every discarded file', () => {
      let workdirPath;
      let pathA, pathB, pathDeleted, pathAdded;
      let snapshot = () => ({
        pathA: read(pathA),
        pathB: read(pathB),
        pathDeleted: read(pathDeleted),
        pathAdded: read(pathAdded)
      });
      beforeEach(async () => {
        workdirPath = await setUp('three-files');
        pathA = path.join(workdirPath, 'a.txt');
        pathB = path.join(workdirPath, 'subdir-1', 'b.txt');
        pathDeleted = path.join(workdirPath, 'c.txt');
        pathAdded = path.join(workdirPath, 'added-file.txt');
        index.fs.writeFileSync(pathA, [1, 2, 3, 4, 5, 6, 7, 8, 9].join('\n'));
        index.fs.writeFileSync(pathB, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'].join('\n'));
        index.fs.writeFileSync(pathAdded, ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'].join('\n'));
        index.fs.unlinkSync(pathDeleted);
      });
      it('reverses the discards, most recent first, when they do not conflict', async () => {
        let contents1 = snapshot();
        await actions.discardWorkDirChangesForPaths(['a.txt', 'subdir-1/b.txt']);
        let contents2 = snapshot();
        spec_helpers.assert.notDeepEqual(contents1, contents2);
        await actions.discardWorkDirChangesForPaths(['c.txt', 'added-file.txt']);
        spec_helpers.assert.notDeepEqual(contents2, snapshot());
        await actions.undoLastDiscard();
        await spec_helpers.waitForCondition(() => JSON.stringify(snapshot()) === JSON.stringify(contents2));
        await actions.undoLastDiscard();
        await spec_helpers.waitForCondition(() => JSON.stringify(snapshot()) === JSON.stringify(contents1));
      });
      it('does not undo if any of the files has unsaved changes', async () => {
        await actions.discardWorkDirChangesForPaths(['a.txt', 'subdir-1/b.txt', 'c.txt', 'added-file.txt']);
        for (let [p, text] of [[pathA, 'stuff'], [pathB, 'other stuff'], [pathDeleted, 'this stuff'], [pathAdded, 'that stuff']]) {
          (await atom.workspace.open(p)).getBuffer().append(text);
        }
        let expand = spyOn(repository, 'expandBlobToFile').andCallThrough();
        await actions.undoLastDiscard();
        let [message, {
          description
        }] = addError.argsForCall[0];
        spec_helpers.assert.strictEqual(message, 'Cannot undo last discard.');
        spec_helpers.assert.match(description, /You have unsaved changes./);
        for (let name of [/a.txt/, /subdir-1\/b.txt/, /c.txt/, /added-file.txt/]) {
          spec_helpers.assert.match(description, name);
        }
        spec_helpers.assert.isFalse(expand.wasCalled);
      });
      describe('when the files have changed since the discard', () => {
        let setUpChangedFiles = async () => {
          pathDeleted = path.join(workdirPath, 'deleted-file.txt');
          index.fs.writeFileSync(pathDeleted, 'this file will be deleted\n');
          await repository.git.exec(['add', '.']);
          await repository.git.exec(['commit', '-m', "commit files lengthy enough that changes don't conflict"]);
          pathAdded = path.join(workdirPath, 'another-added-file.txt');
          index.fs.writeFileSync(pathA, 'change at beginning\n' + read(pathA));
          index.fs.writeFileSync(pathB, 'change at beginning\n' + read(pathB));
          index.fs.unlinkSync(pathDeleted);
          index.fs.writeFileSync(pathAdded, 'foo\nbar\baz\n');
        };
        let discardAll = () => actions.discardWorkDirChangesForPaths(['a.txt', 'subdir-1/b.txt', 'deleted-file.txt', 'another-added-file.txt']);
        it('undoes them if the changes do not conflict', async () => {
          await setUpChangedFiles();
          let before = snapshot();
          await discardAll();
          index.fs.writeFileSync(pathA, read(pathA) + 'change at end');
          index.fs.writeFileSync(pathB, read(pathB) + 'change at end');
          await actions.undoLastDiscard();
          let expected = {
            pathA: before.pathA + 'change at end',
            pathB: before.pathB + 'change at end',
            pathDeleted: before.pathDeleted,
            pathAdded: before.pathAdded
          };
          await spec_helpers.waitForCondition(() => JSON.stringify(snapshot()) === JSON.stringify(expected));
        });
        it('asks how to proceed if they conflict, does as told, and marks the conflicts in the index', async () => {
          await setUpChangedFiles();
          await discardAll();
          index.fs.writeFileSync(pathA, 'conflicting change\n' + read(pathA));
          index.fs.writeFileSync(pathB, 'conflicting change\n' + read(pathB));
          index.fs.writeFileSync(pathDeleted, 'conflicting change\n');
          index.fs.writeFileSync(pathAdded, 'conflicting change\n');
          let afterConflictingChange = snapshot();
          // "Cancel"
          confirm.andReturn(2);
          await actions.undoLastDiscard();
          spec_helpers.assert.equal(confirm.callCount, 1);
          spec_helpers.assert.match(confirm.argsForCall[0][0].message, /Undoing will result in conflicts/);
          spec_helpers.assert.deepEqual(snapshot(), afterConflictingChange);
          // "Open in new file"
          confirm.andReturn(1);
          await actions.undoLastDiscard();
          spec_helpers.assert.equal(confirm.callCount, 2);
          let editors = atom.workspace.getTextEditors().sort((a, b) => a.getFileName().localeCompare(b.getFileName()));
          spec_helpers.assert.lengthOf(editors, 4);
          let [a, added, b, deleted] = editors;
          spec_helpers.assert.match(a.getFileName(), /a.txt-/);
          spec_helpers.assert.match(added.getFileName(), /another-added-file.txt-/);
          spec_helpers.assert.match(b.getFileName(), /b.txt-/);
          spec_helpers.assert.match(deleted.getFileName(), /deleted-file.txt-/);
          for (let editor of [a, added, b]) {
            spec_helpers.assert.isTrue(editor.getText().includes('<<<<<<<'));
            spec_helpers.assert.isTrue(editor.getText().includes('>>>>>>>'));
          }
          // No markers: "theirs" is a deleted file.
          spec_helpers.assert.isFalse(deleted.getText().includes('<<<<<<<'));
          // "Merge with conflict markers"
          confirm.andReturn(0);
          await actions.undoLastDiscard();
          spec_helpers.assert.equal(confirm.callCount, 3);
          await spec_helpers.waitForCondition(() => read(pathA).includes('<<<<<<<'));
          let after = snapshot();
          for (let key of ['pathA', 'pathB', 'pathAdded']) {
            spec_helpers.assert.isTrue(after[key].includes('<<<<<<<'));
            spec_helpers.assert.isTrue(after[key].includes('>>>>>>>'));
          }
          spec_helpers.assert.isFalse(after.pathDeleted.includes('<<<<<<<'));
          let unmerged = (await repository.git.exec(['diff', '--name-status', '--diff-filter=U'])).trim().split('\n').map(line => line.split('\t')[1]).sort();
          spec_helpers.assert.deepEqual(unmerged, ['a.txt', 'another-added-file.txt', 'deleted-file.txt', 'subdir-1/b.txt']);
        });
      });
      it('clears the discard history if its last blob is gone', async () => {
        await actions.discardWorkDirChangesForPaths(['a.txt']);
        let snapshots = await actions.discardWorkDirChangesForPaths(['subdir-1/b.txt']);
        let {
          beforeSha
        } = snapshots['subdir-1/b.txt'];
        index.fs.unlinkSync(path.join(repository.getGitDirectoryPath(), 'objects', beforeSha.slice(0, 2), beforeSha.slice(2)));
        spec_helpers.assert.lengthOf(repository.getDiscardHistory(), 2);
        await actions.undoLastDiscard();
        let [message, {
          description
        }] = addError.argsForCall[0];
        spec_helpers.assert.strictEqual(message, 'Discard history has expired.');
        spec_helpers.assert.match(description, /Stale discard history has been deleted./);
        spec_helpers.assert.lengthOf(repository.getDiscardHistory(), 0);
      });
    });
  });
});
