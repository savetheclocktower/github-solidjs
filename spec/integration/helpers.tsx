// Shared setup for the integration specs: the whole package, activated in
// the spec window's own Pulsar environment.
//
// Port change: the original built a separate Atom environment per test, and
// so constructed `GithubPackage` by hand (skipping its stylesheets, keymaps,
// and menus). Much of the package reaches the global `atom` directly, so
// these specs activate it with `atom.packages.activatePackage` against the
// spec window's environment instead; Pulsar's spec helper
// resets that environment (`atom.reset()`) after every spec. A "restart" is
// simulated by serializing and deserializing the workspace, as Pulsar does.

import fs from 'fs-extra';
import path from 'path';
import temp from 'temp';

import GithubPackage from '../../lib/github-package';
import GitHubLoginModel from '../../lib/models/github-login-model';
import { PACKAGE_NAME } from '../../lib/package-config';

import { cloneRepository } from '../helpers';

// The package's root directory, from `dist/spec/integration`.
const PACKAGE_ROOT = path.resolve(__dirname, '..', '..', '..');

export interface IntegrationOptions {
  /** Fixture repositories to clone and open as project folders. */
  initialRoots?: string[];
  /** Called with the package's config directory before it activates. */
  initConfigDir?(configDirPath: string): Promise<unknown>;
  /** Called before the package is created. */
  initAtomEnv?(): Promise<unknown> | unknown;
  /** Simulated package state from a previous run. */
  state?: Record<string, unknown>;
  /** A config directory to reuse (to simulate a later run). */
  configDirPath?: string;
}

export interface IntegrationContext {
  githubPackage: GithubPackage;
  loginModel: GitHubLoginModel;
  projectDirs: string[];
  configDirPath: string;
  workspaceElement: HTMLElement;
  disposables: Array<{ dispose(): void }>;
}

export async function setup(options: IntegrationOptions = {}): Promise<IntegrationContext> {
  jasmine.useRealClock();
  if (!(jasmine as unknown as { isSpy(f: unknown): boolean }).isSpy(console.warn)) spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.

  let workspaceElement = atom.views.getView(atom.workspace);
  jasmine.attachToDOM(workspaceElement);
  // `#jasmine-content` has no height of its own, and the workspace's flex
  // layout gives it no intrinsic height either, so without this every editor
  // in these specs is 0px tall.
  workspaceElement.style.height = '600px';
  workspaceElement.focus();

  await options.initAtomEnv?.();

  let projectDirs = await Promise.all((options.initialRoots ?? []).map((fixture) => cloneRepository(fixture)));
  (atom.project.setPaths as (paths: string[], options: object) => void)(projectDirs, { mustExist: true, exact: true });

  let configDirPath = options.configDirPath ?? temp.mkdirSync('github-config-');
  await options.initConfigDir?.(configDirPath);

  // The package reads its config directory from `atom.getConfigDirPath()`.
  // (A "restart" calls `setup` twice in one spec, so the spy may exist.)
  let getConfigDirPath = atom.getConfigDirPath as unknown as jasmine.Spy;
  if ((jasmine as unknown as { isSpy(f: unknown): boolean }).isSpy(getConfigDirPath)) {
    getConfigDirPath.andReturn(configDirPath);
  } else {
    spyOn(atom, 'getConfigDirPath').andReturn(configDirPath);
  }

  // Activate the package the way Pulsar does, so its stylesheets, keymaps,
  // menus, and deserializers load too. Pulsar passes the stored package state
  // to `activate()`. Tokens stay out of the system keychain because
  // `createStrategy()` skips keychain strategies in spec mode.
  // (`setPackageState` is missing from `@types/atom`.)
  let packages = atom.packages as unknown as { setPackageState(name: string, state: object): void };
  packages.setPackageState(PACKAGE_NAME, options.state ?? {});
  let pulsarPackage = await atom.packages.activatePackage(PACKAGE_ROOT);
  let githubPackage = (pulsarPackage as unknown as { mainModule: GithubPackage }).mainModule;

  return {
    githubPackage,
    loginModel: githubPackage.loginModel!, // Always set by the constructor.
    projectDirs,
    configDirPath,
    workspaceElement,
    disposables: []
  };
}

export async function teardown(context: IntegrationContext) {
  await atom.packages.deactivatePackage(PACKAGE_NAME, true);
  for (let d of context.disposables) d.dispose();
}

/** A config file marking that the package has run before. */
export const markNotFirstRun = (configDirPath: string) =>
  fs.writeFile(path.join(configDirPath, `${PACKAGE_NAME}.cson`), '#', { encoding: 'utf8' });

export const markFirstRun = (configDirPath: string) => fs.remove(path.join(configDirPath, `${PACKAGE_NAME}.cson`));
