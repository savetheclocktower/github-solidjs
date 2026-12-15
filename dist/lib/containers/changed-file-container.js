'use strict';

var eventKit = require('../../event-kit.js');
var index = require('../../index4.js');
var solid = require('../../solid.js');
var lib_models_patch_patchBuffer = require('../models/patch/patch-buffer.js');
var lib_controllers_changedFileController = require('../controllers/changed-file-controller.js');
var lib_hooks_useAutoCloseWhenEmpty = require('../hooks/use-auto-close-when-empty.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_views_loadingView = require('../views/loading-view.js');
require('atom');
require('util');
require('../controllers/multi-file-patch-controller.js');
require('path');
require('../atom-environment.js');
require('../../composite-git-strategy.js');
require('os');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('assert');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
require('crypto');
require('../models/patch/file.js');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../../console.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../views/multi-file-patch-view.js');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('../controllers/comment-gutter-decoration-controller.js');
require('../items/reviews-item.js');
require('../hooks/use-config.js');
require('../views/file-patch-header-view.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../views/hunk-header-view.js');
require('../../keystroke.js');
require('../atom/tooltip.js');

function ChangedFileContainer(props) {
  const [renderStatusOverride, setRenderStatusOverride] = solid.createSignal(null);
  const patchBuffer = new lib_models_patch_patchBuffer();
  const fetchData = async () => {
    let repo = props.repository;
    let staged = props.stagingStatus === 'staged';
    let builderOpts = {};
    let override = renderStatusOverride();
    if (override !== null) {
      builderOpts.renderStatusOverrides = {
        [props.relPath]: override
      };
    }
    if (props.largeDiffThreshold !== undefined) {
      builderOpts.largeDiffThreshold = props.largeDiffThreshold;
    }
    const before = () => emitter.emit('will-update-patch');
    const after = patch => emitter.emit('did-update-patch', patch);
    return await index.pProps({
      multiFilePatch: repo.getFilePatchForPath(props.relPath, {
        staged,
        patchBuffer: patchBuffer,
        builder: builderOpts,
        before,
        after
      }),
      isPartiallyStaged: repo.isPartiallyStaged(props.relPath),
      hasUndoHistory: repo.hasDiscardHistory(props.relPath)
    });
  };
  const [data] = lib_hooks_useModelValue.useModelResource(() => props.repository, fetchData);
  // Tell the item about each patch as it loads (e.g., so that it knows
  // whether it's empty, and can go to a requested diff line).
  solid.createEffect(solid.on(() => data()?.multiFilePatch, multiFilePatch => {
    if (multiFilePatch) props.onDidLoadPatch?.(multiFilePatch);
  }));
  lib_hooks_useAutoCloseWhenEmpty.useAutoCloseWhenEmpty({
    patch: () => data()?.multiFilePatch,
    wasRestored: () => !!props.wasRestored,
    close: () => (props.autoClose ?? props.destroy)(),
    delay: props.autoCloseDelay
  });
  // Keep `renderStatusOverride` in sync with the patch we're rendering, so a
  // rebuilt patch keeps the user's expand/collapse choice. The cleanup runs
  // both when the patch is replaced and when this component unmounts.
  lib_hooks_useModelValue.useModelSubscription(
  // Despite this being called a "multi-file" patch, in practice it contains
  // patches for only one file. As the naming of this component implies, we
  // care about the changes within a single file, and the patch has already
  // had other files' changes filtered out of it.
  () => data()?.multiFilePatch?.getFilePatches()[0], filePatch => filePatch.onDidChangeRenderStatus(() => setRenderStatusOverride(filePatch.getRenderStatus())));
  const emitter = new eventKit.eventKitExports.Emitter();
  solid.onCleanup(() => emitter.dispose());
  const onWillUpdatePatch = cb => {
    return emitter.on('will-update-patch', cb);
  };
  const onDidUpdatePatch = cb => {
    return emitter.on('did-update-patch', cb);
  };
  return solid.createComponent(solid.Switch, {
    get fallback() {
      return solid.createComponent(lib_views_loadingView, {});
    },
    get children() {
      return solid.createComponent(solid.Match, {
        get when() {
          return !!data();
        },
        get children() {
          return solid.createComponent(lib_controllers_changedFileController, solid.mergeProps({
            onWillUpdatePatch: onWillUpdatePatch,
            onDidUpdatePatch: onDidUpdatePatch
          }, data, props));
        }
      });
    }
  });
}

module.exports = ChangedFileContainer;
