'use strict';

var path = require('path');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_helpers = require('../helpers.js');
var spec_integration_helpers = require('./helpers.js');
require('../../package-json.js');
require('../../lib/solid-setup.js');
require('../../web.js');
require('../../solid.js');
require('@electron/remote');
require('atom');
require('../../dedent.js');
require('electron');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../../event-kit.js');
require('../../helpers.js');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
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

describe('integration: opening and closing tabs', () => {
  spec_helpers.useSpecTimeout(20000);
  let context;
  let dispatch = name => atom.commands.dispatch(context.workspaceElement, lib_packageConfig.commandName(name));
  let rightDock = () => atom.workspace.getRightDock();
  let gitTab = () => document.querySelector('.github-Git');
  let stagingView = () => document.querySelector('.github-StagingView');
  let openFile = () => atom.workspace.open(path.join(context.projectDirs[0], 'a.txt'));
  beforeEach(async () => {
    context = await spec_integration_helpers.setup({
      initialRoots: ['three-files'],
      initConfigDir: spec_integration_helpers.markNotFirstRun,
      state: {
        newProject: false
      }
    });
  });
  afterEach(async () => {
    await spec_integration_helpers.teardown(context);
  });
  it('opens but does not focus the git tab on toggle-git-tab', async () => {
    atom.workspace.getCenter().activate();
    await openFile();
    spec_helpers.assert.isNull(gitTab());
    let previousFocus = document.activeElement;
    await dispatch('toggle-git-tab');
    await spec_helpers.waitForCondition(() => !!gitTab(), 'the git tab');
    await spec_helpers.waitForCondition(() => rightDock().isVisible(), 'the dock shown');
    await spec_helpers.waitForCondition(() => previousFocus === document.activeElement, 'focus kept');
  });
  it('reveals an open but hidden git tab on toggle-git-tab', async () => {
    await dispatch('toggle-git-tab');
    await spec_helpers.waitForCondition(() => !!gitTab(), 'the git tab');
    rightDock().hide();
    await dispatch('toggle-git-tab');
    spec_helpers.assert.isNotNull(gitTab());
    await spec_helpers.waitForCondition(() => rightDock().isVisible(), 'the dock shown');
  });
  it('hides an open git tab on toggle-git-tab', async () => {
    await dispatch('toggle-git-tab');
    await spec_helpers.waitForCondition(() => !!gitTab() && rightDock().isVisible(), 'the git tab shown');
    await dispatch('toggle-git-tab');
    spec_helpers.assert.isNotNull(gitTab());
    await spec_helpers.waitForCondition(() => !rightDock().isVisible(), 'the dock hidden');
  });
  it('opens and focuses the git tab on toggle-git-tab-focus', async () => {
    await openFile();
    await dispatch('toggle-git-tab-focus');
    await spec_helpers.waitForCondition(() => !!gitTab() && rightDock().isVisible(), 'the git tab shown');
    await spec_helpers.waitForCondition(() => gitTab().contains(document.activeElement), 'the git tab focused');
  });
  it('focuses a blurred git tab on toggle-git-tab-focus', async () => {
    await dispatch('toggle-git-tab');
    await spec_helpers.waitForCondition(() => !!gitTab() && rightDock().isVisible(), 'the git tab shown');
    await spec_helpers.waitForCondition(() => !gitTab().contains(document.activeElement), 'the git tab blurred');
    await dispatch('toggle-git-tab-focus');
    await spec_helpers.waitForCondition(() => !!stagingView()?.contains(document.activeElement), 'the staging view focused');
  });
  it('blurs an open and focused git tab on toggle-git-tab-focus', async () => {
    let editor = await openFile();
    await dispatch('toggle-git-tab-focus');
    await spec_helpers.waitForCondition(() => !!stagingView()?.contains(document.activeElement), 'the staging view focused');
    await dispatch('toggle-git-tab-focus');
    spec_helpers.assert.isTrue(rightDock().isVisible());
    spec_helpers.assert.isNotNull(stagingView());
    await spec_helpers.waitForCondition(() => !stagingView().contains(document.activeElement), 'the staging view blurred');
    spec_helpers.assert.strictEqual(atom.workspace.getActivePaneItem(), editor);
  });
});
