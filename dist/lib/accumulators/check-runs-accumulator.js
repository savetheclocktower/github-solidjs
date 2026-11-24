'use strict';

var index = require('../../index3.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_views_checkRunView = require('../views/check-run-view.js');
var lib_accumulators_accumulator = require('./accumulator.js');
var solid = require('../../solid.js');
require('../../graphql.web.js');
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
require('../../console.js');
require('../views/query-error-view.js');
require('../../web.js');
require('../atom-environment.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../atom/octicon.js');
require('../../index2.js');
require('../models/build-status.js');
require('../views/github-dotcom-markdown.js');
require('../atom/commands.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('../package-config.js');
require('../views/issueish-link.js');
require('electron');
require('../items/issueish-detail-item.js');
require('../utils/timer.js');

const CHECK_RUNS_ACCUMULATOR_CHECK_SUITE = lib_graphql_index.graphql(`
    fragment checkRunsAccumulator_checkSuite on CheckSuite {
      id
      checkRuns(first: $checkRunCount, after: $checkRunCursor) {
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

            ...checkRunView_checkRun
          }
        }
      }
    }
  `, [lib_views_checkRunView.CHECK_RUN_VIEW_CHECK_RUN]);
const QUERY = lib_graphql_index.graphql(`
    query checkRunsAccumulatorQuery(
      $id: ID!
      $checkRunCount: Int!
      $checkRunCursor: String
    ) {
      node(id: $id) {
        ... on CheckSuite {
          ...checkRunsAccumulator_checkSuite
        }
      }
    }
  `, [CHECK_RUNS_ACCUMULATOR_CHECK_SUITE]);
// interface QueryParams {
//   id: string;
//   checkRunCount: number;
//   checkRunCursor?: string | null;
//   [key: string]: unknown;
// }
//
// interface QueryResult {
//   node: CheckSuite;
// }
function createCheckRunsInfiniteQuery(checkSuite) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const initialParams = () => ({
    id: checkSuite.id,
    checkRunCount: lib_helpers.PAGE_SIZE
  });
  return index.useInfiniteQuery(() => ({
    queryKey: lib_queries_keys.KEYS.checkRuns(checkSuite.id),
    async queryFn({
      pageParam
    }) {
      let result = await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, pageParam);
      return result;
    },
    initialPageParam: initialParams(),
    getNextPageParam(lastPage) {
      let {
        hasNextPage,
        endCursor
      } = lastPage.checkRuns?.pageInfo ?? {};
      if (!hasNextPage) {
        return undefined;
      }
      return {
        ...initialParams(),
        checkRunCursor: endCursor
      };
    }
  }));
}
function CheckRunsAccumulator(props) {
  const $query = createCheckRunsInfiniteQuery(props.checkSuite);
  // let flatRunsList = (): CheckRun[] => {
  //   let result: CheckRun[] = [];
  //   for (let page of $query.data?.pages ?? []) {
  //     let runs = (page.node.checkRuns?.nodes ?? []).filter((s) => s !== null);
  //     result.push(...runs);
  //   }
  //   return result;
  // };
  //
  // createEffect(() => {
  //   props.runsBySuite.set(props.checkSuite, flatRunsList());
  // });
  let locator = page => (page.checkRuns?.edges ?? []).map(edge => edge?.node).filter(node => !!node);
  return solid.createComponent(lib_accumulators_accumulator.default, {
    query: $query,
    locator: locator,
    get onDidRefetch() {
      return props.onDidRefetch;
    },
    waitTimeMs: lib_helpers.PAGINATION_WAIT_TIME_MS,
    children: (error, checkRuns, loading) => {
      return props.children({
        error,
        checkRuns,
        loading
      });
    }
  });
}

exports.CHECK_RUNS_ACCUMULATOR_CHECK_SUITE = CHECK_RUNS_ACCUMULATOR_CHECK_SUITE;
exports.CheckRunsAccumulator = CheckRunsAccumulator;
