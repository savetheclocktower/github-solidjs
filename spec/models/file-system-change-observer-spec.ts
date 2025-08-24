import fs from 'fs';
import path from 'path';

import FileSystemChangeObserver from '../../lib/models/file-system-change-observer';
import Repository from '../../lib/models/repository';
import {
  buildRepository,
  cloneRepository,
  setUpLocalAndRemoteRepositories,
  waitForCondition
} from '../helpers';

describe('FileSystemChangeObserver', function () {
  let observer: FileSystemChangeObserver;
  let changeSpy: any;

  beforeEach(function () {
    // @ts-ignore
    jasmine.useRealClock();
    changeSpy = jasmine.createSpy('spy');
  });

  function createObserver(repository: Repository) {
    observer = new FileSystemChangeObserver(repository);
    observer.onDidChange(changeSpy);
    return observer;
  }

  it('emits an event when a project file is modified, created, or deleted', async function () {
    // this.retries(5); // FLAKE

    const workdirPath = await cloneRepository('three-files');
    const repository = await buildRepository(workdirPath);
    observer = createObserver(repository);
    await observer.start();

    fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'a change\n');
    await waitForCondition(() => changeSpy.callCount > 0);

    changeSpy.reset();
    fs.writeFileSync(path.join(workdirPath, 'new-file.txt'), 'a change\n');
    await waitForCondition(() => changeSpy.callCount > 0);

    changeSpy.reset();
    fs.unlinkSync(path.join(workdirPath, 'a.txt'));
    await waitForCondition(() => changeSpy.callCount > 0);
  });

  it('emits an event when a file is staged or unstaged', async function () {
    const workdirPath = await cloneRepository('three-files');
    const repository = await buildRepository(workdirPath);
    observer = createObserver(repository);
    await observer.start();

    fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'a change\n');
    await repository.git.exec(['add', 'a.txt']);
    await waitForCondition(() => changeSpy.callCount > 0);

    changeSpy.reset();
    await repository.git.exec(['reset', 'a.txt']);
    await waitForCondition(() => changeSpy.callCount > 0);
  });

  it('emits an event when a branch is checked out', async function () {
    const workdirPath = await cloneRepository('three-files');
    const repository = await buildRepository(workdirPath);
    observer = createObserver(repository);
    await observer.start();

    await repository.git.exec(['checkout', '-b', 'new-branch']);
    await waitForCondition(() => changeSpy.callCount > 0);
  });

  it('emits an event when commits are pushed', async function () {
    const { localRepoPath } = await setUpLocalAndRemoteRepositories();
    const repository = await buildRepository(localRepoPath);
    observer = createObserver(repository);
    await observer.start();

    await repository.git.exec(['commit', '--allow-empty', '-m', 'new commit']);

    changeSpy.reset();
    await repository.git.exec(['push', 'origin', 'master']);
    await waitForCondition(() => changeSpy.callCount > 0);
  });

  it('emits an event when a new tracking branch is added after pushing', async function () {
    const { localRepoPath } = await setUpLocalAndRemoteRepositories();
    const repository = await buildRepository(localRepoPath);
    observer = createObserver(repository);
    await observer.start();

    await repository.git.exec(['checkout', '-b', 'new-branch']);

    changeSpy.reset();
    await repository.git.exec([
      'push',
      '--set-upstream',
      'origin',
      'new-branch'
    ]);
    await waitForCondition(() => changeSpy.callCount > 0);
  });

  it('emits an event when commits have been fetched', async function () {
    const { localRepoPath } = await setUpLocalAndRemoteRepositories(undefined, {
      remoteAhead: true
    });
    const repository = await buildRepository(localRepoPath);
    observer = createObserver(repository);
    await observer.start();

    await repository.git.exec(['fetch', 'origin', 'master']);
    await waitForCondition(() => changeSpy.callCount > 0);
  });
});
