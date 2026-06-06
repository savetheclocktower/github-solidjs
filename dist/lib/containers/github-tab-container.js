'use strict';

var atom = require('atom');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_models_branch = require('../models/branch.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_models_endpoint = require('../models/endpoint.js');
var lib_models_modelObserver = require('../models/model-observer.js');
var lib_models_operationStateObserver = require('../models/operation-state-observer.js');
var lib_models_refresher = require('../models/refresher.js');
var lib_models_remote = require('../models/remote.js');
var lib_controllers_githubTabController = require('../controllers/github-tab-controller.js');
var lib_utils_console = require('../../console.js');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../../web.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../models/patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/repository-states/cache/keys.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');
require('../hooks/use-github-client.js');
require('../../graphql.web.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('../views/github-tab-view.js');
require('./github-tab-header-container.js');
require('../../index5.js');
require('../controllers/github-tab-header-controller.js');
require('../views/github-tab-header-view.js');
require('../graphql/index.js');
require('../queries/keys.js');
require('./remote-container.js');
require('../controllers/remote-controller.js');
require('../controllers/issueish-searches-controller.js');
require('../models/search.js');
require('./current-pull-request-container.js');
require('../controllers/issueish-list-controller.js');
require('../models/issueish.js');
require('../../moment.js');
require('../models/build-status.js');
require('../../check-suites-accumulator.js');
require('../items/issueish-tooltip-item.js');
require('./issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('./user-mention-tooltip-container.js');
require('../models/repository.js');
require('../action-pipeline.js');
require('../models/repository-states/loading.js');
require('../models/repository-states/loading-guess.js');
require('../models/repository-states/absent.js');
require('../models/repository-states/absent-guess.js');
require('../models/repository-states/cloning.js');
require('../models/repository-states/destroyed.js');
require('../models/repository-states/empty.js');
require('../models/repository-states/initializing.js');
require('../models/repository-states/present.js');
require('../models/discard-history.js');
require('../models/discard-history-stores.js');
require('../models/workspace-change-observer.js');
require('../models/event-logger.js');
require('../models/repository-states/too-large.js');
require('../items/commit-detail-item.js');
require('./commit-detail-container.js');
require('../controllers/commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index6.js');
require('../mutations/add-pr-review.js');
require('../controllers/emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../mutations/add-pr-review-comment.js');
require('../mutations/resolve-review-thread.js');
require('../mutations/submit-pr-review.js');
require('../mutations/unresolve-review-thread.js');
require('../controllers/pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('../views/actionable-review-view.js');
require('../views/checkout-button.js');
require('../views/time-ago.js');
require('../hooks/use-github-login.js');
require('./aggregated-reviews-container.js');
require('../accumulators/review-summaries-accumulator.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/review-threads-accumulator.js');
require('../accumulators/review-comments-accumulator.js');
require('./comment-positioning-container.js');
require('crypto');
require('whats-my-line');
require('./pr-patch-container.js');
require('../models/patch/filter.js');
require('../views/issue-detail-view.js');
require('../controllers/issue-timeline-controller.js');
require('../views/timeline-items/cross-referenced-events-view.js');
require('../views/timeline-items/crossed-referenced-event-view.js');
require('../views/timeline-items/issue-comment-view.js');
require('../periodic-refresher.js');
require('../views/issueish-badge.js');
require('../views/pr-commits-view.js');
require('../views/pr-commit-view.js');
require('../views/pr-status-context-view.js');
require('../views/status-donut-chart.js');
require('../views/donut-chart.js');
require('../views/reviews-footer-view.js');
require('../views/issueish-list-view.js');
require('../views/accordion.js');
require('../views/query-error-tile.js');
require('../views/create-pull-request-tile.js');
require('./issueish-search-container.js');
require('../views/github-blank-nolocal.js');
require('../views/github-blank-uninitialized.js');

const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[GithubTabContainer]', {
  enabled: DEBUG
});
const DEFAULT_DERIVED_DATA = {
  endpoint: lib_models_endpoint.DOTCOM,
  allRemotes: new lib_gitPromptServer.RemoteSet(),
  githubRemotes: new lib_gitPromptServer.RemoteSet(),
  currentRemote: lib_models_remote.NULL_REMOTE,
  branches: new lib_gitPromptServer.BranchSet(),
  currentBranch: lib_models_branch.NULL_BRANCH,
  aheadCount: 0,
  manyRemotesAvailable: false,
  pushInProgress: false,
  workingDirectory: ''
};
function GithubTabContainer(props) {
  CONSOLE.log('Props:', props);
  const [lastRepository, setLastRepository] = solid.createSignal();
  let remoteOperationObserver = undefined;
  let refresher = new lib_models_refresher();
  let observerSub = new atom.Disposable();
  solid.createEffect(solid.on(() => props.repository, currentRepo => {
    if (currentRepo !== lastRepository()) {
      remoteOperationObserver?.dispose();
      observerSub.dispose();
      remoteOperationObserver = new lib_models_operationStateObserver.default(props.repository, lib_models_operationStateObserver.PUSH, lib_models_operationStateObserver.PULL, lib_models_operationStateObserver.FETCH);
      observerSub = remoteOperationObserver.onDidComplete(() => refresher.trigger());
      setLastRepository(props.repository);
    }
  }));
  solid.onCleanup(() => {
    observerSub.dispose();
    remoteOperationObserver?.dispose();
    refresher.dispose();
  });
  const fetchRepositoryData = repository => {
    return index.pProps({
      workingDirectory: repository.getWorkingDirectoryPath(),
      allRemotes: repository.getRemotes(),
      branches: repository.getBranches(),
      selectedRemoteName: repository.getConfig('atomGithub.currentRemote').then(value => value ?? ''),
      aheadCount: repository.getBranches().then(branches => branches.getHeadBranch()).then(currentBranch => repository.getAheadCount(currentBranch.getName())),
      pushInProgress: repository.getOperationStates().isPushInProgress()
    });
  };
  const didUpdate = () => {
    setRepoData(observer.getActiveModelData());
  };
  const [repoData, setRepoData] = solid.createSignal(null);
  const observer = new lib_models_modelObserver({
    fetchData: fetchRepositoryData,
    didUpdate
  });
  solid.createEffect(() => observer.setActiveModel(props.repository));
  const [token, setToken] = solid.createSignal(null);
  solid.createEffect(() => {
    CONSOLE.log('TOKEN changed to', token());
  });
  const fetchToken = loginModel => {
    return loginModel.getToken(endpoint().getLoginAccount());
  };
  const didUpdateToken = (_, newData) => setToken(newData);
  const tokenObserver = new lib_models_modelObserver({
    fetchData: fetchToken,
    didUpdate: didUpdateToken
  });
  solid.createEffect(() => tokenObserver.setActiveModel(props.loginModel));
  const endpoint = () => derivedRepoData().endpoint;
  let derivedRepoData = () => {
    let endpoint = lib_models_endpoint.DOTCOM;
    let data = repoData();
    if (data === null) return DEFAULT_DERIVED_DATA;
    let githubRemotes = data.allRemotes.filter(remote => remote.isGithubRepo());
    let currentBranch = data.branches.getHeadBranch();
    let currentRemote = githubRemotes.withName(data.selectedRemoteName);
    let manyRemotesAvailable = false;
    if (!currentRemote.isPresent() && githubRemotes.size() === 1) {
      currentRemote = Array.from(githubRemotes)[0];
    } else if (!currentRemote.isPresent() && githubRemotes.size() > 1) {
      manyRemotesAvailable = true;
    }
    return {
      ...data,
      githubRemotes,
      currentBranch,
      currentRemote,
      manyRemotesAvailable,
      endpoint
    };
  };
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return !repoData();
        },
        get children() {
          return solid.createComponent(lib_controllers_githubTabController, solid.mergeProps(props, DEFAULT_DERIVED_DATA, {
            refresher: refresher,
            isLoading: true,
            get token() {
              return token() ?? undefined;
            }
          }));
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return !props.repository.isPresent();
        },
        get children() {
          return solid.createComponent(lib_controllers_githubTabController, solid.mergeProps(props, DEFAULT_DERIVED_DATA, {
            refresher: refresher,
            isLoading: false,
            get token() {
              return token() ?? undefined;
            }
          }));
        }
      }), solid.createComponent(solid.Match, {
        when: true,
        get children() {
          return solid.createComponent(lib_controllers_githubTabController, solid.mergeProps(props, derivedRepoData, {
            refresher: refresher,
            isLoading: false,
            get token() {
              return token() ?? undefined;
            }
          }));
        }
      })];
    }
  });
}

module.exports = GithubTabContainer;
