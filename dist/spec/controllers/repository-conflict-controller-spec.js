'use strict';

var path = require('path');
var solid = require('../../solid.js');
var lib_controllers_repositoryConflictController = require('../../lib/controllers/repository-conflict-controller.js');
var lib_models_conflicts_resolutionProgress = require('../../lib/models/conflicts/resolution-progress.js');
var lib_models_repository = require('../../lib/models/repository.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../web.js');
require('../../event-kit.js');
require('../../index4.js');
require('../../lib/atom-environment.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../package-json.js');
require('../../lib/models/author.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/controllers/editor-conflict-controller.js');
require('../../compare-sets.js');
require('../../lib/atom/commands.js');
require('../../lib/models/conflicts/conflict.js');
require('../../lib/models/conflicts/banner.js');
require('../../lib/models/conflicts/marker-tools.js');
require('../../lib/models/conflicts/parser/index.js');
require('../../lib/models/conflicts/position.js');
require('../../lib/models/conflicts/parser/noop-visitor.js');
require('../../lib/models/conflicts/parser/adapter.js');
require('../../lib/models/conflicts/separator.js');
require('../../lib/models/conflicts/side.js');
require('../../lib/models/conflicts/source.js');
require('../../lib/controllers/conflict-controller.js');
require('@electron/remote');
require('../../lib/atom/decoration.js');
require('../../index2.js');
require('../../lib/atom/atom-text-editor.js');
require('../../marker.js');
require('../../lib/atom/menu-context.js');
require('../../lib/atom/octicon.js');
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
require('../../lib/models/event-logger.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/models/file-system-change-observer.js');
require('../utils.js');
require('../../index5.js');
require('../../index3.js');

// Port change: each EditorConflictController is detected by the conflict
// banner decorations it adds to its editor.
describe('RepositoryConflictController', () => {
  let workdirPath;
  let repository;
  let editors;
  beforeEach(async () => {
    jasmine.useRealClock();
    atom.config.set(lib_packageConfig.configKey('graphicalConflictResolution'), true);
    workdirPath = await spec_helpers.cloneRepository('merge-conflict');
    repository = await spec_helpers.buildRepository(workdirPath);
    editors = [];
  });
  let merge = () => spec_helpers.assert.isRejected(repository.git.merge('origin/branch'));
  let openEditors = async () => {
    editors = await Promise.all(['modified-on-both-ours.txt', 'modified-on-both-theirs.txt'].map(basename => atom.workspace.open(path.join(workdirPath, basename))));
  };
  let render = () => spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_repositoryConflictController, {
    repository: repository,
    resolutionProgress: new lib_models_conflicts_resolutionProgress(),
    refreshResolutionProgress: () => {}
  }));
  /** How many open editors have an EditorConflictController. */
  let controlled = () => editors.filter(e => e.getLineDecorations({
    class: 'github-ConflictOursBanner'
  }).length > 0).length;
  let settle = () => new Promise(resolve => setTimeout(resolve, 300));
  describe('with no conflicts', () => {
    it('renders no children', async () => {
      await openEditors();
      render();
      await settle();
      spec_helpers.assert.strictEqual(controlled(), 0);
    });
  });
  describe('with conflicts but no open editors', () => {
    it('renders no children', async () => {
      await merge();
      let {
        container
      } = render();
      await settle();
      spec_helpers.assert.lengthOf(atom.workspace.getTextEditors(), 0);
      spec_helpers.assert.strictEqual(container.firstElementChild.childElementCount, 0);
    });
  });
  describe('with conflicts and open editors', () => {
    it('renders an EditorConflictController for each conflicting editor', async () => {
      await merge();
      await openEditors();
      render();
      await spec_helpers.waitForCondition(() => controlled() === 2, 'two controllers');
    });
    it('notices conflicts from a merge that happens later', async () => {
      await openEditors();
      render();
      await settle();
      spec_helpers.assert.strictEqual(controlled(), 0);
      await merge();
      repository.refresh();
      await Promise.all(editors.map(e => e.getBuffer().reload()));
      await spec_helpers.waitForCondition(() => controlled() === 2, 'two controllers');
    });
    // pulsar-edit/github#42: after switching to a repository with no working
    // directory, the previous repository's conflict paths linger until the
    // new fetch finishes. The original joined them onto the new repository's
    // (null) working directory and threw.
    it('handles a switch to a repository with no working directory', async () => {
      await merge();
      await openEditors();
      let [repo, setRepo] = solid.createSignal(repository);
      spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_repositoryConflictController, {
        get repository() {
          return repo();
        },
        resolutionProgress: new lib_models_conflicts_resolutionProgress(),
        refreshResolutionProgress: () => {}
      }));
      await spec_helpers.waitForCondition(() => controlled() === 2, 'two controllers');
      spec_helpers.assert.doesNotThrow(() => setRepo(lib_models_repository.absent()));
      await spec_helpers.waitForCondition(() => controlled() === 0, 'the controllers to go away');
    });
  });
  it("resolves only in the editor whose command ran, not in other conflicted editors", async () => {
    await merge();
    await openEditors();
    render();
    await spec_helpers.waitForCondition(() => controlled() === 2, 'two controllers');
    let [first, second] = editors;
    let secondText = second.getText();
    // Both cursors sit inside a conflict.
    for (let editor of editors) {
      let row = editor.getBuffer().getLines().findIndex(line => line.startsWith('<<<<<<<'));
      editor.setCursorBufferPosition([row + 1, 0]);
    }
    atom.commands.dispatch(atom.views.getView(first), lib_packageConfig.commandName('resolve-as-ours'));
    spec_helpers.assert.notInclude(first.getText(), '<<<<<<<');
    spec_helpers.assert.strictEqual(second.getText(), secondText);
  });
  describe('with the configuration option disabled', () => {
    beforeEach(() => {
      atom.config.set(lib_packageConfig.configKey('graphicalConflictResolution'), false);
    });
    it('renders no children', async () => {
      await merge();
      await openEditors();
      render();
      await settle();
      spec_helpers.assert.strictEqual(controlled(), 0);
    });
    it('renders them once the option is enabled', async () => {
      await merge();
      await openEditors();
      render();
      await settle();
      atom.config.set(lib_packageConfig.configKey('graphicalConflictResolution'), true);
      await spec_helpers.waitForCondition(() => controlled() === 2, 'two controllers');
    });
  });
});
