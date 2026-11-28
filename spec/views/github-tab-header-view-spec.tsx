import { fireEvent } from '@solidjs/testing-library';
import path from 'path';
import { ComponentProps } from 'solid-js';

import { NULL_AUTHOR } from '../../lib/models/author';
import GithubTabHeaderView from '../../lib/views/github-tab-header-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof GithubTabHeaderView>;

describe('GithubTabHeaderView', () => {
  function* createWorkdirs(workdirs: string[]) {
    for (let workdir of workdirs) yield workdir;
  }

  function build(options: Partial<Props> = {}) {
    let props = {
      user: NULL_AUTHOR,
      workdir: null,
      workdirs: createWorkdirs([]),
      contextLocked: false,
      changingWorkDir: false,
      changingLock: false,
      handleWorkDirChange: () => {},
      handleLockToggle: () => {},
      ...options
    } as unknown as Props;
    let { container } = renderWithPulsar(() => <GithubTabHeaderView {...props} />);
    return container;
  }

  describe('with a select listener and paths', () => {
    let container: HTMLElement;
    let select: jasmine.Spy;
    let path1 = path.normalize('test/path/project1');
    let path2 = path.normalize('2nd-test/path/project2');
    let paths = [path1, path2];

    beforeEach(() => {
      select = jasmine.createSpy('handleWorkDirChange');
      container = build({ handleWorkDirChange: select, workdirs: createWorkdirs(paths), workdir: path2 });
    });

    it('renders an option for all given working directories', () => {
      let options = Array.from(container.querySelectorAll('option'));
      assert.lengthOf(options, 2);
      options.forEach((node, index) => {
        assert.strictEqual(node.value, paths[index]);
        assert.strictEqual(node.textContent, path.basename(paths[index]));
      });
    });

    it("selects the current working directory's path", () => {
      assert.strictEqual(container.querySelector('select')!.value, path2);
    });

    it('calls handleWorkDirChange on select', () => {
      let selectEl = container.querySelector('select')!;
      selectEl.value = path1;
      fireEvent.change(selectEl);
      assert.isTrue(select.wasCalled);
      assert.strictEqual(select.mostRecentCall.args[0].target.value, path1);
    });
  });

  describe('context lock control', () => {
    it('renders locked when the lock is engaged', () => {
      let container = build({ contextLocked: true });
      assert.isNotNull(container.querySelector('.github-Project-lock .icon-lock'));
    });

    it('renders unlocked when the lock is disengaged', () => {
      let container = build({ contextLocked: false });
      assert.isNotNull(container.querySelector('.github-Project-lock .icon-unlock'));
    });

    it('calls handleLockToggle when the lock is clicked', () => {
      let handleLockToggle = jasmine.createSpy('handleLockToggle');
      let container = build({ handleLockToggle });
      fireEvent.click(container.querySelector('.github-Project-lock')!);
      assert.isTrue(handleLockToggle.wasCalled);
    });
  });

  describe('when changes are in progress', () => {
    it('disables the workdir select while the workdir is changing', () => {
      let container = build({ changingWorkDir: true });
      assert.isTrue(container.querySelector('select')!.disabled);
    });

    it('disables the context lock toggle while the context lock is changing', () => {
      let container = build({ changingLock: true });
      assert.isTrue(container.querySelector<HTMLButtonElement>('.github-Project-lock')!.disabled);
    });
  });

  describe('with falsish props', () => {
    let container: HTMLElement;

    beforeEach(() => {
      container = build();
    });

    it('renders no options', () => {
      assert.lengthOf(container.querySelectorAll('select option'), 0);
    });

    it('renders an avatar placeholder', () => {
      assert.strictEqual(
        container.querySelector('img.github-Project-avatar')!.getAttribute('src'),
        'atom://github/img/avatar.svg'
      );
    });
  });
});
