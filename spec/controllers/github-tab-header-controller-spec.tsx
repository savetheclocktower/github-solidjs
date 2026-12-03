import { Disposable } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import GithubTabHeaderController from '../../lib/controllers/github-tab-header-controller';
import { NULL_AUTHOR } from '../../lib/models/author';

import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof GithubTabHeaderController>;

// Port changes: as in the GitTabHeaderController spec, these read the rendered
// header rather than component state and props. "On update" cases change a
// prop through a store.

describe('GithubTabHeaderController', () => {
  function* createWorkdirs(workdirs: string[]) {
    for (let workdir of workdirs) yield workdir;
  }

  function buildApp(overrides: Partial<Props> = {}) {
    let [props, setProps] = createStore<Props>({
      user: NULL_AUTHOR,
      currentWorkDir: undefined,
      contextLocked: false,
      changeWorkingDirectory: () => {},
      setContextLock: () => {},
      getCurrentWorkDirs: () => createWorkdirs([]),
      onDidChangeWorkDirs: () => new Disposable(),
      ...overrides
    } as Props);
    let result = renderWithPulsar(() => <GithubTabHeaderController {...props} />);
    let select = () => result.container.querySelector('select')!;
    let lock = () => result.container.querySelector<HTMLButtonElement>('.github-Project-lock')!;
    let options = () => Array.from(result.container.querySelectorAll('option')).map((o) => o.value);
    return { ...result, setProps, select, lock, options };
  }

  let disposableSpy = (name: string, dispose = () => {}) =>
    jasmine.createSpy(name).andCallFake(() => new Disposable(dispose));

  it('initializes the workdir options from getCurrentWorkDirs', () => {
    let { options } = buildApp({ getCurrentWorkDirs: () => createWorkdirs(['should be equal']) });
    assert.deepEqual(options(), ['should be equal']);
  });

  it('calls onDidChangeWorkDirs after mount', () => {
    let onDidChangeWorkDirs = disposableSpy('onDidChangeWorkDirs');
    buildApp({ onDidChangeWorkDirs });
    assert.strictEqual(onDidChangeWorkDirs.callCount, 1);
  });

  it('does not call onDidChangeWorkDirs on update', () => {
    let onDidChangeWorkDirs = disposableSpy('onDidChangeWorkDirs');
    let { setProps } = buildApp({ onDidChangeWorkDirs });
    setProps({ onDidChangeWorkDirs, contextLocked: true });
    assert.strictEqual(onDidChangeWorkDirs.callCount, 1);
  });

  it('calls onDidChangeWorkDirs on update to set up a new listener', () => {
    let { setProps } = buildApp({ onDidChangeWorkDirs: disposableSpy('first') });
    let onDidChangeWorkDirs = disposableSpy('second');
    setProps({ onDidChangeWorkDirs });
    assert.strictEqual(onDidChangeWorkDirs.callCount, 1);
  });

  it('calls onDidChangeWorkDirs on update and disposes the old listener', () => {
    let disposeSpy = jasmine.createSpy('dispose');
    let { setProps } = buildApp({ onDidChangeWorkDirs: disposableSpy('first', disposeSpy) });
    let onDidChangeWorkDirs = disposableSpy('second');
    setProps({ onDidChangeWorkDirs });
    assert.strictEqual(onDidChangeWorkDirs.callCount, 1);
    assert.strictEqual(disposeSpy.callCount, 1);
  });

  it('updates workdirs when they change', async () => {
    let workdirs = ['one'];
    let getCurrentWorkDirs = jasmine.createSpy('getCurrentWorkDirs').andCallFake(() => createWorkdirs(workdirs));
    let changeCallback: (() => unknown) | undefined;
    let { options } = buildApp({
      getCurrentWorkDirs,
      onDidChangeWorkDirs: (cb) => {
        changeCallback = cb;
        return new Disposable();
      }
    });
    assert.deepEqual(options(), ['one']);
    let calls = getCurrentWorkDirs.callCount;

    workdirs = ['one', 'two'];
    changeCallback!();

    await waitForCondition(() => options().length === 2, 'updated options');
    assert.deepEqual(options(), ['one', 'two']);
    assert.isTrue(getCurrentWorkDirs.callCount > calls);
  });

  it('handles a lock toggle', async () => {
    let resolveLockChange!: () => void;
    let setContextLock = jasmine
      .createSpy('setContextLock')
      .andReturn(new Promise<void>((resolve) => (resolveLockChange = resolve)));
    let { lock } = buildApp({ currentWorkDir: 'the/workdir', contextLocked: false, setContextLock });

    assert.isNotNull(lock().querySelector('.icon-unlock'));
    assert.isFalse(lock().disabled);

    fireEvent.click(lock());

    assert.isNotNull(lock().querySelector('.icon-lock'));
    assert.isTrue(lock().disabled);
    assert.deepEqual(setContextLock.mostRecentCall.args, ['the/workdir', true]);

    // Ignored while in progress.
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
      .andReturn(new Promise<void>((resolve) => (resolveWorkdirChange = resolve)));
    let { select } = buildApp({
      currentWorkDir: 'original',
      getCurrentWorkDirs: () => createWorkdirs(['original', 'work/dir', 'ig/nored']),
      changeWorkingDirectory
    });

    assert.strictEqual(select().value, 'original');
    assert.isFalse(select().disabled);

    select().value = 'work/dir';
    fireEvent.change(select());

    assert.strictEqual(select().value, 'work/dir');
    assert.isTrue(select().disabled);
    assert.deepEqual(changeWorkingDirectory.mostRecentCall?.args, ['work/dir']);

    // Ignored while in progress.
    select().disabled = false;
    select().value = 'ig/nored';
    fireEvent.change(select());
    assert.strictEqual(changeWorkingDirectory.callCount, 1);

    resolveWorkdirChange();
    await waitForCondition(() => !select().disabled, 'workdir change finishes');
  });

  // pulsar-edit/github#30
  it('follows changes to the current workdir', () => {
    let { select, setProps } = buildApp({
      currentWorkDir: 'a',
      getCurrentWorkDirs: () => createWorkdirs(['a', 'b', 'c'])
    });
    assert.strictEqual(select().value, 'a');
    setProps('currentWorkDir', 'b');
    assert.strictEqual(select().value, 'b');
    setProps('currentWorkDir', 'a');
    assert.strictEqual(select().value, 'a');
  });

  it('keeps the current workdir selected when the workdirs change', async () => {
    let workdirs = ['a', 'b'];
    let changeCallback: (() => unknown) | undefined;
    let { select, options } = buildApp({
      currentWorkDir: 'b',
      getCurrentWorkDirs: () => createWorkdirs(workdirs),
      onDidChangeWorkDirs: (cb) => {
        changeCallback = cb;
        return new Disposable();
      }
    });
    assert.strictEqual(select().value, 'b');

    workdirs = ['c', 'a', 'b'];
    changeCallback!();
    await waitForCondition(() => options().length === 3, 'updated options');
    assert.strictEqual(select().value, 'b');
  });

  it('shows the current workdir after a selection finishes', async () => {
    let { select, setProps } = buildApp({
      currentWorkDir: 'a',
      getCurrentWorkDirs: () => createWorkdirs(['a', 'b', 'c']),
      changeWorkingDirectory: async (workdir: string) => {
        setProps('currentWorkDir', workdir);
      }
    });
    select().value = 'b';
    fireEvent.change(select());
    await waitForCondition(() => !select().disabled, 'workdir change finishes');
    assert.strictEqual(select().value, 'b');

    // The active pane item moves back to `a`.
    setProps('currentWorkDir', 'a');
    assert.strictEqual(select().value, 'a');
  });

  it('disposes on unmount', () => {
    let disposeSpy = jasmine.createSpy('dispose');
    let { unmount } = buildApp({ onDidChangeWorkDirs: disposableSpy('sub', disposeSpy) });
    unmount();
    assert.strictEqual(disposeSpy.callCount, 1);
  });

  it('unmounts without error', () => {
    let { unmount, container } = buildApp();
    unmount();
    assert.strictEqual(container.children.length, 0);
  });
});
