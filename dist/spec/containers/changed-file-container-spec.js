'use strict';

var index = require('../../index.js');
var path = require('path');
var lib_containers_changedFileContainer = require('../../lib/containers/changed-file-container.js');
var lib_models_patch_patch = require('../../lib/models/patch/patch.js');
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
require('../../event-kit.js');
require('../../index4.js');
require('../../lib/models/patch/patch-buffer.js');
require('atom');
require('../../lib/controllers/changed-file-controller.js');
require('../../lib/controllers/multi-file-patch-controller.js');
require('../../lib/atom-environment.js');
require('../../composite-git-strategy.js');
require('os');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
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
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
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
require('../../index5.js');
require('../../index3.js');

// Port changes: the original read the patch from `ChangedFileController`'s
// props; these get each loaded patch from `onDidLoadPatch` instead. Dropped:
// "passes unrecognized props to the FilePatchView" (the props are typed now).
describe('ChangedFileContainer', () => {
  let repository;
  let workdirPath;
  spec_helpers.sizeDiffViews();
  beforeEach(async () => {
    jasmine.useRealClock();
    workdirPath = await spec_helpers.cloneRepository();
    repository = await spec_helpers.buildRepository(workdirPath);
    // a.txt: unstaged changes
    await index.fs.writeFile(path.join(workdirPath, 'a.txt'), '0\n1\n2\n3\n4\n5\n');
    // b.txt: staged changes
    await index.fs.writeFile(path.join(workdirPath, 'b.txt'), 'changed\n');
    await repository.stageFiles(['b.txt']);
    // c.txt: untouched
  });
  function build(overrides = {}) {
    let editor;
    let patches = [];
    let props = {
      repository,
      workingDirectory: workdirPath,
      stagingStatus: 'unstaged',
      relPath: 'a.txt',
      itemType: 'ChangedFileItem',
      workdirContextPool: null,
      discardLines: () => {},
      undoLastDiscard: () => {},
      surfaceFileAtPath: () => {},
      destroy: () => {},
      ...overrides,
      refEditor: e => editor = e,
      onDidLoadPatch: patch => patches.push(patch)
    };
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_containers_changedFileContainer, props));
    Object.assign(result.container.style, {
      height: '800px',
      width: '800px',
      display: 'flex'
    });
    let find = selector => result.container.querySelector(selector);
    let latest = () => patches[patches.length - 1];
    let nextPatch = async () => {
      let count = patches.length;
      await spec_helpers.waitForCondition(() => patches.length > count, 'a new patch');
      return latest();
    };
    return {
      ...result,
      find,
      editor: () => editor,
      patches,
      latest,
      nextPatch
    };
  }
  it('renders a loading spinner before file patch data arrives', () => {
    let {
      find
    } = build();
    spec_helpers.assert.isNotNull(find('.github-Loader'));
  });
  it('renders the unstaged changes to a file', async () => {
    let {
      find,
      editor
    } = build();
    await spec_helpers.waitForCondition(() => !!editor(), 'the patch editor');
    spec_helpers.assert.include(editor().getText(), '5');
    spec_helpers.assert.isNull(find('.github-Loader'));
  });
  it('renders the staged changes to a file', async () => {
    let {
      editor
    } = build({
      relPath: 'b.txt',
      stagingStatus: 'staged'
    });
    await spec_helpers.waitForCondition(() => !!editor(), 'the patch editor');
    spec_helpers.assert.include(editor().getText(), 'changed');
  });
  it('reports each patch as it loads', async () => {
    let {
      nextPatch
    } = build();
    let patch = await nextPatch();
    spec_helpers.assert.strictEqual(patch.getFilePatches()[0].getPath(), 'a.txt');
  });
  it('uses a consistent TextBuffer', async () => {
    let {
      nextPatch
    } = build();
    let before = await nextPatch();
    await index.fs.writeFile(path.join(workdirPath, 'a.txt'), 'changed\nagain\n');
    repository.refresh();
    let after = await nextPatch();
    spec_helpers.assert.notStrictEqual(after, before);
    spec_helpers.assert.strictEqual(after.getBuffer(), before.getBuffer());
  });
  it('remembers previously expanded large FilePatches', async () => {
    let {
      nextPatch
    } = build({
      largeDiffThreshold: 2
    });
    let before = await nextPatch();
    let fp = before.getFilePatches()[0];
    spec_helpers.assert.strictEqual(fp.getRenderStatus(), lib_models_patch_patch.DEFERRED);
    before.expandFilePatch(fp);
    spec_helpers.assert.strictEqual(fp.getRenderStatus(), lib_models_patch_patch.EXPANDED);
    repository.refresh();
    let after = await nextPatch();
    spec_helpers.assert.notStrictEqual(after, before);
    spec_helpers.assert.strictEqual(after.getFilePatches()[0].getRenderStatus(), lib_models_patch_patch.EXPANDED);
  });
  it('disposes its FilePatch subscription on unmount', async () => {
    let {
      nextPatch,
      unmount
    } = build();
    let [fp] = (await nextPatch()).getFilePatches();
    // Not in event-kit's type definitions.
    let listeners = () => fp.emitter.listenerCountForEventName('change-render-status');
    spec_helpers.assert.isTrue(listeners() > 0);
    // The container and the views below it all subscribe; none should leak.
    unmount();
    spec_helpers.assert.strictEqual(listeners(), 0);
  });
  describe('closing itself when empty', () => {
    let autoClose;
    let wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    let discardA = () => repository.discardWorkDirChangesForPaths(['a.txt']);
    beforeEach(() => {
      atom.config.set(lib_packageConfig.configKey('closeEmptyChangeItems'), true);
      autoClose = jasmine.createSpy('autoClose');
    });
    it('closes once the diff becomes empty', async () => {
      let view = build({
        autoClose,
        autoCloseDelay: 50
      });
      await spec_helpers.waitForCondition(() => view.latest()?.anyPresent(), 'the first patch');
      await discardA();
      await spec_helpers.waitForCondition(() => autoClose.wasCalled, 'the item to close');
    });
    it('stays open when the diff refills before the delay is up', async () => {
      let view = build({
        autoClose,
        autoCloseDelay: 500
      });
      await spec_helpers.waitForCondition(() => view.latest()?.anyPresent(), 'the first patch');
      await discardA();
      await spec_helpers.waitForCondition(() => view.latest() && !view.latest().anyPresent(), 'an empty patch');
      await index.fs.writeFile(path.join(workdirPath, 'a.txt'), 'changed again\n');
      repository.refresh();
      await spec_helpers.waitForCondition(() => view.latest()?.anyPresent(), 'the refilled patch');
      await wait(700);
      spec_helpers.assert.isFalse(autoClose.wasCalled);
    });
    it('stays open when the diff is empty from the start', async () => {
      let view = build({
        autoClose,
        autoCloseDelay: 50,
        relPath: 'c.txt'
      });
      await spec_helpers.waitForCondition(() => view.latest() && !view.latest().anyPresent(), 'the first patch');
      await wait(200);
      spec_helpers.assert.isFalse(autoClose.wasCalled);
    });
    it('closes a restored item whose diff is empty from the start', async () => {
      build({
        autoClose,
        autoCloseDelay: 50,
        relPath: 'c.txt',
        wasRestored: true
      });
      await spec_helpers.waitForCondition(() => autoClose.wasCalled, 'the item to close');
    });
    it('stays open when the setting is off', async () => {
      atom.config.set(lib_packageConfig.configKey('closeEmptyChangeItems'), false);
      let view = build({
        autoClose,
        autoCloseDelay: 50
      });
      await spec_helpers.waitForCondition(() => view.latest()?.anyPresent(), 'the first patch');
      await discardA();
      await spec_helpers.waitForCondition(() => view.latest() && !view.latest().anyPresent(), 'an empty patch');
      await wait(200);
      spec_helpers.assert.isFalse(autoClose.wasCalled);
    });
  });
});
