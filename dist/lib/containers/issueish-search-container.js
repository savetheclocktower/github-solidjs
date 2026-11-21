'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var index = require('../../index3.js');
var atom = require('atom');
var solid = require('../../solid.js');
var lib_controllers_issueishListController = require('../controllers/issueish-list-controller.js');
var lib_accumulators_checkRunsAccumulator = require('../accumulators/check-runs-accumulator.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_utils_console = require('../../console.js');
var lib_views_checkSuiteView = require('../views/check-suite-view.js');
require('@electron/remote');
require('../models/issueish.js');
require('../../moment.js');
require('../../_commonjsHelpers.js');
require('url');
require('../models/build-status.js');
require('../accumulators/check-suites-accumulator.js');
require('../../web.js');
require('../views/check-run-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../views/github-dotcom-markdown.js');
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
require('../../file-patch-pane-item.js');
require('../../base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../../graphql.web.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../items/user-mention-tooltip-item.js');
require('./user-mention-tooltip-container.js');
require('../views/issueish-link.js');
require('electron');
require('../items/issueish-detail-item.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../views/issueish-list-view.js');
require('../views/accordion.js');
require('../views/query-error-tile.js');
require('../views/status-donut-chart.js');
require('../views/donut-chart.js');
require('../views/time-ago.js');

const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[IssueishSearchContainer]', {
  enabled: DEBUG
});
const CHECK_SUITES_ACCUMULATOR_COMMIT = lib_graphql_index.graphql(`
    fragment checkSuitesAccumulator_commit on Commit {
      id
      checkSuites(first: $checkSuiteCount, after: $checkSuiteCursor) {
        pageInfo {
          hasNextPage
          endCursor
        }

        edges {
          cursor
          node {
            id
            status
            conclusion

            ...checkSuiteView_checkSuite
            ...checkRunsAccumulator_checkSuite
          }
        }
      }
    }
  `, [lib_views_checkSuiteView.CHECK_SUITE_VIEW_CHECK_SUITE, lib_accumulators_checkRunsAccumulator.CHECK_RUNS_ACCUMULATOR_CHECK_SUITE]);
const ISSUEISH_LIST_CONTROLLER_RESULTS = lib_graphql_index.graphql(`
    fragment issueishListController_results on PullRequest {
      number
      title
      url
      author {
        login
        avatarUrl
      }
      createdAt
      headRefName

      repository {
        id
        name
        owner {
          login
        }
      }

      commits(last: 1) {
        nodes {
          commit {
            status {
              contexts {
                id
                state
              }
            }

            ...checkSuitesAccumulator_commit
          }
        }
      }
    }
  `, [CHECK_SUITES_ACCUMULATOR_COMMIT]);
// ${}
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
  `, [ISSUEISH_LIST_CONTROLLER_RESULTS]);
function createIssueishSearchContainerQuery(variables, queryOptions = () => ({})) {
  const client = lib_hooks_useGithubClient.useGithubClient();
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
  new atom.Disposable();
  const variables = () => ({
    searchQuery: props.search.createQuery(),
    first: props.limit,
    checkSuiteCount: lib_helpers.CHECK_SUITE_PAGE_SIZE,
    checkSuiteCursor: null,
    checkRunCount: lib_helpers.CHECK_RUN_PAGE_SIZE,
    checkRunCursor: null
  });
  const $query = createIssueishSearchContainerQuery(variables);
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
              return $query.data.search.nodes;
            },
            isLoading: false
          }, controllerProps));
        }
      })];
    }
  });
}

exports.CHECK_SUITES_ACCUMULATOR_COMMIT = CHECK_SUITES_ACCUMULATOR_COMMIT;
exports.default = IssueishSearchContainer;
