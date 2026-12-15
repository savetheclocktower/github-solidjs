'use strict';

var atom = require('atom');
var index = require('../../index4.js');
var solid = require('../../solid.js');
var lib_models_branch = require('../models/branch.js');
var lib_models_commit = require('../models/commit.js');
var lib_controllers_gitTabController = require('../controllers/git-tab-controller.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
require('../models/author.js');
require('../models/patch/builder.js');
require('../../console.js');
require('../models/patch/file.js');
require('../models/patch/file-patch.js');
require('../../helpers.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../atom-environment.js');
require('../../composite-git-strategy.js');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
require('crypto');
require('../models/branch-set.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../hooks/use-mentionable-users.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../hooks/use-config.js');
require('../../use-github-client.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('../views/offline-view.js');
require('../views/git-tab-view.js');
require('../controllers/commit-controller.js');
require('../hooks/use-is-active-pane-item.js');
require('../items/commit-preview-item.js');
require('../views/commit-view.js');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');
require('../atom/tooltip.js');
require('../atom/ui/select.js');
require('../focusable-group.js');
require('../views/co-author-form.js');
require('../controllers/git-tab-header-controller.js');
require('../views/git-tab-header-view.js');
require('../controllers/recent-commits-controller.js');
require('../items/commit-detail-item.js');
require('../views/recent-commits-view.js');
require('../../moment.js');
require('../emoji.js');
require('../views/time-ago.js');
require('../views/git-identity-view.js');
require('../views/staging-view.js');
require('../models/composite-list-selection.js');
require('../models/list-selection.js');
require('../models/conflicts/resolution-progress.js');
require('../items/git-tab-item-context.js');
require('../views/file-patch-list-item-view.js');
require('../views/merge-conflict-list-item-view.js');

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
  const [repoData] = lib_hooks_useModelValue.useModelResource(() => props.repository, fetchData, (repo, onChange) => new atom.CompositeDisposable(repo.onDidUpdate(onChange), repo.onDidChangeState(onChange)));
  let combinedProps = () => solid.mergeProps(repoData() ?? DEFAULT_REPO_DATA, props);
  return solid.createComponent(lib_controllers_gitTabController, solid.mergeProps(combinedProps, {
    get repositoryDrift() {
      return props.repository !== (repoData()?.repository ?? null);
    }
  }));
}

module.exports = GitTabContainer;
