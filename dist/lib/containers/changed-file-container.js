'use strict';

var eventKit = require('../../event-kit.js');
var index = require('../../index4.js');
var solid = require('../../solid.js');
var lib_models_modelObserver = require('../models/model-observer.js');
var lib_models_patch_patchBuffer = require('../models/patch/patch-buffer.js');
var lib_controllers_changedFileController = require('../controllers/changed-file-controller.js');
var lib_views_loadingView = require('../views/loading-view.js');
require('atom');
require('util');
require('../controllers/multi-file-patch-controller.js');
require('path');
require('../atom-environment.js');
require('../../git-shell-out-strategy.js');
require('@electron/remote');
require('child_process');
require('dugite');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('assert');
require('os');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../git-temp-dir.js');
require('../models/patch/file.js');
require('../package-config.js');
require('../views/git-timings-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../worker-manager.js');
require('electron');
require('querystring');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../utils/console.js');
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
require('../views/multi-file-patch-view.js');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('../controllers/comment-gutter-decoration-controller.js');
require('../items/reviews-item.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../views/file-patch-header-view.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../views/hunk-header-view.js');
require('../atom/keystroke.js');
require('../atom/tooltip.js');

function ChangedFileContainer(props) {
  const [renderStatusOverride, setRenderStatusOverride] = solid.createSignal(null);
  const [data, setData] = solid.createSignal(null);
  let sub = new eventKit.eventKitExports.CompositeDisposable();
  const patchBuffer = new lib_models_patch_patchBuffer();
  console.log('[ChangedFileContainer] props:', props);
  solid.createEffect(solid.on(
  // When the data changes…
  () => data(), (current, prev) => {
    // …keep this component's `renderStatusOverride` synchronized with the
    // `FilePatch` we're rendering.
    if (current?.multiFilePatch !== prev?.multiFilePatch) {
      sub?.dispose();
      if (current?.multiFilePatch) {
        let disposables = current.multiFilePatch.getFilePatches().map(fp => {
          return fp.onDidChangeRenderStatus(() => setRenderStatusOverride(fp.getRenderStatus()));
        });
        sub = new eventKit.eventKitExports.CompositeDisposable(...disposables);
      }
    }
  }));
  const emitter = new eventKit.eventKitExports.Emitter();
  solid.onCleanup(() => emitter.dispose());
  const fetchData = async () => {
    console.log('[ChangedFileContainer] fetchData:', props.repository);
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
  const didUpdate = () => {
    let newData = observer.getActiveModelData();
    console.log('[ChangedFileContainer] didUpdate:', newData);
    setData(newData);
    if (newData?.multiFilePatch) {
      props.onDidLoadPatch?.(newData.multiFilePatch);
    }
  };
  // Update the `ModelObserver` when the model changes.
  const observer = new lib_models_modelObserver({
    fetchData,
    didUpdate
  });
  observer.setActiveModel(props.repository);
  solid.createEffect(() => {
    console.log('setActiveModel:', props.repository);
    observer.setActiveModel(props.repository);
  });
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
