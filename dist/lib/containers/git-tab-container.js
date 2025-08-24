'use strict';

var atom = require('atom');
var index = require('../../index3.js');
var solid = require('../../solid.js');
var lib_models_branch = require('../models/branch.js');
var lib_models_commit = require('../models/commit.js');
var lib_models_modelObserver = require('../models/model-observer.js');
var lib_controllers_gitTabController = require('../controllers/git-tab-controller.js');
require('../models/author.js');
require('../models/patch/builder.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('../models/patch/file.js');
require('../models/patch/file-patch.js');
require('../../event-kit.js');
require('../../helpers.js');
require('../../_commonjsHelpers.js');
require('../../index2.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../atom/pane-item.js');
require('../../web.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../views/loading-view.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../atom/octicon.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../models/patch/patch-buffer.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/user-store.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../../git-shell-out-strategy.js');
require('../../index.js');
require('electron');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../views/git-timings-view.js');
require('../worker-manager.js');
require('querystring');
require('../models/branch-set.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-tab-view.js');
require('../views/staging-view.js');
require('../models/composite-list-selection.js');
require('../models/list-selection.js');
require('../models/conflicts/resolution-progress.js');
require('../views/file-patch-list-item-view.js');
require('../views/merge-conflict-list-item-view.js');
require('../views/git-identity-view.js');
require('../controllers/git-tab-header-controller.js');
require('../views/git-tab-header-view.js');
require('../controllers/commit-controller.js');
require('../hooks/use-is-active-pane-item.js');
require('../items/commit-preview-item.js');
require('./commit-preview-container.js');
require('../controllers/commit-preview-controller.js');
require('../views/commit-view.js');
require('../views/observe-model.js');
require('../controllers/recent-commits-controller.js');
require('../items/commit-detail-item.js');
require('./commit-detail-container.js');
require('../controllers/commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index5.js');
require('../../moment.js');
require('../views/recent-commits-view.js');
require('../views/time-ago.js');

const DEFAULT_REPO_DATA = {
  repository: null,
  username: '',
  email: '',
  lastCommit: lib_models_commit.NULL_COMMIT,
  recentCommits: [],
  isMerging: false,
  isRebasing: false,
  hasUndoHistory: false,
  currentBranch: lib_models_branch.NULL_BRANCH,
  unstagedChanges: [],
  stagedChanges: [],
  mergeConflicts: [],
  workingDirectoryPath: null,
  mergeMessage: null,
  fetchInProgress: true
};
function GitTabContainer(props) {
  let fetchData = async repo => {
    let result = await index.pProps({
      repository: repo,
      username: repo.getConfig('user.name').then(n => n || ''),
      email: repo.getConfig('user.email').then(n => n || ''),
      lastCommit: repo.getLastCommit(),
      recentCommits: repo.getRecentCommits({
        max: 10
      }),
      isMerging: repo.isMerging(),
      isRebasing: repo.isRebasing(),
      hasUndoHistory: repo.hasDiscardHistory(),
      currentBranch: repo.getCurrentBranch(),
      unstagedChanges: repo.getUnstagedChanges(),
      stagedChanges: repo.getStagedChanges(),
      mergeConflicts: repo.getMergeConflicts(),
      workingDirectoryPath: repo.getWorkingDirectoryPath(),
      mergeMessage: repo.isMerging().then(isMerging => isMerging ? repo.getMergeMessage() : null),
      fetchInProgress: false
    });
    return result;
  };
  // onMount(() => {
  //   console.warn('[ref-quest] GitTabContainer MOUNTS:', performance.now(), props.ref);
  // });
  //
  // createEffect(() => {
  //   console.log('[GitTabContainer] data is now', repoData());
  // });
  //
  // createEffect(() => {
  //   console.log('[GitTabContainer] New repo state:', props.repositoryState);
  // });
  // let [xData, { refetch }] = createResource(() => fetchData(props.repository));
  // props.repository.onDidFinishUpdating(async () => {
  //   console.log('[GitHub!?] FINISHED UPDATING! ARE THEY THERE?', await props.repository.getUnstagedChanges());
  //   await wait(2000);
  //   console.log('[GitHub!?] ARE THEY THERE NOW?!?', await props.repository.getUnstagedChanges());
  //   console.error(`[GitHub!?] REFETCHING!`);
  //   refetch();
  // });
  let [repoData, setRepoData] = solid.createSignal(null);
  const didUpdate = () => {
    // console.log('[GitTabContainer] didUpdate:', performance.now());
    let newData = observer.getActiveModelData();
    // console.log('[GitTabContainer] Setting new data:', performance.now(), newData);
    setRepoData(newData);
  };
  let observer = new lib_models_modelObserver({
    fetchData,
    didUpdate
  });
  observer.setActiveModel(props.repository);
  // Update the `ModelObserver` when the model changes.
  let stateChangeSub = new atom.Disposable();
  solid.createEffect(solid.on(() => props.repository, repo => {
    observer.setActiveModel(repo);
    stateChangeSub.dispose();
    console.log('[GitTabContainer][$$$] repo __actually changed__ to:', repo.id, repo, repo.state);
    stateChangeSub = repo.onDidChangeState(({
      to
    }) => {
      console.log('[GitTabContainer][$$$] repo state __actually changed__ to:', repo.id, repo, to);
      observer.refreshModelData();
    });
  }));
  // createEffect(() => {
  //   observer.setActiveModel(props.repository);
  // });
  let combinedProps = () => solid.mergeProps(repoData() ?? DEFAULT_REPO_DATA, props);
  return solid.createComponent(lib_controllers_gitTabController, solid.mergeProps(combinedProps, {
    get repositoryDrift() {
      return props.repository !== (repoData()?.repository ?? null);
    }
  }));
}

module.exports = GitTabContainer;
