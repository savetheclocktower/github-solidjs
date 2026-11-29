// Shared setup for the integration specs: the whole package, activated in
// the spec window's own Pulsar environment.
//
// Port change: the original built a separate Atom environment per test. Much
// of the package reaches the global `atom` directly, so these specs activate
// it against the spec window's environment instead; Pulsar's spec helper
// resets that environment (`atom.reset()`) after every spec. A "restart" is
// simulated by serializing and deserializing the workspace, as Pulsar does.

import fs from 'fs-extra';
import path from 'path';
import temp from 'temp';

import GithubPackage from '../../lib/github-package';
import GitHubLoginModel from '../../lib/models/github-login-model';
import { PACKAGE_NAME } from '../../lib/package-config';
import { InMemoryStrategy } from '../../lib/shared/keytar-strategy';
import metadata from '../../package.json';

import { cloneRepository } from '../helpers';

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
  workspaceElement.focus();

  await options.initAtomEnv?.();

  let projectDirs = await Promise.all((options.initialRoots ?? []).map((fixture) => cloneRepository(fixture)));
  (atom.project.setPaths as (paths: string[], options: object) => void)(projectDirs, { mustExist: true, exact: true });

  let configDirPath = options.configDirPath ?? temp.mkdirSync('github-config-');
  await options.initConfigDir?.(configDirPath);

  let loginModel = new GitHubLoginModel(InMemoryStrategy);
  let githubPackage = new GithubPackage({
    workspace: atom.workspace,
    project: atom.project,
    commands: atom.commands,
    notifications: atom.notifications,
    tooltips: atom.tooltips,
    styles: atom.styles,
    keymaps: atom.keymaps,
    grammars: atom.grammars,
    config: atom.config,
    deserializers: atom.deserializers,
    confirm: atom.confirm.bind(atom),
    getLoadSettings: atom.getLoadSettings.bind(atom),
    currentWindow: atom.getCurrentWindow(),
    configDirPath,
    loginModel
  });

  // As Pulsar would from package.json, but bound to this package instance.
  let disposables = Object.entries(metadata.deserializers as Record<string, string>).map(([name, method]) => {
    let deserialize = (githubPackage as unknown as Record<string, (...args: unknown[]) => unknown>)[method];
    return atom.deserializers.add({ name, deserialize: deserialize.bind(githubPackage) as never });
  });

  await githubPackage.activate(options.state ?? {});
  return { githubPackage, loginModel, projectDirs, configDirPath, workspaceElement, disposables };
}

export async function teardown(context: IntegrationContext) {
  await context.githubPackage.deactivate();
  for (let d of context.disposables) d.dispose();
}

/** A config file marking that the package has run before. */
export const markNotFirstRun = (configDirPath: string) =>
  fs.writeFile(path.join(configDirPath, `${PACKAGE_NAME}.cson`), '#', { encoding: 'utf8' });

export const markFirstRun = (configDirPath: string) => fs.remove(path.join(configDirPath, `${PACKAGE_NAME}.cson`));
