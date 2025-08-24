'use strict';

var solid = require('../../solid-z-Hc6QoT.js');
var index = require('../../index-Cpnpdtc7.js');
var eventKit = require('../../event-kit-C8-2dERA.js');
var lib_views_loadingView = require('../views/loading-view.js');
var lib_controllers_commitPreviewController = require('../controllers/commit-preview-controller.js');
var lib_models_patch_patchBuffer = require('../models/patch/patch-buffer.js');
require('../../web-A_fTijwr.js');
require('../../helpers-DimZuspN.js');
require('atom');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../atom/pane-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../models/author.js');
require('../../index-Br9Te2i6.js');
require('../atom/commands.js');
require('../atom/octicon.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../items/commit-detail-item.js');
require('./commit-detail-container.js');
require('../views/observe-model.js');
require('../models/model-observer.js');
require('../controllers/commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../items/issueish-detail-item.js');
require('../models/patch/file.js');

function CommitPreviewContainer(props) {
  let [renderStatusOverrides, setRenderStatusOverrides] = solid.createSignal({});
  let patchBuffer = new lib_models_patch_patchBuffer();
  const emitter = new eventKit.eventKitExports.Emitter();
  const onWillUpdatePatch = cb => {
    return emitter.on('will-update-patch', cb);
  };
  const onDidUpdatePatch = cb => {
    return emitter.on('did-update-patch', cb);
  };
  let [fetchIsEnabled, setFetchIsEnabled] = solid.createSignal(false);
  props.repository.onDidChangeState(() => {
    if (!props.repository.isLoading()) {
      setFetchIsEnabled(true);
    }
  });
  let fetchData = () => {
    let repo = props.repository;
    let builderOpts = {
      renderStatusOverrides: renderStatusOverrides()
    };
    if (props.largeDiffThreshold !== undefined) {
      builderOpts.largeDiffThreshold = props.largeDiffThreshold;
    }
    const before = () => emitter.emit('will-update-patch');
    const after = patch => emitter.emit('did-update-patch', patch);
    return index.pProps({
      multiFilePatch: repo.getStagedChangesPatch({
        patchBuffer,
        builder: builderOpts,
        before,
        after
      })
    });
  };
  let [data] = solid.createResource(fetchIsEnabled, fetchData);
  let currentMultiFilePatch = () => data()?.multiFilePatch;
  let sub = new eventKit.eventKitExports.CompositeDisposable();
  solid.createEffect(prevMultiFilePatch => {
    if (currentMultiFilePatch() !== prevMultiFilePatch) {
      sub.dispose();
      if (currentMultiFilePatch()) {
        let disposables = currentMultiFilePatch()?.getFilePatches().reduce((acc, fp) => {
          let filePath = fp.getPath();
          if (!filePath) return acc;
          let disposable = fp.onDidChangeRenderStatus(() => {
            setRenderStatusOverrides(prevRenderStatusOverrides => {
              return {
                ...prevRenderStatusOverrides,
                [filePath]: fp.getRenderStatus()
              };
            });
          });
          acc.push(disposable);
          return acc;
        }, []) ?? [];
        sub = new eventKit.eventKitExports.CompositeDisposable(disposables);
      }
      return currentMultiFilePatch();
    }
    return null;
  }, currentMultiFilePatch());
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
          return solid.createComponent(lib_controllers_commitPreviewController, solid.mergeProps({
            stagingStatus: "staged",
            onWillUpdatePatch: onWillUpdatePatch,
            onDidUpdatePatch: onDidUpdatePatch
          }, props, data));
        }
      });
    }
  });
}

module.exports = CommitPreviewContainer;
