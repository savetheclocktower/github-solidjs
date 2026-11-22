import { FilesystemChangeEvent } from 'atom';
import { CompositeDisposable, Disposable } from 'event-kit';
import path from 'path';

import { PromptCallback } from '../../lib/git-prompt-server';
import WorkdirContext from '../../lib/models/workdir-context';
import { cloneRepository } from '../helpers';
import { assert } from '../helpers';

describe('WorkdirContext', function () {
  let context: WorkdirContext;
  let workingDirectory: string;
  let subs: CompositeDisposable;
  let mockPromptCallback: PromptCallback;

  beforeEach(async function () {
    workingDirectory = await cloneRepository('three-files');
    subs = new CompositeDisposable();

    spyOn(window, 'addEventListener').andCallThrough();
    spyOn(window, 'removeEventListener').andCallThrough();

    spyOn(atom.workspace, 'observeTextEditors').andCallFake(
      () => new Disposable()
    );

    mockPromptCallback = async (_query) => ({ password: 'x' });

    context = new WorkdirContext(workingDirectory, {
      window,
      workspace: atom.workspace,
      promptCallback: mockPromptCallback
    });
  });

  afterEach(async function () {
    if (context) await context.destroy();
    subs.dispose();
  });

  it('returns synchronous models in their initial states', function () {
    assert.isTrue(context.getRepository().isLoading());
    assert.isTrue(context.getResolutionProgress().isEmpty());
    assert.isFalse(context.getChangeObserver().isStarted());
  });

  it('starts the change observer after the repository loads', async function () {
    const observer = context.getChangeObserver();
    await context.getObserverStartedPromise();
    assert.isTrue(observer.isStarted());
  });

  it('configures the repository with a prompt callback', async function () {
    const repo = context.getRepository();
    await repo.getLoadPromise();

    // @ts-ignore Proxy
    for (const strategy of repo.git.getImplementers()) {
      assert.strictEqual(strategy.prompt, mockPromptCallback);
    }
  });

  it('notifies the repository on any filesystem change', async function () {
    const repo = context.getRepository();
    await context.getRepositoryStatePromise('Present');

    spyOn(repo, 'observeFilesystemChange').andCallThrough();

    const events = [
      { path: path.join('a', 'b', 'c'), action: 'modified' }
    ] satisfies FilesystemChangeEvent;
    context.getChangeObserver().didChange(events);

    expect(repo.observeFilesystemChange).toHaveBeenCalledWith(events);
  });

  it('re-emits an event on workdir or head change', async function () {
    const listener = jasmine.createSpy('listener');
    subs.add(context.onDidChangeWorkdirOrHead(listener));

    await context.getRepositoryStatePromise('Present');

    context.getChangeObserver().didChangeWorkdirOrHead();
    expect(listener).toHaveBeenCalled();
  });

  it('destroys the repository on destroy()', async function () {
    await context.getRepositoryStatePromise('Present');
    const repo = context.getRepository();

    await context.destroy();
    assert.isTrue(repo.isDestroyed());
  });

  it('stops the change observer on destroy()', async function () {
    await context.getObserverStartedPromise();

    await context.destroy();
    assert.isFalse(context.getChangeObserver().isStarted());
  });

  it('can be destroyed twice', async function () {
    assert.isFalse(context.isDestroyed());

    await context.destroy();
    assert.isTrue(context.isDestroyed());

    await context.destroy();
    assert.isTrue(context.isDestroyed());
  });

  it('exports a singleton containing a Repository in the absent state', function () {
    assert.isTrue(WorkdirContext.absent().getRepository().isAbsent());
  });

  it('can be constructed containing an undetermined Repository that acts absent', function () {
    const undetermined = WorkdirContext.guess({});
    assert.isTrue(undetermined.getRepository().isUndetermined());
    assert.isFalse(undetermined.getRepository().showGitTabLoading());
    assert.isTrue(undetermined.getRepository().showGitTabInit());
  });

  it("can be constructed containing an undetermined Repository that acts like it's loading", function () {
    const undetermined = WorkdirContext.guess({ projectPathCount: 1 });
    assert.isTrue(undetermined.getRepository().isUndetermined());
    assert.isTrue(undetermined.getRepository().showGitTabLoading());
    assert.isFalse(undetermined.getRepository().showGitTabInit());
  });
});
