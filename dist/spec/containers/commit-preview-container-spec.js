'use strict';

var index = require('../../index.js');
var path = require('path');
var lib_containers_commitPreviewContainer = require('../../lib/containers/commit-preview-container.js');
var lib_models_patch_patch = require('../../lib/models/patch/patch.js');
var lib_models_repository = require('../../lib/models/repository.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('../../index4.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/controllers/commit-preview-controller.js');
require('../../lib/controllers/multi-file-patch-controller.js');
require('../../lib/atom-environment.js');
require('../../composite-git-strategy.js');
require('os');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../helpers.js');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../package-json.js');
require('../../lib/models/author.js');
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
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../web.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/views/multi-file-patch-view.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/decoration.js');
require('../../marker.js');
require('../../lib/atom/gutter.js');
require('../../lib/controllers/comment-gutter-decoration-controller.js');
require('../../lib/items/reviews-item.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/file-patch-header-view.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/views/hunk-header-view.js');
require('../../keystroke.js');
require('../../lib/atom/tooltip.js');
require('../../lib/hooks/use-auto-close-when-empty.js');
require('../../lib/views/loading-view.js');
require('../../lib/action-pipeline.js');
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

// Port changes: the original read the patch from `CommitPreviewController`'s
// props; these capture each patch the container loads by wrapping
// `repository.getStagedChangesPatch`.
describe('CommitPreviewContainer', () => {
  let repository;
  let workdirPath;
  spec_helpers.sizeDiffViews();
  beforeEach(async () => {
    jasmine.useRealClock();
    workdirPath = await spec_helpers.cloneRepository();
    repository = await spec_helpers.buildRepository(workdirPath);
  });
  /** Records each staged-changes patch `repo` produces. */
  function capturePatches(repo) {
    let patches = [];
    let original = repo.getStagedChangesPatch.bind(repo);
    spyOn(repo, 'getStagedChangesPatch').andCallFake(async (...args) => {
      let patch = await original(...args);
      patches.push(patch);
      return patch;
    });
    let nextPatch = async () => {
      let count = patches.length;
      await spec_helpers.waitForCondition(() => patches.length > count, 'a new patch');
      return patches[patches.length - 1];
    };
    return {
      patches,
      nextPatch
    };
  }
  function build(overrides = {}) {
    let editor;
    let props = {
      repository,
      workingDirectory: workdirPath,
      itemType: 'CommitPreviewItem',
      workdirContextPool: null,
      destroy: () => {},
      discardLines: () => {},
      undoLastDiscard: () => {},
      surfaceToCommitPreviewButton: () => {},
      ...overrides,
      refEditor: e => editor = e
    };
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_containers_commitPreviewContainer, props));
    Object.assign(result.container.style, {
      height: '800px',
      width: '800px',
      display: 'flex'
    });
    let find = selector => result.container.querySelector(selector);
    return {
      ...result,
      find,
      editor: () => editor
    };
  }
  async function stage(files) {
    for (let [name, text] of Object.entries(files)) {
      await index.fs.writeFile(path.join(workdirPath, name), text, {
        encoding: 'utf8'
      });
    }
    await repository.stageFiles(Object.keys(files));
  }
  it('renders a loading spinner while the repository is loading', async () => {
    // `buildRepository` waits for loading to finish; this one hasn't yet.
    let loading = new lib_models_repository(workdirPath);
    try {
      spec_helpers.assert.isTrue(loading.isLoading());
      let {
        find
      } = build({
        repository: loading
      });
      spec_helpers.assert.isNotNull(find('.github-Loader'));
    } finally {
      await loading.getLoadPromise();
      loading.destroy();
    }
  });
  it('renders a loading spinner while the patch is being loaded', async () => {
    let patchPromise = repository.getStagedChangesPatch();
    let resolvePatch;
    spyOn(repository, 'getStagedChangesPatch').andReturn(new Promise(resolve => resolvePatch = resolve));
    let {
      find
    } = build();
    spec_helpers.assert.isNotNull(find('.github-Loader'));
    resolvePatch(patchPromise);
    await spec_helpers.waitForCondition(() => !find('.github-Loader'), 'the loading spinner to go away');
  });
  it('renders the staged changes once the patch is loaded', async () => {
    await stage({
      'a.txt': 'staged change\n'
    });
    let {
      editor
    } = build();
    await spec_helpers.waitForCondition(() => !!editor(), 'the patch editor');
    spec_helpers.assert.include(editor().getText(), 'staged change');
  });
  it('updates when the staged changes change', async () => {
    let {
      nextPatch
    } = capturePatches(repository);
    let {
      editor
    } = build();
    await nextPatch();
    await stage({
      'a.txt': 'newly staged\n'
    });
    await spec_helpers.waitForCondition(() => !!editor() && editor().getText().includes('newly staged'), 'the newly staged change to show');
  });
  it('remembers previously expanded large patches', async () => {
    await stage({
      'file-0.txt': '0\n1\n2\n3\n4\n5\n',
      'file-1.txt': '0\n1\n2\n'
    });
    let {
      nextPatch
    } = capturePatches(repository);
    build({
      largeDiffThreshold: 3
    });
    let before = await nextPatch();
    spec_helpers.assert.strictEqual(before.getFilePatches()[0].getRenderStatus(), lib_models_patch_patch.DEFERRED);
    spec_helpers.assert.strictEqual(before.getFilePatches()[1].getRenderStatus(), lib_models_patch_patch.EXPANDED);
    before.expandFilePatch(before.getFilePatches()[0]);
    repository.refresh();
    let after = await nextPatch();
    spec_helpers.assert.notStrictEqual(after, before);
    spec_helpers.assert.strictEqual(after.getFilePatches()[0].getRenderStatus(), lib_models_patch_patch.EXPANDED);
    spec_helpers.assert.strictEqual(after.getFilePatches()[1].getRenderStatus(), lib_models_patch_patch.EXPANDED);
  });
  it('disposes its FilePatch subscriptions on unmount', async () => {
    await stage({
      'a.txt': 'staged change\n'
    });
    let {
      nextPatch
    } = capturePatches(repository);
    let {
      unmount
    } = build();
    let [fp] = (await nextPatch()).getFilePatches();
    // Not in event-kit's type definitions.
    let listeners = () => fp.emitter.listenerCountForEventName('change-render-status');
    await spec_helpers.waitForCondition(() => listeners() > 0, 'a render-status subscription');
    // The container and the views below it all subscribe; none should leak.
    unmount();
    spec_helpers.assert.strictEqual(listeners(), 0);
  });
  describe('closing itself when empty', () => {
    let autoClose;
    let wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    beforeEach(() => {
      atom.config.set(lib_packageConfig.configKey('closeEmptyChangeItems'), true);
      autoClose = jasmine.createSpy('autoClose');
    });
    it('closes once nothing is staged', async () => {
      await stage({
        'a.txt': 'changed\n'
      });
      let {
        nextPatch
      } = capturePatches(repository);
      build({
        autoClose,
        autoCloseDelay: 50
      });
      spec_helpers.assert.isTrue((await nextPatch()).anyPresent());
      await repository.unstageFiles(['a.txt']);
      await spec_helpers.waitForCondition(() => autoClose.wasCalled, 'the item to close');
    });
    it('stays open when nothing was staged from the start', async () => {
      let {
        nextPatch
      } = capturePatches(repository);
      build({
        autoClose,
        autoCloseDelay: 50
      });
      spec_helpers.assert.isFalse((await nextPatch()).anyPresent());
      await wait(200);
      spec_helpers.assert.isFalse(autoClose.wasCalled);
    });
  });
});
