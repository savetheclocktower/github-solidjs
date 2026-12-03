import fs from 'fs-extra';
import path from 'path';

import { createDiscardActions, DiscardActions } from '../../lib/controllers/discard-actions';
import MultiFilePatch from '../../lib/models/patch/multi-file-patch';
import Repository from '../../lib/models/repository';
import { multiFilePatchBuilder } from '../builder/patch';
import {
  assert,
  buildRepository,
  cloneRepository,
  dedentJs,
  waitForCondition
} from '../helpers';

// Formerly part of RootController's spec: the actions RootController hands to
// the Git tab and diff views.
describe('discard actions', () => {
  let repository: Repository;
  let confirm: jasmine.Spy;
  let addError: jasmine.Spy;
  let actions: DiscardActions;

  async function setUp(fixture: string) {
    // Pulsar fakes timers in specs; these wait on real git and file I/O.
    jasmine.useRealClock();
    let workdirPath = await cloneRepository(fixture);
    repository = await buildRepository(workdirPath);
    confirm = jasmine.createSpy('confirm');
    addError = spyOn(atom.notifications, 'addError').andCallThrough();
    actions = createDiscardActions({
      repository: () => repository,
      workspace: atom.workspace,
      notifications: atom.notifications,
      confirm: confirm as unknown as typeof atom.confirm
    });
    return workdirPath;
  }

  let read = (filePath: string) => {
    try {
      return fs.readFileSync(filePath, 'utf8');
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw e;
    }
  };
  let firstHunkRows = (mfp: MultiFilePatch, start: number, end: number) =>
    new Set(mfp.getFilePatches()[0].getHunks()[0].getBufferRows().slice(start, end));

  describe('openFiles()', () => {
    it('opens each file, as a pending item only when there is just one', async () => {
      let workdirPath = await setUp('three-files');
      let open = spyOn(atom.workspace, 'open').andCallFake(async () => ({}) as never);

      await actions.openFiles(['file1.txt']);
      assert.deepEqual(open.argsForCall, [[path.join(workdirPath, 'file1.txt'), { pending: true }]]);

      open.reset();
      await actions.openFiles(['file2.txt', 'file3.txt']);
      assert.deepEqual(open.argsForCall, [
        [path.join(workdirPath, 'file2.txt'), { pending: false }],
        [path.join(workdirPath, 'file3.txt'), { pending: false }]
      ]);
    });
  });

  describe('discardLines()', () => {
    it('does nothing for a patch of more than one file', async () => {
      await setUp('three-files');
      let multiFilePatch = multiFilePatchBuilder().addFilePatch().addFilePatch().build().multiFilePatch;
      let apply = spyOn(repository, 'applyPatchToWorkdir').andCallThrough();

      await actions.discardLines(multiFilePatch, new Set([0]));

      assert.isFalse(apply.wasCalled);
    });

    it('discards only if the file has no unsaved changes, and otherwise says why', async () => {
      let workdirPath = await setUp('three-files');
      fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'modification\n');
      let multiFilePatch = await repository.getFilePatchForPath('a.txt');
      let [filePatch] = multiFilePatch.getFilePatches();
      let editor = await atom.workspace.open(path.join(workdirPath, 'a.txt'));
      let apply = spyOn(repository, 'applyPatchToWorkdir').andCallFake(async () => {});
      let rows = filePatch.getHunks()[0].getBufferRows();

      await actions.discardLines(multiFilePatch, new Set([rows[0]]));
      assert.equal(apply.callCount, 1);
      assert.isFalse(addError.wasCalled);

      apply.reset();
      (editor as import('atom').TextEditor).setText('modify contents');
      await actions.discardLines(multiFilePatch, new Set(rows));
      assert.isFalse(apply.wasCalled);
      let [message, { description }] = addError.argsForCall[0];
      assert.strictEqual(message, 'Cannot discard lines.');
      assert.match(description, /You have unsaved changes in/);
    });
  });

  describe('discardWorkDirChangesForPaths()', () => {
    it('discards only if no file has unsaved changes, and otherwise says why', async () => {
      let workdirPath = await setUp('three-files');
      fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'do\n');
      fs.writeFileSync(path.join(workdirPath, 'b.txt'), 'ray\n');
      fs.writeFileSync(path.join(workdirPath, 'c.txt'), 'me\n');
      let editor = (await atom.workspace.open(path.join(workdirPath, 'a.txt'))) as import('atom').TextEditor;
      let discard = spyOn(repository, 'discardWorkDirChangesForPaths').andCallFake(async () => {});

      await actions.discardWorkDirChangesForPaths(['a.txt', 'b.txt', 'c.txt']);
      assert.equal(discard.callCount, 1);
      assert.isFalse(addError.wasCalled);

      discard.reset();
      editor.setText('modify contents');
      await actions.discardWorkDirChangesForPaths(['a.txt', 'b.txt', 'c.txt']);
      assert.isFalse(discard.wasCalled);
      let [message, { description }] = addError.argsForCall[0];
      assert.strictEqual(message, 'Cannot discard changes in selected files.');
      assert.match(description, /You have unsaved changes in.*a\.txt/);
    });

    // pulsar-edit/pulsar#1719: in the original, discarding a deleted file ran
    // `git hash-object` on the missing file and failed before restoring it.
    it('restores a deleted file, and undoing deletes it again', async () => {
      let workdirPath = await setUp('three-files');
      let absFilePath = path.join(workdirPath, 'a.txt');
      let original = read(absFilePath);
      fs.unlinkSync(absFilePath);

      await actions.discardWorkDirChangesForPaths(['a.txt']);
      assert.strictEqual(read(absFilePath), original);
      assert.isFalse(addError.wasCalled);

      await actions.undoLastDiscard();
      await waitForCondition(() => read(absFilePath) === null, 'the file to be deleted again');
      assert.isFalse(addError.wasCalled);
    });
  });

  describe('undoLastDiscard()', () => {
    describe('for one file', () => {
      let multiFilePatch: MultiFilePatch;
      let absFilePath: string;

      beforeEach(async () => {
        let workdirPath = await setUp('multi-line-file');
        absFilePath = path.join(workdirPath, 'sample.js');
        fs.writeFileSync(absFilePath, 'foo\nbar\nbaz\n');
        multiFilePatch = await repository.getFilePatchForPath('sample.js');
      });

      it('reverses the file’s discards, most recent first', async () => {
        let contents1 = read(absFilePath);
        await actions.discardLines(multiFilePatch, firstHunkRows(multiFilePatch, 0, 2), repository);
        let contents2 = read(absFilePath);
        assert.notEqual(contents1, contents2);

        await repository.refresh();
        multiFilePatch = await repository.getFilePatchForPath('sample.js');
        await actions.discardLines(multiFilePatch, firstHunkRows(multiFilePatch, 2, 4));
        let contents3 = read(absFilePath);
        assert.notEqual(contents2, contents3);

        await actions.undoLastDiscard('sample.js');
        await waitForCondition(() => read(absFilePath) === contents2);
        await actions.undoLastDiscard('sample.js');
        await waitForCondition(() => read(absFilePath) === contents1);
      });

      it('does not undo if the file has unsaved changes', async () => {
        await actions.discardLines(multiFilePatch, firstHunkRows(multiFilePatch, 0, 2));
        let editor = (await atom.workspace.open(absFilePath)) as import('atom').TextEditor;
        editor.getBuffer().append('new line');
        let expand = spyOn(repository, 'expandBlobToFile').andCallThrough();
        await repository.refresh();

        await actions.undoLastDiscard('sample.js');

        let [message, { description }] = addError.argsForCall[0];
        assert.strictEqual(message, 'Cannot undo last discard.');
        assert.match(description, /You have unsaved changes./);
        assert.isFalse(expand.wasCalled);
      });

      describe('when the file has changed since the discard', () => {
        it('undoes it if the changes do not conflict', async () => {
          let contents1 = read(absFilePath)!;
          await actions.discardLines(multiFilePatch, firstHunkRows(multiFilePatch, 0, 2));
          let contents2 = read(absFilePath)!;
          assert.notEqual(contents1, contents2);

          let change = '\nchange file contents';
          fs.writeFileSync(absFilePath, contents2 + change);
          await repository.refresh();
          await actions.undoLastDiscard('sample.js');

          await waitForCondition(() => read(absFilePath) === contents1 + change);
        });

        it('asks how to proceed if they conflict, and does as told', async () => {
          await repository.git.exec(['config', 'merge.conflictstyle', 'diff3']);
          let contents1 = read(absFilePath);
          await actions.discardLines(multiFilePatch, firstHunkRows(multiFilePatch, 0, 2));
          let contents2 = read(absFilePath)!;
          assert.notEqual(contents1, contents2);

          let change = '\nchange file contents';
          fs.writeFileSync(absFilePath, change + contents2);
          await repository.refresh();

          // "Cancel"
          confirm.andReturn(2);
          await actions.undoLastDiscard('sample.js');
          assert.equal(confirm.callCount, 1);
          assert.match(confirm.argsForCall[0][0].message, /Undoing will result in conflicts/);
          assert.strictEqual(read(absFilePath), change + contents2);

          // "Open in new file"
          confirm.andReturn(1);
          await actions.undoLastDiscard('sample.js');
          assert.equal(confirm.callCount, 2);
          let activeEditor = atom.workspace.getActiveTextEditor()!;
          assert.match(activeEditor.getFileName()!, /sample.js-/);
          assert.isTrue(activeEditor.getText().includes('<<<<<<<'));
          assert.isTrue(activeEditor.getText().includes('>>>>>>>'));

          // "Merge with conflict markers"
          confirm.andReturn(0);
          await actions.undoLastDiscard('sample.js');
          assert.equal(confirm.callCount, 3);
          await waitForCondition(() => read(absFilePath)!.includes('<<<<<<<'));
          assert.isTrue(read(absFilePath)!.includes('>>>>>>>'));

          let diff = await repository.git.exec(['diff', '--', 'sample.js']);
          assert.strictEqual(
            diff.trimEnd(),
            dedentJs`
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
            `
          );
        });
      });

      it('clears the discard history if its last blob is gone', async () => {
        // As after garbage collection removes the blob.
        await actions.discardLines(multiFilePatch, firstHunkRows(multiFilePatch, 0, 2));
        await repository.refresh();
        let multiFilePatch1 = await repository.getFilePatchForPath('sample.js');
        let { beforeSha } = (await actions.discardLines(multiFilePatch1, firstHunkRows(multiFilePatch1, 2, 4))) as {
          beforeSha: string;
        };
        fs.unlinkSync(path.join(repository.getGitDirectoryPath()!, 'objects', beforeSha.slice(0, 2), beforeSha.slice(2)));
        assert.lengthOf(repository.getDiscardHistory('sample.js'), 2);

        await actions.undoLastDiscard('sample.js');

        let [message, { description }] = addError.argsForCall[0];
        assert.strictEqual(message, 'Discard history has expired.');
        assert.match(description, /Stale discard history has been deleted./);
        assert.lengthOf(repository.getDiscardHistory('sample.js'), 0);
      });
    });

    describe('for every discarded file', () => {
      let workdirPath: string;
      let pathA: string, pathB: string, pathDeleted: string, pathAdded: string;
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
        fs.writeFileSync(pathA, [1, 2, 3, 4, 5, 6, 7, 8, 9].join('\n'));
        fs.writeFileSync(pathB, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'].join('\n'));
        fs.writeFileSync(pathAdded, ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'].join('\n'));
        fs.unlinkSync(pathDeleted);
      });

      it('reverses the discards, most recent first, when they do not conflict', async () => {
        let contents1 = snapshot();
        await actions.discardWorkDirChangesForPaths(['a.txt', 'subdir-1/b.txt']);
        let contents2 = snapshot();
        assert.notDeepEqual(contents1, contents2);
        await actions.discardWorkDirChangesForPaths(['c.txt', 'added-file.txt']);
        assert.notDeepEqual(contents2, snapshot());

        await actions.undoLastDiscard();
        await waitForCondition(() => JSON.stringify(snapshot()) === JSON.stringify(contents2));
        await actions.undoLastDiscard();
        await waitForCondition(() => JSON.stringify(snapshot()) === JSON.stringify(contents1));
      });

      it('does not undo if any of the files has unsaved changes', async () => {
        await actions.discardWorkDirChangesForPaths(['a.txt', 'subdir-1/b.txt', 'c.txt', 'added-file.txt']);
        for (let [p, text] of [
          [pathA, 'stuff'],
          [pathB, 'other stuff'],
          [pathDeleted, 'this stuff'],
          [pathAdded, 'that stuff']
        ]) {
          ((await atom.workspace.open(p)) as import('atom').TextEditor).getBuffer().append(text);
        }
        let expand = spyOn(repository, 'expandBlobToFile').andCallThrough();

        await actions.undoLastDiscard();

        let [message, { description }] = addError.argsForCall[0];
        assert.strictEqual(message, 'Cannot undo last discard.');
        assert.match(description, /You have unsaved changes./);
        for (let name of [/a.txt/, /subdir-1\/b.txt/, /c.txt/, /added-file.txt/]) {
          assert.match(description, name);
        }
        assert.isFalse(expand.wasCalled);
      });

      describe('when the files have changed since the discard', () => {
        let setUpChangedFiles = async () => {
          pathDeleted = path.join(workdirPath, 'deleted-file.txt');
          fs.writeFileSync(pathDeleted, 'this file will be deleted\n');
          await repository.git.exec(['add', '.']);
          await repository.git.exec(['commit', '-m', "commit files lengthy enough that changes don't conflict"]);
          pathAdded = path.join(workdirPath, 'another-added-file.txt');
          fs.writeFileSync(pathA, 'change at beginning\n' + read(pathA));
          fs.writeFileSync(pathB, 'change at beginning\n' + read(pathB));
          fs.unlinkSync(pathDeleted);
          fs.writeFileSync(pathAdded, 'foo\nbar\baz\n');
        };
        let discardAll = () =>
          actions.discardWorkDirChangesForPaths([
            'a.txt',
            'subdir-1/b.txt',
            'deleted-file.txt',
            'another-added-file.txt'
          ]);

        it('undoes them if the changes do not conflict', async () => {
          await setUpChangedFiles();
          let before = snapshot();
          await discardAll();
          fs.writeFileSync(pathA, read(pathA) + 'change at end');
          fs.writeFileSync(pathB, read(pathB) + 'change at end');

          await actions.undoLastDiscard();

          let expected = {
            pathA: before.pathA + 'change at end',
            pathB: before.pathB + 'change at end',
            pathDeleted: before.pathDeleted,
            pathAdded: before.pathAdded
          };
          await waitForCondition(() => JSON.stringify(snapshot()) === JSON.stringify(expected));
        });

        it('asks how to proceed if they conflict, does as told, and marks the conflicts in the index', async () => {
          await setUpChangedFiles();
          await discardAll();
          fs.writeFileSync(pathA, 'conflicting change\n' + read(pathA));
          fs.writeFileSync(pathB, 'conflicting change\n' + read(pathB));
          fs.writeFileSync(pathDeleted, 'conflicting change\n');
          fs.writeFileSync(pathAdded, 'conflicting change\n');
          let afterConflictingChange = snapshot();

          // "Cancel"
          confirm.andReturn(2);
          await actions.undoLastDiscard();
          assert.equal(confirm.callCount, 1);
          assert.match(confirm.argsForCall[0][0].message, /Undoing will result in conflicts/);
          assert.deepEqual(snapshot(), afterConflictingChange);

          // "Open in new file"
          confirm.andReturn(1);
          await actions.undoLastDiscard();
          assert.equal(confirm.callCount, 2);
          let editors = atom.workspace
            .getTextEditors()
            .sort((a, b) => a.getFileName()!.localeCompare(b.getFileName()!));
          assert.lengthOf(editors, 4);
          let [a, added, b, deleted] = editors;
          assert.match(a.getFileName()!, /a.txt-/);
          assert.match(added.getFileName()!, /another-added-file.txt-/);
          assert.match(b.getFileName()!, /b.txt-/);
          assert.match(deleted.getFileName()!, /deleted-file.txt-/);
          for (let editor of [a, added, b]) {
            assert.isTrue(editor.getText().includes('<<<<<<<'));
            assert.isTrue(editor.getText().includes('>>>>>>>'));
          }
          // No markers: "theirs" is a deleted file.
          assert.isFalse(deleted.getText().includes('<<<<<<<'));

          // "Merge with conflict markers"
          confirm.andReturn(0);
          await actions.undoLastDiscard();
          assert.equal(confirm.callCount, 3);
          await waitForCondition(() => read(pathA)!.includes('<<<<<<<'));
          let after = snapshot();
          for (let key of ['pathA', 'pathB', 'pathAdded'] as const) {
            assert.isTrue(after[key]!.includes('<<<<<<<'));
            assert.isTrue(after[key]!.includes('>>>>>>>'));
          }
          assert.isFalse(after.pathDeleted!.includes('<<<<<<<'));

          let unmerged = (await repository.git.exec(['diff', '--name-status', '--diff-filter=U']))
            .trim()
            .split('\n')
            .map((line) => line.split('\t')[1])
            .sort();
          assert.deepEqual(unmerged, ['a.txt', 'another-added-file.txt', 'deleted-file.txt', 'subdir-1/b.txt']);
        });
      });

      it('clears the discard history if its last blob is gone', async () => {
        await actions.discardWorkDirChangesForPaths(['a.txt']);
        let snapshots = (await actions.discardWorkDirChangesForPaths(['subdir-1/b.txt'])) as unknown as Record<
          string,
          { beforeSha: string }
        >;
        let { beforeSha } = snapshots['subdir-1/b.txt'];
        fs.unlinkSync(path.join(repository.getGitDirectoryPath()!, 'objects', beforeSha.slice(0, 2), beforeSha.slice(2)));
        assert.lengthOf(repository.getDiscardHistory(), 2);

        await actions.undoLastDiscard();

        let [message, { description }] = addError.argsForCall[0];
        assert.strictEqual(message, 'Discard history has expired.');
        assert.match(description, /Stale discard history has been deleted./);
        assert.lengthOf(repository.getDiscardHistory(), 0);
      });
    });
  });
});
