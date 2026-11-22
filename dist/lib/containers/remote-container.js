'use strict';

var index = require('../../index3.js');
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
require('@electron/remote');
require('../models/issueish.js');
require('../../moment.js');
require('../../_commonjsHelpers.js');
require('url');
require('../../helpers.js');
require('atom');
require('../../index.js');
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
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../models/build-status.js');
require('../accumulators/check-suites-accumulator.js');
require('../views/check-run-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../views/github-dotcom-markdown.js');
require('../items/issueish-tooltip-item.js');
require('./issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('./user-mention-tooltip-container.js');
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
require('./issueish-search-container.js');
require('../items/reviews-item.js');
require('../../graphql.web.js');
require('../atom-environment.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');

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
