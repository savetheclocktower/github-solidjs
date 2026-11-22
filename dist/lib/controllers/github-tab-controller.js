'use strict';

var solid = require('../../solid.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_utils_console = require('../../console.js');
var lib_views_githubTabView = require('../views/github-tab-view.js');
var lib_views_loadingView = require('../views/loading-view.js');
require('../../graphql.web.js');
require('../views/query-error-view.js');
require('../../web.js');
require('../atom-environment.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../../helpers.js');
require('atom');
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
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../containers/github-tab-header-container.js');
require('../../index3.js');
require('./github-tab-header-controller.js');
require('../views/github-tab-header-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../graphql/index.js');
require('../queries/keys.js');
require('../containers/remote-container.js');
require('./remote-controller.js');
require('electron');
require('./issueish-searches-controller.js');
require('../models/search.js');
require('../containers/current-pull-request-container.js');
require('./issueish-list-controller.js');
require('@electron/remote');
require('../models/issueish.js');
require('../../moment.js');
require('../models/build-status.js');
require('../accumulators/check-suites-accumulator.js');
require('../views/check-run-view.js');
require('../views/github-dotcom-markdown.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('../views/issueish-link.js');
require('../items/issueish-detail-item.js');
require('../views/check-suite-view.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/check-runs-accumulator.js');
require('../views/issueish-list-view.js');
require('../views/accordion.js');
require('../views/query-error-tile.js');
require('../views/status-donut-chart.js');
require('../views/donut-chart.js');
require('../views/time-ago.js');
require('../views/create-pull-request-tile.js');
require('../containers/issueish-search-container.js');
require('../items/reviews-item.js');
require('../views/github-blank-nolocal.js');
require('../views/github-blank-uninitialized.js');

const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[GitHubTabController]', {
  enabled: DEBUG
});
function GitHubTabController(props) {
  CONSOLE.log('Props:', props);
  const currentEndpoint = () => props.currentRemote.getEndpointOrDotcom();
  const handleLogout = () => {
    props.loginModel.removeToken(currentEndpoint().getLoginAccount());
  };
  const handleLogin = token => {
    if (typeof token !== 'string') return;
    props.loginModel.setToken(currentEndpoint().getLoginAccount(), token);
  };
  const handlePushBranch = (currentBranch, targetRemote) => {
    return props.repository.push(currentBranch.getName(), {
      remote: targetRemote,
      setUpstream: true
    });
  };
  const handleRemoteSelect = (event, remote) => {
    event.preventDefault();
    return props.repository.setConfig('atomGithub.currentRemote', remote.getName());
  };
  const handleTokenRetry = () => props.loginModel.didUpdate();
  const openBoundPublishDialog = () => props.openPublishDialog(props.repository);
  solid.createEffect(() => {
    CONSOLE.log('props.token is now:', props.token);
  });
  return solid.createComponent(solid.Switch, {
    get fallback() {
      return solid.createComponent(lib_views_loadingView, {});
    },
    get children() {
      return solid.createComponent(solid.Match, {
        get when() {
          return typeof props.token === 'string';
        },
        get children() {
          return solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
            get token() {
              return props.token;
            },
            get children() {
              return solid.createComponent(lib_views_githubTabView
              // Connection
              , {
                get endpoint() {
                  return currentEndpoint();
                },
                get token() {
                  return props.token;
                },
                get workspace() {
                  return props.workspace;
                },
                get refresher() {
                  return props.refresher;
                },
                get workingDirectory() {
                  return props.workingDirectory || props.currentWorkDir;
                },
                get contextLocked() {
                  return props.contextLocked;
                },
                get repository() {
                  return props.repository;
                },
                get branches() {
                  return props.branches;
                },
                get currentBranch() {
                  return props.currentBranch;
                },
                get remotes() {
                  return props.githubRemotes;
                },
                get currentRemote() {
                  return props.currentRemote;
                },
                get manyRemotesAvailable() {
                  return props.manyRemotesAvailable;
                },
                get aheadCount() {
                  return props.aheadCount;
                },
                get pushInProgress() {
                  return props.pushInProgress;
                },
                get isLoading() {
                  return props.isLoading;
                },
                handleLogin: handleLogin,
                handleLogout: handleLogout,
                handleTokenRetry: handleTokenRetry,
                handlePushBranch: handlePushBranch,
                handleRemoteSelect: handleRemoteSelect,
                get changeWorkingDirectory() {
                  return props.changeWorkingDirectory;
                },
                get setContextLock() {
                  return props.setContextLock;
                },
                get getCurrentWorkDirs() {
                  return props.getCurrentWorkDirs;
                },
                get onDidChangeWorkDirs() {
                  return props.onDidChangeWorkDirs;
                },
                get openCreateDialog() {
                  return props.openCreateDialog;
                },
                openBoundPublishDialog: openBoundPublishDialog,
                get openCloneDialog() {
                  return props.openCloneDialog;
                },
                get openGitTab() {
                  return props.openGitTab;
                }
              });
            }
          });
        }
      });
    }
  });
}

module.exports = GitHubTabController;
