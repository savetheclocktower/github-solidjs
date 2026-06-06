'use strict';

var index = require('../../index5.js');
var solid = require('../../solid.js');
var lib_controllers_remoteController = require('../controllers/remote-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_utils_console = require('../../console.js');
var lib_views_loadingView = require('../views/loading-view.js');
var lib_views_queryErrorView = require('../views/query-error-view.js');
require('electron');
require('../controllers/issueish-searches-controller.js');
require('../../web.js');
require('../models/search.js');
require('./current-pull-request-container.js');
require('../controllers/issueish-list-controller.js');
require('../../index3.js');
require('../../_commonjsHelpers.js');
require('../models/issueish.js');
require('../../moment.js');
require('url');
require('../../worker-manager.js');
require('atom');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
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
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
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
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('../../graphql.web.js');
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

const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[RemoteContainer]', {
  enabled: DEBUG
});
const QUERY = lib_graphql_index.graphql(`
  query remoteContainerQuery($owner: String!, $name: String!) {
    repository(owner: $owner, name: $name) {
      id
      defaultBranchRef {
        prefix
        name
      }
    }
  }
`);
function useRemoteContainerQuery(variables, queryOptions = () => ({})) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const token = lib_hooks_useGithubClient.useGithubClientToken();
  return index.useQuery(() => {
    let vars = variables();
    let enabled = vars !== null && typeof token() === 'string';
    CONSOLE.log('In useRemoteContainerQuery with variables:', vars);
    return {
      queryKey: lib_queries_keys.KEYS.remoteContainer(vars?.owner ?? '', vars?.name ?? ''),
      async queryFn() {
        return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, vars);
      },
      enabled,
      ...queryOptions()
    };
  });
}
function RemoteContainer(props) {
  let validToken = () => {
    return typeof props.token === 'string' ? props.token : null;
  };
  return solid.createComponent(solid.Switch, {
    get children() {
      return solid.createComponent(solid.Match, {
        get when() {
          return !!validToken();
        },
        get children() {
          return solid.createComponent(RemoteContainerWithValidToken, props);
        }
      });
    }
  });
}
function RemoteContainerWithValidToken(props) {
  let variables = () => {
    let owner = props.remote.getOwner();
    let name = props.remote.getRepo();
    if (!owner || !name) return null;
    return {
      owner,
      name
    };
  };
  const $query = useRemoteContainerQuery(variables);
  solid.createEffect(() => {
    console.log('[RemoteContainer] Tanstack query data is now:', $query.data);
  });
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return $query.isError;
        },
        get children() {
          return solid.createComponent(lib_views_queryErrorView.default, {
            get error() {
              return $query.error;
            },
            get login() {
              return props.handleLogin;
            },
            get logout() {
              return props.handleLogout;
            },
            get retry() {
              return $query.refetch;
            }
          });
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $query.isLoading;
        },
        get children() {
          return solid.createComponent(lib_views_loadingView, {});
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return !!$query.data;
        },
        get children() {
          return solid.createComponent(lib_controllers_remoteController, {
            get endpoint() {
              return props.endpoint;
            },
            get token() {
              return props.token;
            },
            get repository() {
              return $query.data.repository;
            },
            get workingDirectory() {
              return props.workingDirectory;
            },
            get workspace() {
              return props.workspace;
            },
            get remote() {
              return props.remote;
            },
            get remotes() {
              return props.remotes;
            },
            get branches() {
              return props.branches;
            },
            get aheadCount() {
              return props.aheadCount;
            },
            get pushInProgress() {
              return props.pushInProgress;
            },
            get onPushBranch() {
              return props.onPushBranch;
            }
          });
        }
      })];
    }
  });
}

module.exports = RemoteContainer;
