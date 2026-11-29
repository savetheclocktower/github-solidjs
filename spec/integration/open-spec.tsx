import path from 'path';

import { commandName } from '../../lib/package-config';

import { assert, useSpecTimeout, waitForCondition } from '../helpers';
import { IntegrationContext, markNotFirstRun, setup, teardown } from './helpers';

describe('integration: opening and closing tabs', () => {
  useSpecTimeout(20000);

  let context: IntegrationContext;
  let dispatch = (name: string) => atom.commands.dispatch(context.workspaceElement, commandName(name));
  let rightDock = () => atom.workspace.getRightDock();
  let gitTab = () => document.querySelector<HTMLElement>('.github-Git');
  let stagingView = () => document.querySelector<HTMLElement>('.github-StagingView');
  let openFile = () => atom.workspace.open(path.join(context.projectDirs[0], 'a.txt'));

  beforeEach(async () => {
    context = await setup({ initialRoots: ['three-files'], initConfigDir: markNotFirstRun, state: { newProject: false } });
  });

  afterEach(async () => {
    await teardown(context);
  });

  it('opens but does not focus the git tab on toggle-git-tab', async () => {
    atom.workspace.getCenter().activate();
    await openFile();
    assert.isNull(gitTab());
    let previousFocus = document.activeElement;
    await dispatch('toggle-git-tab');
    await waitForCondition(() => !!gitTab(), 'the git tab');
    await waitForCondition(() => rightDock().isVisible(), 'the dock shown');
    await waitForCondition(() => previousFocus === document.activeElement, 'focus kept');
  });

  it('reveals an open but hidden git tab on toggle-git-tab', async () => {
    await dispatch('toggle-git-tab');
    await waitForCondition(() => !!gitTab(), 'the git tab');
    rightDock().hide();
    await dispatch('toggle-git-tab');
    assert.isNotNull(gitTab());
    await waitForCondition(() => rightDock().isVisible(), 'the dock shown');
  });

  it('hides an open git tab on toggle-git-tab', async () => {
    await dispatch('toggle-git-tab');
    await waitForCondition(() => !!gitTab() && rightDock().isVisible(), 'the git tab shown');
    await dispatch('toggle-git-tab');
    assert.isNotNull(gitTab());
    await waitForCondition(() => !rightDock().isVisible(), 'the dock hidden');
  });

  it('opens and focuses the git tab on toggle-git-tab-focus', async () => {
    await openFile();
    await dispatch('toggle-git-tab-focus');
    await waitForCondition(() => !!gitTab() && rightDock().isVisible(), 'the git tab shown');
    await waitForCondition(() => gitTab()!.contains(document.activeElement), 'the git tab focused');
  });

  it('focuses a blurred git tab on toggle-git-tab-focus', async () => {
    await dispatch('toggle-git-tab');
    await waitForCondition(() => !!gitTab() && rightDock().isVisible(), 'the git tab shown');
    await waitForCondition(() => !gitTab()!.contains(document.activeElement), 'the git tab blurred');
    await dispatch('toggle-git-tab-focus');
    await waitForCondition(() => !!stagingView()?.contains(document.activeElement), 'the staging view focused');
  });

  it('blurs an open and focused git tab on toggle-git-tab-focus', async () => {
    let editor = await openFile();
    await dispatch('toggle-git-tab-focus');
    await waitForCondition(() => !!stagingView()?.contains(document.activeElement), 'the staging view focused');
    await dispatch('toggle-git-tab-focus');
    assert.isTrue(rightDock().isVisible());
    assert.isNotNull(stagingView());
    await waitForCondition(() => !stagingView()!.contains(document.activeElement), 'the staging view blurred');
    assert.strictEqual(atom.workspace.getActivePaneItem(), editor);
  });
});
