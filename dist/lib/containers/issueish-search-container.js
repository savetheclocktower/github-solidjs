'use strict';

var index = require('../../index3.js');
var solid = require('../../solid.js');
var lib_controllers_issueishListController = require('../controllers/issueish-list-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_utils_console = require('../../console.js');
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
const CONSOLE = new lib_utils_console.Console('[IssueishSearchContainer]', {
  enabled: DEBUG
});
const QUERY = lib_graphql_index.graphql(`
    query issueishSearchContainerQuery(
      $searchQuery: String!
      $first: Int!
      $checkSuiteCount: Int!
      $checkSuiteCursor: String
      $checkRunCount: Int!
      $checkRunCursor: String
    ) {
      search(first: $first, query: $searchQuery, type: ISSUE) {
        issueCount
        nodes {
          ...issueishListController_results
        }
      }
    }
  `, [lib_controllers_issueishListController.ISSUEISH_LIST_CONTROLLER_RESULTS]);
function createIssueishSearchContainerQuery(variables, queryOptions = () => ({})) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  // `gqlQuery` throws only `QueryError`s.
  let $query = index.useQuery(() => {
    let vars = variables();
    return {
      queryKey: lib_queries_keys.KEYS.issueishSearchContainer(vars.searchQuery),
      async queryFn() {
        // CONSOLE.log('Client is:', client()._timestamp);
        let result = await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, vars);
        CONSOLE.log('Query result:', result);
        return result;
      },
      ...queryOptions()
    };
  });
  solid.createEffect(solid.on(() => $query.isError, newIsError => {
    if (newIsError) {
      CONSOLE.error('QUERY ERROR:', $query.error);
    }
  }));
  return $query;
}
// The search can return any kind of node, but only pull requests select any
// fields; everything else comes back as (at most) a `__typename`.
function isPullRequestResult(node) {
  return node != null && 'number' in node;
}
// interface QueryParams {
//   searchQuery: string;
//   first: number;
//   checkSuiteCount: number;
//   checkSuiteCursor: string | null;
//   checkRunCount: number;
//   checkRunCursor: string | null;
//   [key: string]: unknown;
// }
function IssueishSearchContainer(rawProps) {
  const props = solid.mergeProps({
    limit: 20
  }, rawProps);
  CONSOLE.log('Props:', props);
  const variables = () => ({
    searchQuery: props.search.createQuery(),
    first: props.limit,
    checkSuiteCount: lib_helpers.CHECK_SUITE_PAGE_SIZE,
    checkSuiteCursor: null,
    checkRunCount: lib_helpers.CHECK_RUN_PAGE_SIZE,
    checkRunCursor: null
  });
  // A null search has nothing to ask GitHub about.
  const $query = createIssueishSearchContainerQuery(variables, () => ({
    enabled: !props.search.isNull()
  }));
  solid.createEffect(() => {
    CONSOLE.log('Tanstack query data is now:', $query.data);
  });
  const controllerProps = () => ({
    title: props.search.getName(),
    onOpenIssueish: props.onOpenIssueish,
    onOpenReviews: props.onOpenReviews,
    onOpenMore: () => props.onOpenSearch(props.search)
  });
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return props.search.isNull();
        },
        get children() {
          return solid.createComponent(lib_controllers_issueishListController.default, solid.mergeProps({
            isLoading: false
          }, controllerProps));
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $query.isError;
        },
        get children() {
          return solid.createComponent(lib_controllers_issueishListController.default, solid.mergeProps({
            isLoading: false,
            get error() {
              return $query.error ?? undefined;
            }
          }, controllerProps));
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return !$query.data;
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
              return $query.data.search.issueCount;
            },
            get results() {
              return ($query.data.search.nodes ?? []).filter(isPullRequestResult);
            },
            isLoading: false
          }, controllerProps));
        }
      })];
    }
  });
}

module.exports = IssueishSearchContainer;
