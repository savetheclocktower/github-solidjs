'use strict';

var atom$1 = require('atom');
var index = require('../../index.js');
var path = require('path');
var lib_controllers_changedFileController = require('../../lib/controllers/changed-file-controller.js');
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
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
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
require('../../index5.js');
require('../../index3.js');

// Port changes: the original called the MultiFilePatchController's `surface`
// prop; this dispatches the view's surface command. Dropped: "passes
// unrecognized props" (the props are typed now). Added: nothing renders until
// the patch exists.
describe('ChangedFileController', () => {
  let repository;
  let workdirPath;
  let multiFilePatch;
  spec_helpers.sizeDiffViews();
  beforeEach(async () => {
    jasmine.useRealClock();
    workdirPath = await spec_helpers.cloneRepository('three-files');
    repository = await spec_helpers.buildRepository(workdirPath);
    await index.fs.writeFile(path.join(workdirPath, 'a.txt'), 'changed\n');
    multiFilePatch = await repository.getFilePatchForPath('a.txt');
  });
  function build(overrides = {}) {
    let surfaceFileAtPath = jasmine.createSpy('surfaceFileAtPath');
    let props = {
      repository,
      workingDirectory: workdirPath,
      stagingStatus: 'unstaged',
      relPath: 'a.txt',
      itemType: 'ChangedFileItem',
      workdirContextPool: null,
      discardLines: () => {},
      undoLastDiscard: () => {},
      destroy: () => {},
      multiFilePatch,
      onWillUpdatePatch: () => new atom$1.Disposable(),
      onDidUpdatePatch: () => new atom$1.Disposable(),
      surfaceFileAtPath,
      ...overrides
    };
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_changedFileController, props));
    Object.assign(result.container.style, {
      height: '800px',
      width: '800px',
      display: 'flex'
    });
    let root = () => result.container.querySelector('.github-FilePatchView');
    return {
      ...result,
      root,
      surfaceFileAtPath
    };
  }
  it('renders the patch in a MultiFilePatchController', () => {
    let {
      root
    } = build();
    spec_helpers.assert.isNotNull(root());
    spec_helpers.assert.include(root().textContent, 'a.txt');
  });
  it('renders nothing until the patch exists', () => {
    let {
      container
    } = build({
      multiFilePatch: undefined
    });
    spec_helpers.assert.strictEqual(container.innerHTML, '');
  });
  it('calls surfaceFileAtPath with fixed arguments', () => {
    let {
      root,
      surfaceFileAtPath
    } = build({
      relPath: 'whatever.js',
      stagingStatus: 'staged'
    });
    atom.commands.dispatch(root(), lib_packageConfig.commandName('surface'));
    spec_helpers.assert.isTrue(surfaceFileAtPath.wasCalled);
    spec_helpers.assert.deepEqual(surfaceFileAtPath.mostRecentCall.args, ['whatever.js', 'staged']);
  });
});
