'use strict';

var eventKit = require('../../event-kit.js');
var index = require('../../index4.js');
var solid = require('../../solid.js');
var lib_models_modelObserver = require('../models/model-observer.js');
var lib_controllers_commitDetailController = require('../controllers/commit-detail-controller.js');
var lib_views_loadingView = require('../views/loading-view.js');
require('../views/commit-detail-view.js');
require('../../web.js');
require('../../moment.js');
require('../../_commonjsHelpers.js');
require('../../index5.js');
require('../atom/commands.js');
require('../atom-environment.js');
require('../controllers/multi-file-patch-controller.js');
require('path');
require('../../git-shell-out-strategy.js');
require('@electron/remote');
require('child_process');
require('dugite');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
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
require('../atom/octicon.js');
require('../../index2.js');
require('../worker-manager.js');
require('electron');
require('querystring');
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
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/multi-file-patch-view.js');
require('../atom/atom-text-editor.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('../controllers/comment-gutter-decoration-controller.js');
require('../views/file-patch-header-view.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../views/hunk-header-view.js');
require('../atom/keystroke.js');
require('../atom/tooltip.js');

function CommitDetailContainer(props) {
  const [_key, setKey] = solid.createSignal(0);
  let sub = new eventKit.eventKitExports.CompositeDisposable();
  const forceUpdate = () => setKey(k => k + 1);
  solid.onCleanup(() => sub?.dispose());
  const fetchData = async repository => {
    console.log('[CommitDetailContainer] Commit for sha', props.sha, 'is', await repository.getCommit(props.sha));
    return await index.pProps({
      commit: repository.getCommit(props.sha),
      currentBranch: repository.getCurrentBranch(),
      currentRemote: repository.getCurrentBranch().then(branch => branch.getName()).then(branchName => repository.getRemoteForBranch(branchName)),
      isCommitPushed: repository.isCommitPushed(props.sha)
    });
  };
  let [commitData, setCommitData] = solid.createSignal(null);
  const didUpdate = () => {
    let newData = observer.getActiveModelData();
    console.log('[CommitDetailContainer] Updating commitData with new data:', newData);
    setCommitData(newData);
  };
  let observer = new lib_models_modelObserver({
    fetchData,
    didUpdate
  });
  observer.setActiveModel(props.repository);
  solid.createEffect(solid.on(commitData, (data, prevData) => {
    sub.dispose();
    if (!data) return;
    if (data.commit?.isPresent() && data.commit !== prevData?.commit) {
      let disposables = data.commit.getMultiFileDiff().getFilePatches().map(fp => {
        return fp.onDidChangeRenderStatus(() => forceUpdate());
      });
      sub = new eventKit.eventKitExports.CompositeDisposable(...disposables);
    }
  }));
  // const renderResult = (data: CommitDetailContainerData) => {
  //   console.log('[CommitDetailContainer] renderResult:', data);
  //   if (!data) return null;
  //   const currentCommit = data?.commit;
  //   if (currentCommit !== lastCommit) {
  //     sub.dispose();
  //     if (currentCommit?.isPresent()) {
  //       let disposables = currentCommit
  //         .getMultiFileDiff()
  //         .getFilePatches()
  //         .map((fp) => {
  //           return fp.onDidChangeRenderStatus(() => forceUpdate());
  //         });
  //       sub = new CompositeDisposable(...disposables);
  //     }
  //     lastCommit = currentCommit;
  //   }
  //
  //   if (
  //     props.repository.isLoading() ||
  //     data === null ||
  //     !data.commit.isPresent()
  //   ) {
  //     return <LoadingView />;
  //   }
  //
  //   return <CommitDetailController {...data} {...props} />;
  // };
  let readyToShow = () => {
    let data = commitData();
    return !props.repository.isLoading() && data?.commit.isPresent();
  };
  return solid.createComponent(solid.Switch, {
    get fallback() {
      return solid.createComponent(lib_views_loadingView, {});
    },
    get children() {
      return solid.createComponent(solid.Match, {
        get when() {
          return readyToShow();
        },
        get children() {
          return solid.createComponent(lib_controllers_commitDetailController, solid.mergeProps(commitData, props));
        }
      });
    }
  });
}

module.exports = CommitDetailContainer;
