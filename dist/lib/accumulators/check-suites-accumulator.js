'use strict';

var web = require('../../web.js');
var index = require('../../index3.js');
var atom = require('atom');
var solid = require('../../solid.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_views_checkRunView = require('../views/check-run-view.js');
var lib_views_checkSuiteView = require('../views/check-suite-view.js');
var lib_accumulators_accumulator = require('./accumulator.js');
var lib_accumulators_checkRunsAccumulator = require('./check-runs-accumulator.js');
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
require('../../console.js');
require('../views/query-error-view.js');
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
require('../views/issueish-link.js');
require('electron');
require('../items/issueish-detail-item.js');
require('../utils/timer.js');

var _tmpl$ = /*#__PURE__*/web.template(`<p>Error! (TODO)`),
  _tmpl$2 = /*#__PURE__*/web.template(`<p>Loading… (TODO)`);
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
const QUERY = lib_graphql_index.graphql(`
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
// interface QueryResult {
//   node: Commit;
// }
function useCheckSuitesAccumulatorInfiniteQuery(_commit) {
  const commit = lib_graphql_index.readFragment(CHECK_SUITES_ACCUMULATOR_COMMIT, _commit);
  const client = lib_hooks_useGithubClient.useGithubClient();
  const initialParams = () => ({
    id: commit.id,
    checkSuiteCount: lib_helpers.PAGE_SIZE,
    checkRunCount: lib_helpers.PAGE_SIZE
  });
  return index.useInfiniteQuery(() => {
    return {
      queryKey: lib_queries_keys.KEYS.checkSuitesAccumulator(commit.id),
      async queryFn() {
        return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY);
      },
      initialPageParam: initialParams(),
      getNextPageParam(lastPage) {
        let {
          hasNextPage,
          endCursor
        } = lastPage.checkSuites?.pageInfo ?? {};
        if (!hasNextPage) return undefined;
        return {
          ...initialParams(),
          checkSuiteCursor: endCursor
        };
      }
    };
  });
}
function CheckSuitesAccumulator(rawProps) {
  const props = solid.mergeProps({
    onDidRefetch: () => new atom.Disposable()
  }, rawProps);
  const $query = useCheckSuitesAccumulatorInfiniteQuery(props.commit);
  const locator = page => {
    let nodes = (page.checkSuites?.edges ?? []).map(e => e?.node).filter(n => !!n);
    if (!nodes) return [];
    return nodes.filter(n => n !== null);
  };
  const renderCheckSuite = (payload, suites) => {
    if (suites.length === 0) {
      // No more suites to render! We've visited each suite with the crucial
      // `Map` payload and can now return that association to the user.
      return props.children(payload);
    }
    let [suite] = suites;
    return solid.createComponent(lib_accumulators_checkRunsAccumulator.CheckRunsAccumulator, {
      get onDidRefetch() {
        return props.onDidRefetch;
      },
      checkSuite: suite,
      children: ({
        error,
        checkRuns,
        loading: runsLoading
      }) => {
        if (error) {
          payload.errors.push(error);
        }
        let maskedCheckRuns = checkRuns.map(cr => lib_graphql_index.readFragment(lib_views_checkRunView.CHECK_RUN_VIEW_CHECK_RUN, cr)).filter(cr => !!cr);
        payload.runsBySuite.set(suite, maskedCheckRuns);
        payload.loading || (payload.loading = runsLoading);
        return renderCheckSuite(payload, suites.slice(1));
      }
    });
  };
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return $query.isError;
        },
        get children() {
          return _tmpl$();
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $query.isLoading;
        },
        get children() {
          return _tmpl$2();
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return !!$query.data;
        },
        get children() {
          return solid.createComponent(lib_accumulators_accumulator.default, {
            query: $query,
            locator: locator,
            waitTimeMs: lib_helpers.PAGINATION_WAIT_TIME_MS,
            get onDidRefetch() {
              return props.onDidRefetch;
            },
            children: (error, suites, loading) => {
              if (error) {
                return props.children({
                  errors: [error],
                  suites,
                  runsBySuite: new Map(),
                  loading
                });
              }
              let payload = {
                errors: [],
                suites,
                runsBySuite: new Map(),
                loading
              };
              return renderCheckSuite(payload, suites);
            }
          });
        }
      })];
    }
  });
}

exports.CHECK_SUITES_ACCUMULATOR_COMMIT = CHECK_SUITES_ACCUMULATOR_COMMIT;
exports.CheckSuitesAccumulator = CheckSuitesAccumulator;
