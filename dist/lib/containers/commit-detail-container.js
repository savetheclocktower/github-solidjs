'use strict';

var solid = require('../../solid-z-Hc6QoT.js');
var index = require('../../index-Cpnpdtc7.js');
var eventKit = require('../../event-kit-C8-2dERA.js');
var lib_views_observeModel = require('../views/observe-model.js');
var lib_views_loadingView = require('../views/loading-view.js');
var lib_controllers_commitDetailController = require('../controllers/commit-detail-controller.js');
require('../models/model-observer.js');
require('../../web-A_fTijwr.js');
require('../views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../moment-CqgAsJ81.js');
require('../atom/commands.js');
require('atom');

function CommitDetailContainer(props) {
  const [key, setKey] = solid.createSignal(0);
  let sub = new eventKit.eventKitExports.CompositeDisposable();
  let lastCommit = null;
  const forceUpdate = () => setKey(k => k + 1);
  solid.onCleanup(() => sub?.dispose());
  const fetchData = async repository => {
    return await index.pProps({
      commit: repository.getCommit(props.sha),
      currentBranch: repository.getCurrentBranch(),
      currentRemote: repository.getCurrentBranch().then(branch => branch.getName()).then(branchName => repository.getRemoteForBranch(branchName)),
      isCommitPushed: repository.isCommitPushed(props.sha)
    });
  };
  const renderResult = data => {
    const currentCommit = data?.commit;
    if (currentCommit !== lastCommit) {
      sub.dispose();
      if (currentCommit?.isPresent()) {
        let disposables = currentCommit.getMultiFileDiff().getFilePatches().map(fp => {
          return fp.onDidChangeRenderStatus(() => forceUpdate());
        });
        sub = new eventKit.eventKitExports.CompositeDisposable(...disposables);
      }
      lastCommit = currentCommit;
    }
    if (props.repository.isLoading() || data === null || !data.commit.isPresent()) {
      return solid.createComponent(lib_views_loadingView, {});
    }
    return solid.createComponent(lib_controllers_commitDetailController, solid.mergeProps({
      get key() {
        return key();
      }
    }, data, props));
  };
  return solid.createComponent(lib_views_observeModel, {
    get model() {
      return props.repository;
    },
    fetchData: fetchData,
    children: renderResult
  });
}

module.exports = CommitDetailContainer;
