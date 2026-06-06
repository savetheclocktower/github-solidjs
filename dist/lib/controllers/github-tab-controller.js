'use strict';

var solid = require('../../solid.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_utils_console = require('../../console.js');
var lib_views_githubTabView = require('../views/github-tab-view.js');
var lib_views_loadingView = require('../views/loading-view.js');
require('../../graphql.web.js');
require('../views/query-error-view.js');
require('../../web.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../../worker-manager.js');
require('atom');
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
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../models/model-observer.js');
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
require('../models/branch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../shared/keytar-strategy.js');
require('../containers/github-tab-header-container.js');
require('../../index5.js');
require('./github-tab-header-controller.js');
require('../views/github-tab-header-view.js');
require('../graphql/index.js');
require('../queries/keys.js');
require('../containers/remote-container.js');
require('./remote-controller.js');
require('./issueish-searches-controller.js');
require('../models/search.js');
require('../containers/current-pull-request-container.js');
require('./issueish-list-controller.js');
require('../models/issueish.js');
require('../../moment.js');
require('../models/build-status.js');
require('../../check-suites-accumulator.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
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
require('../containers/commit-detail-container.js');
require('./commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index6.js');
require('../mutations/add-pr-review.js');
require('./emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('./reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../mutations/add-pr-review-comment.js');
require('../mutations/resolve-review-thread.js');
require('../mutations/submit-pr-review.js');
require('../mutations/unresolve-review-thread.js');
require('./pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('../views/actionable-review-view.js');
require('../views/checkout-button.js');
require('../views/time-ago.js');
require('../hooks/use-github-login.js');
require('../containers/aggregated-reviews-container.js');
require('../accumulators/review-summaries-accumulator.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/review-threads-accumulator.js');
require('../accumulators/review-comments-accumulator.js');
require('../containers/comment-positioning-container.js');
require('crypto');
require('whats-my-line');
require('../containers/pr-patch-container.js');
require('../models/patch/filter.js');
require('../views/issue-detail-view.js');
require('./issue-timeline-controller.js');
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
require('../containers/issueish-search-container.js');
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
