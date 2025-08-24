'use strict';

var index = require('../../index-Bd1Ept0Z.js');
var path = require('path');
var lib_models_workspaceChangeObserver = require('../../lib/models/workspace-change-observer.js');
var spec_helpers = require('../helpers.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('../../event-kit-C8-2dERA.js');
require('../../helpers-DimZuspN.js');
require('os');
require('events');
require('../../solid-z-Hc6QoT.js');
require('../../lib/atom/pane-item.js');
require('../../web-A_fTijwr.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../../lib/views/loading-view.js');
require('../../lib/models/author.js');
require('../../index-Br9Te2i6.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/octicon.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/atom/keystroke.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/containers/commit-detail-container.js');
require('../../lib/views/observe-model.js');
require('../../lib/models/model-observer.js');
require('../../lib/controllers/commit-detail-controller.js');
require('../../lib/views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/event-logger.js');
require('../../index-CIp3_uWr.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../git-shell-out-strategy-Chrx3bGS.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../../lib/async-queue.js');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/worker-manager.js');
require('querystring');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/repository.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../lib/models/discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/repository-states/too-large.js');
require('../utils.js');

// TODO: Revisit when I get the custom test runner going.
xdescribe('WorkspaceChangeObserver', function () {
  let atomEnv;
  let workspace;
  let observer;
  let changeSpy;
  beforeEach(function () {
    atomEnv = global.buildAtomEnvironment();
    atomEnv.config.set('core.fileSystemWatcher', 'native');
    workspace = atomEnv.workspace;
    changeSpy = jasmine.createSpy('change');
  });
  function createObserver(repository) {
    observer = new lib_models_workspaceChangeObserver.default(window, workspace, repository);
    observer.onDidChange(changeSpy);
    return observer;
  }
  afterEach(async function () {
    if (observer) {
      await observer.destroy();
    }
    // @ts-ignore Fix types
    atomEnv.destroy();
  });
  it('emits a change event when the window is focused', async function () {
    const workdirPath = await spec_helpers.cloneRepository('three-files');
    const repository = await spec_helpers.buildRepository(workdirPath);
    createObserver(repository);
    window.dispatchEvent(new FocusEvent('focus'));
    expect(changeSpy).not.toHaveBeenCalled();
    await observer.start();
    window.dispatchEvent(new FocusEvent('focus'));
    await spec_helpers.waitForCondition(() => changeSpy.callCount > 0);
  });
  it('emits a change event when a staging action takes place', async function () {
    const workdirPath = await spec_helpers.cloneRepository('three-files');
    const repository = await spec_helpers.buildRepository(workdirPath);
    createObserver(repository);
    await observer.start();
    await index.fs.writeFile(path.join(workdirPath, 'a.txt'), 'change', {
      encoding: 'utf8'
    });
    await repository.stageFiles(['a.txt']);
    await spec_helpers.waitForCondition(() => changeSpy.callCount > 0);
  });
  it('emits a change event when a buffer belonging to the project directory changes', async function () {
    const workdirPath = await spec_helpers.cloneRepository('three-files');
    const repository = await spec_helpers.buildRepository(workdirPath);
    const editor = await workspace.open(path.join(workdirPath, 'a.txt'));
    createObserver(repository);
    await observer.start();
    editor.setText('change');
    await editor.save();
    await spec_helpers.waitForCondition(() => changeSpy.callCount > 0);
    changeSpy.reset();
    editor.getBuffer().reload();
    await spec_helpers.waitForCondition(() => changeSpy.callCount > 0);
    changeSpy.reset();
    editor.destroy();
    await spec_helpers.waitForCondition(() => changeSpy.callCount > 0);
  });
  describe('when a buffer is renamed', function () {
    it('emits a change event with the new path', async function () {
      const workdirPath = await spec_helpers.cloneRepository('three-files');
      const repository = await spec_helpers.buildRepository(workdirPath);
      const editor = await workspace.open(path.join(workdirPath, 'a.txt'));
      createObserver(repository);
      await observer.start();
      editor.getBuffer().setPath(path.join(workdirPath, 'renamed-path.txt'));
      editor.setText('change');
      await editor.save();
      await spec_helpers.waitForCondition(() => {
        return changeSpy.calls.some(({
          args
        }) => {
          return args[0].path === path.join(workdirPath, 'renamed-path.txt') && args[0] === path.join(workdirPath, 'a.txt') && args[0].action === 'renamed';
        });
      });
    });
  });
  it("doesn't emit events for unsaved files", async function () {
    const workdirPath = await spec_helpers.cloneRepository('three-files');
    const repository = await spec_helpers.buildRepository(workdirPath);
    const editor = await workspace.open();
    createObserver(repository);
    await observer.start();
    spec_helpers.assert.doesNotThrow(() => editor.destroy());
  });
});
