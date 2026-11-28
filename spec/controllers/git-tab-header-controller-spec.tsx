import { Disposable } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import GitTabHeaderController from '../../lib/controllers/git-tab-header-controller';
import Author, { NULL_AUTHOR } from '../../lib/models/author';

import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof GitTabHeaderController>;

// Port changes: the original read the controller's state and the view's props
// through Enzyme; these read the rendered header instead. "On update" cases
// change a prop through a store; "unmounted" means disposed.

describe('GitTabHeaderController', () => {
  function* createWorkdirs(workdirs: string[]) {
    for (let workdir of workdirs) yield workdir;
  }

  function buildApp(overrides: Partial<Props> = {}) {
    let [props, setProps] = createStore<Props>({
      getCommitter: async () => NULL_AUTHOR,
      currentWorkDir: undefined,
      getCurrentWorkDirs: () => createWorkdirs([]),
      changeWorkingDirectory: () => {},
      contextLocked: false,
      setContextLock: () => {},
      onDidClickAvatar: () => {},
      onDidChangeWorkDirs: () => new Disposable(),
      onDidUpdateRepo: () => new Disposable(),
      ...overrides
    });
    let result = renderWithPulsar(() => <GitTabHeaderController {...props} />);
    let select = () => result.container.querySelector('select')!;
    let lock = () =>
      result.container.querySelector<HTMLButtonElement>('.github-Project-lock')!;
    let options = () =>
      Array.from(result.container.querySelectorAll('option')).map((o) => o.value);
    return { ...result, setProps, select, lock, options };
  }

  function disposableSpy(name: string, dispose = () => {}) {
    return jasmine.createSpy(name).andCallFake(() => new Disposable(dispose));
  }

  it('initializes the workdir options from getCurrentWorkDirs', async () => {
    let { options } = buildApp({
      getCurrentWorkDirs: () => createWorkdirs(['should be equal'])
    });
    await waitForCondition(() => options().length === 1, 'options render');
    assert.deepEqual(options(), ['should be equal']);
  });

  it('calls onDidChangeWorkDirs after mount', () => {
    let onDidChangeWorkDirs = disposableSpy('onDidChangeWorkDirs');
    buildApp({ onDidChangeWorkDirs });
    assert.strictEqual(onDidChangeWorkDirs.callCount, 1);
  });

  it('calls onDidUpdateRepo after mount', () => {
    let onDidUpdateRepo = disposableSpy('onDidUpdateRepo');
    buildApp({ onDidUpdateRepo });
    assert.strictEqual(onDidUpdateRepo.callCount, 1);
  });

  it('does not call onDidChangeWorkDirs on update', () => {
    let onDidChangeWorkDirs = disposableSpy('onDidChangeWorkDirs');
    let { setProps } = buildApp({ onDidChangeWorkDirs });
    setProps({ onDidChangeWorkDirs, contextLocked: true });
    assert.strictEqual(onDidChangeWorkDirs.callCount, 1);
  });

  it('calls onDidChangeWorkDirs on update to set up a new listener', () => {
    let { setProps } = buildApp({
      onDidChangeWorkDirs: disposableSpy('first')
    });
    let onDidChangeWorkDirs = disposableSpy('second');
    setProps({ onDidChangeWorkDirs });
    assert.strictEqual(onDidChangeWorkDirs.callCount, 1);
  });

  it('calls onDidUpdateRepo on update to set up a new listener', () => {
    let { setProps } = buildApp({ onDidUpdateRepo: disposableSpy('first') });
    let onDidUpdateRepo = disposableSpy('second');
    setProps({ onDidUpdateRepo });
    assert.strictEqual(onDidUpdateRepo.callCount, 1);
  });

  it('calls onDidChangeWorkDirs on update and disposes the old listener', () => {
    let disposeSpy = jasmine.createSpy('dispose');
    let { setProps } = buildApp({
      onDidChangeWorkDirs: disposableSpy('first', disposeSpy)
    });
    let onDidChangeWorkDirs = disposableSpy('second');
    setProps({ onDidChangeWorkDirs });
    assert.strictEqual(onDidChangeWorkDirs.callCount, 1);
    assert.strictEqual(disposeSpy.callCount, 1);
  });

  it('calls onDidUpdateRepo on update and disposes the old listener', () => {
    let disposeSpy = jasmine.createSpy('dispose');
    let { setProps } = buildApp({
      onDidUpdateRepo: disposableSpy('first', disposeSpy)
    });
    let onDidUpdateRepo = disposableSpy('second');
    setProps({ onDidUpdateRepo });
    assert.strictEqual(onDidUpdateRepo.callCount, 1);
    assert.strictEqual(disposeSpy.callCount, 1);
  });

  it('updates workdirs when they change', async () => {
    let workdirs = ['one'];
    let getCurrentWorkDirs = jasmine
      .createSpy('getCurrentWorkDirs')
      .andCallFake(() => createWorkdirs(workdirs));
    let changeCallback: (() => unknown) | undefined;
    let { options } = buildApp({
      getCurrentWorkDirs,
      onDidChangeWorkDirs: (cb) => {
        changeCallback = cb as () => unknown;
        return new Disposable();
      }
    });
    await waitForCondition(() => options().length === 1, 'first options');

    workdirs = ['one', 'two'];
    changeCallback!();
    await waitForCondition(() => options().length === 2, 'updated options');
    assert.deepEqual(options(), ['one', 'two']);
    assert.strictEqual(getCurrentWorkDirs.callCount, 2);
  });

  it('updates the committer if the method changes', async () => {
    let getCommitter = jasmine
      .createSpy('getCommitter')
      .andCallFake(async () => new Author('upd@te.d', 'updated'));
    let { setProps, container } = buildApp();
    setProps({ getCommitter });
    assert.strictEqual(getCommitter.callCount, 1);
    await waitForCondition(
      () =>
        container.querySelector('img.github-Project-avatar')!.getAttribute('title') ===
        'updated upd@te.d',
      'committer shown'
    );
  });

  it('fetches the committer once and not after disposal', () => {
    let getCommitter = jasmine
      .createSpy('getCommitter')
      .andCallFake(async () => NULL_AUTHOR);
    let { unmount } = buildApp({ getCommitter });
    unmount();
    assert.strictEqual(getCommitter.callCount, 1);
  });

  it('handles a lock toggle', async () => {
    let resolveLockChange!: () => void;
    let setContextLock = jasmine.createSpy('setContextLock').andReturn(
      new Promise<void>((resolve) => {
        resolveLockChange = resolve;
      })
    );
    let { lock } = buildApp({
      currentWorkDir: 'the/workdir',
      contextLocked: false,
      setContextLock
    });

    assert.isNotNull(lock().querySelector('.icon-unlock'));
    assert.isFalse(lock().disabled);

    fireEvent.click(lock());

    assert.isNotNull(lock().querySelector('.icon-lock'));
    assert.isTrue(lock().disabled);
    assert.isTrue(setContextLock.wasCalled);
    assert.deepEqual(setContextLock.mostRecentCall.args, ['the/workdir', true]);

    // Ignored while in progress. (The button is disabled; call the handler's
    // path anyway by dispatching straight to it.)
    lock().disabled = false;
    fireEvent.click(lock());
    assert.strictEqual(setContextLock.callCount, 1);

    resolveLockChange();
    await waitForCondition(() => !lock().disabled, 'lock change finishes');
  });

  it('handles a workdir selection', async () => {
    let resolveWorkdirChange!: () => void;
    let changeWorkingDirectory = jasmine
      .createSpy('changeWorkingDirectory')
      .andReturn(
        new Promise<void>((resolve) => {
          resolveWorkdirChange = resolve;
        })
      );
    let { select, options } = buildApp({
      currentWorkDir: 'original',
      getCurrentWorkDirs: () => createWorkdirs(['original', 'work/dir', 'ig/nored']),
      changeWorkingDirectory
    });
    await waitForCondition(() => options().length === 3, 'options render');

    assert.strictEqual(select().value, 'original');
    assert.isFalse(select().disabled);

    select().value = 'work/dir';
    fireEvent.change(select());

    assert.strictEqual(select().value, 'work/dir');
    assert.isTrue(select().disabled);
    assert.isTrue(changeWorkingDirectory.wasCalled);
    assert.deepEqual(changeWorkingDirectory.mostRecentCall.args, ['work/dir']);

    // Ignored while in progress.
    select().disabled = false;
    select().value = 'ig/nored';
    fireEvent.change(select());
    assert.strictEqual(changeWorkingDirectory.callCount, 1);

    resolveWorkdirChange();
    await waitForCondition(() => !select().disabled, 'workdir change finishes');
  });

  it('unmounts without error', () => {
    let { unmount, container } = buildApp();
    unmount();
    assert.strictEqual(container.children.length, 0);
  });
});
