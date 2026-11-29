'use strict';

var index = require('../../index3.js');
var solid = require('../../solid.js');
var lib_controllers_issueishListController = require('../controllers/issueish-list-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_utils_console = require('../../console.js');
var lib_views_createPullRequestTile = require('../views/create-pull-request-tile.js');
require('@electron/remote');
require('../atom/menu-context.js');
require('../models/issueish.js');
require('../../moment.js');
require('../../_commonjsHelpers.js');
require('url');
require('../models/build-status.js');
require('../hooks/use-pr-checks.js');
require('../accumulators/accumulator.js');
require('../../web.js');
require('atom');
require('../utils/timer.js');
require('../views/check-run-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../views/github-dotcom-markdown.js');
require('../atom/commands.js');
require('../atom-environment.js');
require('../items/issueish-tooltip-item.js');
require('./issueish-tooltip-container.js');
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
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../../graphql.web.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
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

const DEBUG = false;
const CONSOLE = new lib_utils_console.Console('[CurrentPullRequestContainer]', {
  enabled: DEBUG
});
const QUERY = lib_graphql_index.graphql(`
    query currentPullRequestContainerQuery(
      $headOwner: String!
      $headName: String!
      $headRef: String!
      $first: Int!
      $checkSuiteCount: Int!
      $checkSuiteCursor: String
      $checkRunCount: Int!
      $checkRunCursor: String
    ) {
      repository(owner: $headOwner, name: $headName) {
        ref(qualifiedName: $headRef) {
          associatedPullRequests(first: $first, states: [OPEN]) {
            totalCount
            nodes {
              ...issueishListController_results
            }
          }
        }
      }
    }
  `, [lib_controllers_issueishListController.ISSUEISH_LIST_CONTROLLER_RESULTS]);
function createCurrentPullRequestContainerQuery(variables) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  CONSOLE.log('createCurrentPullRequestContainerQuery using client:', client(), performance.now());
  // UGH. Should be paginated? Let's start with non-paginated and progress from
  // there.
  return index.useQuery(() => {
    let vars = variables() ?? {};
    let {
      headOwner,
      headName,
      headRef,
      first
    } = vars;
    return {
      queryKey: lib_queries_keys.KEYS.currentPullRequestContainer(headOwner, headName, headRef, first),
      async queryFn() {
        let vars = variables();
        CONSOLE.log('Requesting with variables:', vars);
        let response = await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, vars);
        CONSOLE.log('Response:', response);
        // A missing repository or ref just means no pull requests.
        return response.repository?.ref?.associatedPullRequests ?? {
          totalCount: 0,
          nodes: []
        };
      },
      enabled: variables() !== null
    };
  });
}
function CurrentPullRequestContainer(rawProps) {
  const props = solid.mergeProps({
    limit: 5
  }, rawProps);
  CONSOLE.log('Props:', {
    ...props
  });
  const queryVariables = solid.createMemo(() => {
    const head = props.branches.getHeadBranch();
    if (!head.isPresent()) {
      CONSOLE.error('queryVariables = null because head is present?', head.isPresent());
      return null;
    }
    const push = head.getPush();
    if (!push.isPresent() || !push.isRemoteTracking()) {
      CONSOLE.error('queryVariables = null because push is present?', push.isPresent(), 'and is remote tracking?', push.isRemoteTracking());
      return null;
    }
    const pushRemote = props.remotes.withName(push.getRemoteName());
    if (!pushRemote.isPresent() || !pushRemote.isGithubRepo()) {
      CONSOLE.error('queryVariables = null because remote is present?', pushRemote.isPresent(), 'and is GitHub repo?', !pushRemote.isGithubRepo());
      return null;
    }
    return {
      headOwner: pushRemote.getOwner(),
      headName: pushRemote.getRepo(),
      headRef: push.getRemoteRef(),
      first: props.limit,
      checkSuiteCount: lib_helpers.CHECK_SUITE_PAGE_SIZE,
      checkSuiteCursor: null,
      checkRunCount: lib_helpers.CHECK_RUN_PAGE_SIZE,
      checkRunCursor: null
    };
  });
  const $query = createCurrentPullRequestContainerQuery(queryVariables);
  const renderEmptyTile = () => {
    return solid.createComponent(lib_views_createPullRequestTile, {
      get repository() {
        return props.repository;
      },
      get remote() {
        return props.remote;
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
      get onCreatePr() {
        return props.onCreatePr;
      }
    });
  };
  const controllerProps = () => ({
    title: 'Checked out pull request',
    onOpenIssueish: props.onOpenIssueish,
    onOpenReviews: props.onOpenReviews,
    emptyComponent: renderEmptyTile,
    needReviewsButton: true
  });
  const listControllerResults = () => {
    return ($query.data?.nodes ?? []).filter(node => !!node);
  };
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return $query.isError;
        },
        get children() {
          return solid.createComponent(lib_controllers_issueishListController.default, solid.mergeProps({
            isLoading: false,
            get error() {
              return $query.error;
            }
          }, controllerProps));
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return queryVariables() === null;
        },
        get children() {
          return solid.createComponent(lib_controllers_issueishListController.default, solid.mergeProps({
            isLoading: false
          }, controllerProps));
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $query.isPending;
        },
        get children() {
          return solid.createComponent(lib_controllers_issueishListController.default, solid.mergeProps({
            isLoading: true
          }, controllerProps));
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $query.isSuccess;
        },
        get children() {
          return solid.createComponent(lib_controllers_issueishListController.default, solid.mergeProps({
            get total() {
              return $query.data.totalCount;
            },
            get results() {
              return listControllerResults();
            },
            isLoading: false,
            get endpoint() {
              return props.endpoint;
            },
            resultFilter: issueish => issueish.getHeadRepositoryID() === props.repository.id
          }, controllerProps));
        }
      })];
    }
  });
}

module.exports = CurrentPullRequestContainer;
