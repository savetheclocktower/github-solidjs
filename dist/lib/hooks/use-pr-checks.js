'use strict';

var index = require('../../index3.js');
var solid = require('../../solid.js');
var lib_accumulators_accumulator = require('../accumulators/accumulator.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_views_checkRunView = require('../views/check-run-view.js');
var lib_views_checkSuiteView = require('../views/check-suite-view.js');
var lib_hooks_useGithubClient = require('./use-github-client.js');
require('../../web.js');
require('atom');
require('../../console.js');
require('../utils/timer.js');
require('../../graphql.web.js');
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
require('../package-config.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../models/build-status.js');
require('../views/github-dotcom-markdown.js');
require('../atom/commands.js');
require('../atom-environment.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('../views/issueish-link.js');
require('electron');
require('../items/issueish-detail-item.js');

// CHECK RUNS
// ==========
const CHECK_RUNS_ACCUMULATOR_CHECK_SUITE = lib_graphql_index.graphql(`
    fragment checkRunsAccumulator_checkSuite on CheckSuite {
      __typename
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
const RUNS_QUERY = lib_graphql_index.graphql(`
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
function runsOf(page) {
  const node = page.node;
  return node?.__typename === 'CheckSuite' ? node.checkRuns : null;
}
function useCheckRuns(suiteId) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const firstPage = () => ({
    id: suiteId(),
    checkRunCount: lib_helpers.PAGE_SIZE
  });
  const $query = index.useInfiniteQuery(() => ({
    queryKey: lib_queries_keys.KEYS.checkRuns(suiteId()),
    queryFn: ({
      pageParam
    }) => lib_hooks_useGithubClient.gqlQuery(client(), RUNS_QUERY, pageParam),
    initialPageParam: firstPage(),
    getNextPageParam(lastPage) {
      const {
        hasNextPage,
        endCursor
      } = runsOf(lastPage)?.pageInfo ?? {};
      return hasNextPage ? {
        ...firstPage(),
        checkRunCursor: endCursor
      } : undefined;
    }
  }));
  const runs = lib_accumulators_accumulator.useAccumulatedPages($query, page => (runsOf(page)?.edges ?? []).map(edge => edge?.node).filter(node => !!node).map(node => lib_graphql_index.readFragment(lib_views_checkRunView.CHECK_RUN_VIEW_CHECK_RUN, node)), lib_helpers.PAGINATION_WAIT_TIME_MS);
  return {
    runs,
    error: () => $query.error ?? null,
    loading: () => $query.isPending || $query.hasNextPage
  };
}
// CHECK SUITES
// ============
// Moved from `check-suites-accumulator.tsx`. Parent queries (PR detail, the PR
// list) spread this through `prStatusesView_pullRequest`, so they must declare
// its four variables.
const CHECK_SUITES_ACCUMULATOR_COMMIT = lib_graphql_index.graphql(`
    fragment checkSuitesAccumulator_commit on Commit {
      __typename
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
  `, [lib_views_checkSuiteView.CHECK_SUITE_VIEW_CHECK_SUITE, CHECK_RUNS_ACCUMULATOR_CHECK_SUITE]);
const SUITES_QUERY = lib_graphql_index.graphql(`
    query checkSuitesAccumulatorQuery(
      $id: ID!
      $checkSuiteCount: Int!
      $checkSuiteCursor: String
      $checkRunCount: Int!
      $checkRunCursor: String
    ) {
      node(id: $id) {
        ... on Commit {
          ...checkSuitesAccumulator_commit
        }
      }
    }
  `, [CHECK_SUITES_ACCUMULATOR_COMMIT]);
// `node(id:)` can return any kind of node; only a commit has check suites.
function suitesOf(page) {
  const node = page.node;
  return node?.__typename === 'Commit' ? node.checkSuites : null;
}
/** Every check suite on a commit, paged in until there are no more. */
function useCheckSuites(commitId) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const firstPage = () => ({
    id: commitId(),
    checkSuiteCount: lib_helpers.PAGE_SIZE,
    // The fragment also selects each suite's first page of runs. Those are
    // ignored here; `useCheckRuns` fetches and pages them itself.
    checkRunCount: lib_helpers.PAGE_SIZE
  });
  const $query = index.useInfiniteQuery(() => ({
    queryKey: lib_queries_keys.KEYS.checkSuitesAccumulator(commitId()),
    queryFn: ({
      pageParam
    }) => lib_hooks_useGithubClient.gqlQuery(client(), SUITES_QUERY, pageParam),
    initialPageParam: firstPage(),
    getNextPageParam(lastPage) {
      const {
        hasNextPage,
        endCursor
      } = suitesOf(lastPage)?.pageInfo ?? {};
      return hasNextPage ? {
        ...firstPage(),
        checkSuiteCursor: endCursor
      } : undefined;
    }
  }));
  const suites = lib_accumulators_accumulator.useAccumulatedPages($query, page => (suitesOf(page)?.edges ?? []).map(edge => edge?.node).filter(node => !!node), lib_helpers.PAGINATION_WAIT_TIME_MS);
  return {
    suites,
    error: () => $query.error ?? null,
    loading: () => $query.isPending || $query.hasNextPage
  };
}
/**
 * A commit's check suites, each with all of its check runs. Each suite gets
 * its own runs query, created and disposed as suites come and go.
 */
function useCheckSuitesWithRuns(commitId) {
  const queryClient = index.useQueryClient();
  const suites = useCheckSuites(commitId);
  const perSuite = solid.mapArray(suites.suites, suite => ({
    suite,
    ...useCheckRuns(() => suite.id)
  }));
  const runsBySuite = solid.createMemo(() => new Map(perSuite().map(entry => [entry.suite, entry.runs()])));
  const errors = solid.createMemo(() => [suites.error(), ...perSuite().map(entry => entry.error())].filter(error => error !== null));
  const loading = () => suites.loading() || perSuite().some(entry => entry.loading());
  /** Reload the suites and every suite's runs, all pages. */
  const refetch = () => {
    void queryClient.invalidateQueries({
      queryKey: lib_queries_keys.KEYS.checkSuitesAccumulator(commitId())
    });
    for (const suite of suites.suites()) {
      void queryClient.invalidateQueries({
        queryKey: lib_queries_keys.KEYS.checkRuns(suite.id)
      });
    }
  };
  return {
    suites: suites.suites,
    runsBySuite,
    errors,
    loading,
    refetch
  };
}

exports.CHECK_RUNS_ACCUMULATOR_CHECK_SUITE = CHECK_RUNS_ACCUMULATOR_CHECK_SUITE;
exports.CHECK_SUITES_ACCUMULATOR_COMMIT = CHECK_SUITES_ACCUMULATOR_COMMIT;
exports.useCheckRuns = useCheckRuns;
exports.useCheckSuites = useCheckSuites;
exports.useCheckSuitesWithRuns = useCheckSuitesWithRuns;
