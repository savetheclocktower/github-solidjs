'use strict';

var index = require('../../index4.js');
var solid = require('../../solid.js');
var lib_models_branch = require('../models/branch.js');
var lib_models_branchSet = require('../models/branch-set.js');
var lib_models_endpoint = require('../models/endpoint.js');
var lib_models_operationStateObserver = require('../models/operation-state-observer.js');
var lib_models_refresher = require('../models/refresher.js');
var lib_models_remote = require('../models/remote.js');
var lib_models_remoteSet = require('../models/remote-set.js');
var lib_controllers_githubTabController = require('../controllers/github-tab-controller.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_utils_console = require('../../console.js');
require('util');
require('../../helpers.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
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
require('../models/author.js');
require('../../use-github-client.js');
require('../../graphql.web.js');
require('../views/query-error-view.js');
require('../../web.js');
require('../atom-environment.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../views/github-tab-view.js');
require('./github-tab-header-container.js');
require('../../index3.js');
require('../controllers/github-tab-header-controller.js');
require('../views/github-tab-header-view.js');
require('../graphql/index.js');
require('../queries/keys.js');
require('./remote-container.js');
require('../controllers/remote-controller.js');
require('../views/loading-view.js');
require('../controllers/issueish-searches-controller.js');
require('../models/search.js');
require('./current-pull-request-container.js');
require('../controllers/issueish-list-controller.js');
require('@electron/remote');
require('../atom/menu-context.js');
require('../models/issueish.js');
require('../../moment.js');
require('../models/build-status.js');
require('../hooks/use-pr-checks.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../views/check-run-view.js');
require('../views/github-dotcom-markdown.js');
require('../atom/commands.js');
require('../items/issueish-tooltip-item.js');
require('./issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../views/issueish-link.js');
require('../items/issueish-detail-item.js');
require('../views/check-suite-view.js');
require('../views/issueish-list-view.js');
require('../views/accordion.js');
require('../views/query-error-tile.js');
require('../views/status-donut-chart.js');
require('../views/donut-chart.js');
require('../views/time-ago.js');
require('../views/create-pull-request-tile.js');
require('./issueish-search-container.js');
require('../items/reviews-item.js');
require('../views/github-blank-nolocal.js');
require('../views/github-blank-noremote.js');
require('../views/github-blank-uninitialized.js');
require('../views/remote-selector-view.js');

const DEBUG = false;
const CONSOLE = new lib_utils_console.Console('[GithubTabContainer]', {
  enabled: DEBUG
});
const DEFAULT_DERIVED_DATA = {
  endpoint: lib_models_endpoint.DOTCOM,
  allRemotes: new lib_models_remoteSet(),
  githubRemotes: new lib_models_remoteSet(),
  currentRemote: lib_models_remote.NULL_REMOTE,
  branches: new lib_models_branchSet(),
  currentBranch: lib_models_branch.NULL_BRANCH,
  aheadCount: 0,
  manyRemotesAvailable: false,
  pushInProgress: false,
  workingDirectory: ''
};
function GithubTabContainer(props) {
  CONSOLE.log('Props:', props);
  let refresher = new lib_models_refresher();
  solid.createEffect(solid.on(() => props.repository, repository => {
    const operations = new lib_models_operationStateObserver.default(repository, lib_models_operationStateObserver.PUSH, lib_models_operationStateObserver.PULL, lib_models_operationStateObserver.FETCH);
    const sub = operations.onDidComplete(() => refresher.trigger());
    solid.onCleanup(() => {
      sub.dispose();
      operations.dispose();
    });
  }));
  solid.onCleanup(() => {
    refresher.dispose();
  });
  // `isPresent()` isn't reactive; re-read it whenever the repository changes
  // state.
  const isPresent = lib_hooks_useModelValue.useModelValue(() => props.repository, repo => repo.isPresent(), (repo, onChange) => repo.onDidChangeState(onChange));
  // A loading repository's data resolves right away (as empty), so check the
  // repository itself too.
  const repoIsLoading = lib_hooks_useModelValue.useModelValue(() => props.repository, repo => repo.isLoading(), (repo, onChange) => repo.onDidChangeState(onChange));
  // A number that we bump when the repository updates. This triggers a data
  // refetch.
  const [repoVersion, setRepoVersion] = solid.createSignal(0);
  solid.createEffect(solid.on(() => props.repository, repository => {
    const sub = repository.onDidUpdate(() => setRepoVersion(v => v + 1));
    solid.onCleanup(() => sub.dispose());
  }));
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
  const [repoData] = solid.createResource(() => ({
    repository: props.repository,
    version: repoVersion()
  }), ({
    repository
  }) => fetchRepositoryData(repository));
  let derivedRepoData = () => {
    let endpoint = lib_models_endpoint.DOTCOM;
    let data = repoData();
    if (data == null) return DEFAULT_DERIVED_DATA;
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
  const endpoint = () => derivedRepoData().endpoint;
  const [loginVersion, setLoginVersion] = solid.createSignal(0);
  solid.createEffect(solid.on(() => props.loginModel, loginModel => {
    const sub = loginModel.onDidUpdate(() => setLoginVersion(v => v + 1));
    solid.onCleanup(() => sub.dispose());
  }));
  const [token] = solid.createResource(() => ({
    loginModel: props.loginModel,
    version: loginVersion()
  }), ({
    loginModel
  }) => loginModel.getToken(endpoint().getLoginAccount()));
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return !repoData() || repoIsLoading();
        },
        get children() {
          return solid.createComponent(lib_controllers_githubTabController, solid.mergeProps(props, DEFAULT_DERIVED_DATA, {
            refresher: refresher,
            isLoading: true,
            get token() {
              return token() ?? null;
            }
          }));
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return !isPresent();
        },
        get children() {
          return solid.createComponent(lib_controllers_githubTabController, solid.mergeProps(props, DEFAULT_DERIVED_DATA, {
            refresher: refresher,
            isLoading: false,
            get token() {
              return token() ?? null;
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
              return token() ?? null;
            }
          }));
        }
      })];
    }
  });
}

module.exports = GithubTabContainer;
