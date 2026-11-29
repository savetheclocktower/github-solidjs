import GitTabItem from '../../lib/items/git-tab-item';
import GithubTabItem from '../../lib/items/github-tab-item';

import { assert, useSpecTimeout, waitForCondition } from '../helpers';
import { IntegrationContext, markFirstRun, markNotFirstRun, setup, teardown } from './helpers';

// Port change: a "later run" serializes the workspace, resets it, sets the
// package up again with the same config directory, and deserializes the
// workspace, instead of building a fresh Atom environment.

describe('integration: package initialization', () => {
  useSpecTimeout(20000);

  let context: IntegrationContext | null = null;

  afterEach(async () => {
    if (context) await teardown(context);
    context = null;
  });

  let rightDockURIs = () => atom.workspace.getRightDock().getPaneItems().map((i) => (i as { getURI(): string }).getURI());
  let paneItemURIs = () => atom.workspace.getPaneItems().map((i) => (i as { getURI?(): string }).getURI?.());
  let bothTabs = [GitTabItem.buildURI(), GithubTabItem.buildURI()];
  let hasBothTabs = () => bothTabs.every((uri) => rightDockURIs().includes(uri));

  it('reveals the tabs on first run when the welcome package has been dismissed', async () => {
    context = await setup({ initConfigDir: markFirstRun, initAtomEnv: () => atom.config.set('welcome.showOnStartup', false) });
    await waitForCondition(hasBothTabs, 'both tabs');
    assert.isTrue(atom.workspace.getRightDock().isVisible());
  });

  it('renders but does not reveal the tabs on first run when the welcome package has not been dismissed', async () => {
    context = await setup({ initConfigDir: markFirstRun, initAtomEnv: () => atom.config.set('welcome.showOnStartup', true) });
    await waitForCondition(hasBothTabs, 'both tabs');
    assert.isFalse(atom.workspace.getRightDock().isVisible());
  });

  it('renders but does not reveal the tabs on new projects after the first run', async () => {
    context = await setup({ initConfigDir: markNotFirstRun, state: {} });
    await waitForCondition(hasBothTabs, 'both tabs');
    assert.isFalse(atom.workspace.getRightDock().isVisible());
  });

  /** Runs once with `first`, changes things, "restarts" with `second`. */
  async function restart(first: object, change: () => Promise<unknown> | unknown, second: object) {
    let prev = await setup({ initConfigDir: markNotFirstRun, ...first });
    await change();
    // Undocumented, but what Pulsar itself calls to save and restore windows.
    let workspace = atom.workspace as unknown as {
      serialize(): object;
      reset(packages: unknown): void;
      deserialize(state: object, deserializers: unknown): void;
    };
    let workspaceState = workspace.serialize();
    await teardown(prev);
    workspace.reset(atom.packages);
    context = await setup({ initConfigDir: markNotFirstRun, configDirPath: prev.configDirPath, ...second });
    workspace.deserialize(workspaceState, atom.deserializers);
  }

  it('respects serialized state on existing projects after the first run', async () => {
    await restart(
      { state: { newProject: false } },
      async () => {
        await atom.workspace.open(GithubTabItem.buildURI(), { searchAllPanes: true });
        atom.workspace.hide(GitTabItem.buildURI());
      },
      { state: { newProject: false } }
    );
    await waitForCondition(() => paneItemURIs().includes(GithubTabItem.buildURI()), 'the GitHub tab');
    assert.notInclude(paneItemURIs(), GitTabItem.buildURI());
  });

  it('honors firstRun from legacy serialized state', async () => {
    await restart(
      { state: { firstRun: true } },
      async () => {
        await waitForCondition(() => bothTabs.every((uri) => paneItemURIs().includes(uri)), 'both tabs');
        let pane = atom.workspace.paneForURI(GitTabItem.buildURI())!;
        pane.destroyItem(pane.itemForURI(GitTabItem.buildURI())!);
      },
      { state: { firstRun: false } }
    );
    await waitForCondition(() => paneItemURIs().includes(GithubTabItem.buildURI()), 'the GitHub tab');
    assert.notInclude(paneItemURIs(), GitTabItem.buildURI());
  });
});
