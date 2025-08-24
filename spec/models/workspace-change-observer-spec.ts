import { TextEditor, Workspace } from 'atom';
import fs from 'fs-extra';
import path from 'path';

import Repository from '../../lib/models/repository';
import WorkspaceChangeObserver from '../../lib/models/workspace-change-observer';
import { buildRepository, cloneRepository, waitForCondition } from '../helpers';
import { assert } from '../helpers';

// TODO: Revisit when I get the custom test runner going.
xdescribe('WorkspaceChangeObserver', function () {
  let atomEnv: typeof atom;
  let workspace: Workspace;
  let observer: WorkspaceChangeObserver;
  let changeSpy: jasmine.Spy;

  beforeEach(function () {
    atomEnv = global.buildAtomEnvironment();
    atomEnv.config.set('core.fileSystemWatcher', 'native');
    workspace = atomEnv.workspace;
    changeSpy = jasmine.createSpy('change');
  });

  function createObserver(repository: Repository) {
    observer = new WorkspaceChangeObserver(window, workspace, repository);
    observer.onDidChange(changeSpy);
    return observer;
  }

  afterEach(async function () {
    if (observer) {
      await observer.destroy();
    }
    // @ts-ignore Fix types
    atomEnv.destroy();
  });

  it('emits a change event when the window is focused', async function () {
    const workdirPath = await cloneRepository('three-files');
    const repository = await buildRepository(workdirPath);
    createObserver(repository);

    window.dispatchEvent(new FocusEvent('focus'));
    expect(changeSpy).not.toHaveBeenCalled();

    await observer.start();
    window.dispatchEvent(new FocusEvent('focus'));
    await waitForCondition(() => changeSpy.callCount > 0);
  });

  it('emits a change event when a staging action takes place', async function () {
    const workdirPath = await cloneRepository('three-files');
    const repository = await buildRepository(workdirPath);
    createObserver(repository);
    await observer.start();

    await fs.writeFile(path.join(workdirPath, 'a.txt'), 'change', {
      encoding: 'utf8'
    });
    await repository.stageFiles(['a.txt']);

    await waitForCondition(() => changeSpy.callCount > 0);
  });

  it('emits a change event when a buffer belonging to the project directory changes', async function () {
    const workdirPath = await cloneRepository('three-files');
    const repository = await buildRepository(workdirPath);
    const editor = (await workspace.open(
      path.join(workdirPath, 'a.txt')
    )) as TextEditor;

    createObserver(repository);
    await observer.start();

    editor.setText('change');
    await editor.save();
    await waitForCondition(() => changeSpy.callCount > 0);

    changeSpy.reset();
    editor.getBuffer().reload();
    await waitForCondition(() => changeSpy.callCount > 0);

    changeSpy.reset();
    editor.destroy();
    await waitForCondition(() => changeSpy.callCount > 0);
  });

  describe('when a buffer is renamed', function () {
    it('emits a change event with the new path', async function () {
      const workdirPath = await cloneRepository('three-files');
      const repository = await buildRepository(workdirPath);
      const editor = (await workspace.open(
        path.join(workdirPath, 'a.txt')
      )) as TextEditor;

      createObserver(repository);
      await observer.start();

      editor.getBuffer().setPath(path.join(workdirPath, 'renamed-path.txt'));

      editor.setText('change');
      await editor.save();
      await waitForCondition(() => {
        return changeSpy.calls.some(({ args }) => {
          return (
            args[0].path === path.join(workdirPath, 'renamed-path.txt') &&
            args[0] === path.join(workdirPath, 'a.txt') &&
            args[0].action === 'renamed'
          );
        });
      });
    });
  });

  it("doesn't emit events for unsaved files", async function () {
    const workdirPath = await cloneRepository('three-files');
    const repository = await buildRepository(workdirPath);
    const editor = await workspace.open();

    createObserver(repository);
    await observer.start();

    assert.doesNotThrow(() => editor.destroy());
  });
});
