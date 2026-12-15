'use strict';

var index = require('../../index.js');
var path = require('path');
var lib_helpers = require('../../helpers.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_helpers = require('../helpers.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../../lib/models/author.js');
require('../../lib/solid-setup.js');
require('../../web.js');
require('../../solid.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../utils.js');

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
// The package's root directory, from `dist/spec/integration`.
const PACKAGE_ROOT = path.resolve(__dirname, '..', '..', '..');
async function setup(options = {}) {
  jasmine.useRealClock();
  if (!jasmine.isSpy(console.warn)) spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
  let workspaceElement = atom.views.getView(atom.workspace);
  jasmine.attachToDOM(workspaceElement);
  // `#jasmine-content` has no height of its own, and the workspace's flex
  // layout gives it no intrinsic height either, so without this every editor
  // in these specs is 0px tall.
  workspaceElement.style.height = '600px';
  workspaceElement.focus();
  await options.initAtomEnv?.();
  let projectDirs = await Promise.all((options.initialRoots ?? []).map(fixture => spec_helpers.cloneRepository(fixture)));
  atom.project.setPaths(projectDirs, {
    mustExist: true,
    exact: true
  });
  let configDirPath = options.configDirPath ?? lib_helpers.temp.mkdirSync('github-config-');
  await options.initConfigDir?.(configDirPath);
  // The package reads its config directory from `atom.getConfigDirPath()`.
  // (A "restart" calls `setup` twice in one spec, so the spy may exist.)
  let getConfigDirPath = atom.getConfigDirPath;
  if (jasmine.isSpy(getConfigDirPath)) {
    getConfigDirPath.andReturn(configDirPath);
  } else {
    spyOn(atom, 'getConfigDirPath').andReturn(configDirPath);
  }
  // Activate the package the way Pulsar does, so its stylesheets, keymaps,
  // menus, and deserializers load too. Pulsar passes the stored package state
  // to `activate()`. Tokens stay out of the system keychain because
  // `createStrategy()` skips keychain strategies in spec mode.
  // (`setPackageState` is missing from `@types/atom`.)
  let packages = atom.packages;
  packages.setPackageState(lib_packageConfig.PACKAGE_NAME, options.state ?? {});
  let pulsarPackage = await atom.packages.activatePackage(PACKAGE_ROOT);
  let githubPackage = pulsarPackage.mainModule;
  return {
    githubPackage,
    loginModel: githubPackage.loginModel,
    // Always set by the constructor.
    projectDirs,
    configDirPath,
    workspaceElement,
    disposables: []
  };
}
async function teardown(context) {
  await atom.packages.deactivatePackage(lib_packageConfig.PACKAGE_NAME, true);
  for (let d of context.disposables) d.dispose();
}
/** A config file marking that the package has run before. */
const markNotFirstRun = configDirPath => index.fs.writeFile(path.join(configDirPath, `${lib_packageConfig.PACKAGE_NAME}.cson`), '#', {
  encoding: 'utf8'
});
const markFirstRun = configDirPath => index.fs.remove(path.join(configDirPath, `${lib_packageConfig.PACKAGE_NAME}.cson`));

exports.markFirstRun = markFirstRun;
exports.markNotFirstRun = markNotFirstRun;
exports.setup = setup;
exports.teardown = teardown;
