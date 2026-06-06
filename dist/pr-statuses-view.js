'use strict';

var web = require('./web.js');
var index = require('./index9.js');
var index$1 = require('./index5.js');
var atom = require('atom');
var solid = require('./solid.js');
var lib_atom_octicon = require('./lib/atom/octicon.js');
var lib_models_buildStatus = require('./lib/models/build-status.js');
var lib_accumulators_checkSuitesAccumulator = require('./lib/accumulators/check-suites-accumulator.js');
var lib_gitPromptServer = require('./worker-manager.js');
var lib_hooks_useGithubClient = require('./lib/hooks/use-github-client.js');
var lib_queries_currentPullRequest = require('./lib/queries/current-pull-request.js');
var lib_queries_keys = require('./lib/queries/keys.js');
var lib_views_checkRunView = require('./lib/views/check-run-view.js');
var buildStatus = require('lib/models/build-status');
var lib_views_prStatusContextView = require('./lib/views/pr-status-context-view.js');
var lib_views_statusDonutChart = require('./lib/views/status-donut-chart.js');

const REFRESH_MAP_PER_UNIQUE_ID = new WeakMap();
class PeriodicRefresher {
  static getRefreshMap(uniqueId) {
    let refreshMap = REFRESH_MAP_PER_UNIQUE_ID.get(uniqueId);
    if (!refreshMap) {
      refreshMap = new Map();
      REFRESH_MAP_PER_UNIQUE_ID.set(uniqueId, refreshMap);
    }
    return refreshMap;
  }
  constructor(uniqueId, options) {
    lib_gitPromptServer.autobind(this, 'refreshNow');
    this.options = options;
    this._refreshesPerId = PeriodicRefresher.getRefreshMap(uniqueId);
  }
  start() {
    if (!this._timer) {
      this._scheduleNext();
    }
  }
  _clearTimer() {
    if (this._timer) {
      clearTimeout(this._timer);
      delete this._timer;
    }
  }
  _scheduleNext() {
    this._timer = setTimeout(this.refreshNow, this.options.interval());
  }
  refreshNow(force = false) {
    const currentId = this.options.getCurrentId();
    const lastRefreshForId = this._refreshesPerId.get(currentId) || 0;
    const delta = performance.now() - lastRefreshForId;
    if (force || delta > this.options.minimumIntervalPerId) {
      this._refreshesPerId.set(currentId, performance.now());
      this.options.refresh();
    }
    // Schedule another refresh if one is already scheduled
    if (this._timer) {
      this._clearTimer();
      this._scheduleNext();
    }
  }
  destroy() {
    this._clearTimer();
  }
}

var _tmpl$$1 = /*#__PURE__*/web.template(`<span class=github-PrStatuses-list-item-context><strong>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<li class=github-PrStatuses-list-item><span class=github-PrStatuses-list-item-icon>`);
// import BuildStatus from '../models/build-status';

// RELAY
// checkSuite: {
//   app?: {
//     name: string
//   },
//   status: 'QUEUED' | 'IN_PROGRESS' | 'COMPLETED' | 'REQUESTED'
//   conclusion: 'ACTION_REQUIRED' | 'TIMED_OUT' | 'CANCELLED' | 'FAILURE', 'SUCCESS' | 'NEUTRAL'
// },
// checkRuns: Array<{
//   id: string
// }>

// ACTIONS
// switchToIssueish: function

function BareCheckSuiteView(props) {
  const {
    icon,
    classSuffix
  } = buildStatus.buildStatusFromCheckResult(props.checkSuite);
  return (() => {
    var _el$ = _tmpl$2(),
      _el$2 = _el$.firstChild;
    web.insert(_el$2, solid.createComponent(lib_atom_octicon, {
      icon: icon,
      "class": `github-PrStatuses--${classSuffix}`
    }));
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return props.checkSuite.app;
      },
      get children() {
        var _el$3 = _tmpl$$1(),
          _el$4 = _el$3.firstChild;
        web.insert(_el$4, () => props.checkSuite.app.name);
        return _el$3;
      }
    }), null);
    web.insert(_el$, solid.createComponent(solid.For, {
      get each() {
        return props.checkRuns;
      },
      children: run => {
        return solid.createComponent(lib_views_checkRunView, {
          get key() {
            return run.id;
          },
          checkRun: run,
          get switchToIssueish() {
            return props.switchToIssueish;
          }
        });
      }
    }), null);
    return _el$;
  })();
}

// TODO: Wire it up to the graphql query below:

// graphql`
//     fragment checkSuiteView_checkSuite on CheckSuite {
//       app {
//         name
//       }
//       status
//       conclusion
//     }
//   `,

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-PrStatuses><div class=github-PrStatuses-header><div class=github-PrStatuses-donut-chart></div><div class=github-PrStatuses-summary></div></div><ul class=github-PrStatuses-list>`);
// const LAST_REFRESH_PER_PR = new Map<PullRequest, number>();
const COMPLETED_REFRESH_TIMEOUT = 3 * 60 * 1000;
const PENDING_REFRESH_TIMEOUT = 30 * 1000;
const MINIMUM_REFRESH_INTERVAL = 15 * 1000;
const PR_STATUSES_VIEW_PULL_REQUEST = index.gql`
  ${lib_views_prStatusContextView.PR_STATUS_CONTEXT_VIEW_CONTEXT}
  ${lib_queries_currentPullRequest.CHECK_SUITES_ACCUMULATOR_COMMIT}
  fragment prStatusesView_pullRequest on PullRequest {
    id
    recentCommits: commits(last: 1) {
      edges {
        node {
          commit {
            status {
              state
              contexts {
                id
                state
                ...prStatusContextView_context
              }
            }

            ...checkSuitesAccumulator_commit
          }
        }
      }
    }
  }
`;
const QUERY = index.gql`
  query prStatusesViewRefetchQuery(
    $id: ID!
    $checkSuiteCount: Int!
    $checkSuiteCursor: String
    $checkRunCount: Int!
    $checkRunCursor: String
  ) {
    node(id: $id) {
      ... on PullRequest {
        ...prStatusesView_pullRequest
      }
    }
  }
`;
function usePullRequestStatusesViewQuery(id) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const initialParams = () => ({
    id,
    checkSuiteCount: lib_gitPromptServer.PAGE_SIZE,
    checkRunCount: lib_gitPromptServer.PAGE_SIZE
  });
  // This view handles the initial request; the accumulators have the infinite
  // queries because they're responsible for loading more pages.
  return index$1.useQuery(() => {
    let params = initialParams();
    return {
      queryKey: lib_queries_keys.KEYS.pullRequestStatuses(id),
      async queryFn() {
        let result = client()(QUERY, params);
        // TODO: Store the first page of data for each of the accumulators?
        return result;
      }
    };
  });
}
function PullRequestStatusesView(rawProps) {
  const props = solid.mergeProps({
    displayType: 'full'
  }, rawProps);
  const $query = usePullRequestStatusesViewQuery(props.pullRequest.id);
  const emitter = new atom.Emitter();
  let refresher;
  const refresh = () => $query.refetch();
  const headCommit = () => {
    return props.pullRequest.recentCommits.edges[0].node.commit;
  };
  // TODO: Revisit after writing `CheckSuitesAccumulator`
  const createIntervalCallback = runs => {
    return () => {
      let statuses = [lib_models_buildStatus.buildStatusFromStatusContext(headCommit().status ?? {
        state: 'ERROR'
      }), ...runs.map(lib_models_buildStatus.buildStatusFromCheckResult)];
      if (statuses.some(status => status.classSuffix === 'pending')) {
        return PENDING_REFRESH_TIMEOUT;
      } else {
        return COMPLETED_REFRESH_TIMEOUT;
      }
    };
  };
  // const getSummaryBuildStatus = (runsBySuite) => {
  //   const contextStatus = buildStatusFromStatusContext()
  // }
  const allSucceededFromSummaryStatus = summaryStatus => summaryStatus.classSuffix === 'success';
  const allFailedFromDetailStatuses = detailStatuses => {
    return detailStatuses.every(s => s.classSuffix === 'failure');
  };
  const refresherOptions = {
    interval: createIntervalCallback([]),
    getCurrentId: () => props.pullRequest.id,
    refresh,
    minimumIntervalPerId: MINIMUM_REFRESH_INTERVAL
  };
  solid.onMount(() => {
    let data = $query.data?.node.recentCommits;
    let suites = data.edges?.[0]?.node?.commit.checkSuites?.nodes?.filter(s => !!s);
    refresherOptions.interval = createIntervalCallback(suites ?? []);
    refresher = new PeriodicRefresher('PullRequestStatusesView', refresherOptions);
  });
  solid.onCleanup(() => refresher?.destroy());
  const getSummaryBuildStatus = runsBySuite => {
    const contextStatus = lib_models_buildStatus.buildStatusFromStatusContext(headCommit().status || {});
    const checkRunStatuses = [];
    for (const [, runs] of runsBySuite) {
      for (const checkRun of runs) {
        checkRunStatuses.push(lib_models_buildStatus.buildStatusFromCheckResult(checkRun));
      }
    }
    return lib_models_buildStatus.combineBuildStatuses(contextStatus, ...checkRunStatuses);
  };
  const getDetailBuildStatuses = runsBySuite => {
    let hc = headCommit();
    let statuses = [];
    if (hc.status) {
      for (let context of hc.status.contexts) {
        statuses.push(lib_models_buildStatus.buildStatusFromStatusContext(context));
      }
    }
    for (let checkRuns of runsBySuite.values()) {
      for (let checkRun of checkRuns) {
        statuses.push(lib_models_buildStatus.buildStatusFromCheckResult(checkRun));
      }
    }
    return statuses;
  };
  const renderWithChecks = result => {
    for (const err of result.errors) {
      // eslint-disable-next-line no-console
      console.error(err);
    }
    if (!headCommit().status && result.suites.length === 0) {
      return null;
    }
    refresherOptions.interval = createIntervalCallback(result.suites);
    if (props.displayType === 'full') {
      return renderAsFull(result);
    } else {
      return renderAsCheck(result);
    }
  };
  const renderAsCheck = ({
    runsBySuite
  }) => {
    let summaryStatus = getSummaryBuildStatus(runsBySuite);
    return solid.createComponent(lib_atom_octicon, {
      get icon() {
        return summaryStatus.icon;
      },
      get ["class"]() {
        return `github-PrStatuses--${summaryStatus.classSuffix}`;
      }
    });
  };
  const renderAsFull = ({
    suites,
    runsBySuite
  }) => {
    const status = headCommit().status;
    const contexts = status ? status.contexts : [];
    const summaryStatus = getSummaryBuildStatus(runsBySuite);
    const detailStatuses = getDetailBuildStatuses(runsBySuite);
    return (() => {
      var _el$ = _tmpl$(),
        _el$2 = _el$.firstChild,
        _el$3 = _el$2.firstChild,
        _el$4 = _el$3.nextSibling,
        _el$5 = _el$2.nextSibling;
      web.insert(_el$3, () => renderDonutChart(detailStatuses));
      web.insert(_el$4, () => summarySentence(summaryStatus, detailStatuses));
      web.insert(_el$5, solid.createComponent(solid.For, {
        each: contexts,
        children: context => solid.createComponent(lib_views_prStatusContextView.PullRequestStatusContextView, {
          context: context
        })
      }), null);
      web.insert(_el$5, solid.createComponent(solid.For, {
        each: suites,
        children: suite => solid.createComponent(BareCheckSuiteView, {
          get key() {
            return suite.id;
          },
          checkSuite: suite,
          get checkRuns() {
            return runsBySuite.get(suite);
          },
          get switchToIssueish() {
            return props.switchToIssueish;
          }
        })
      }), null);
      return _el$;
    })();
  };
  const countsFromStatuses = statuses => {
    const counts = {
      pending: 0,
      failure: 0,
      success: 0,
      neutral: 0
    };
    for (const buildStatus of statuses) {
      const count = counts[buildStatus.classSuffix];
      if (count !== undefined) {
        counts[buildStatus.classSuffix] = count + 1;
      }
    }
    return counts;
  };
  const renderDonutChart = detailStatuses => {
    let counts = countsFromStatuses(detailStatuses);
    return solid.createComponent(lib_views_statusDonutChart, counts);
  };
  const summarySentence = (summaryStatus, detailStatuses) => {
    if (allSucceededFromSummaryStatus(summaryStatus)) {
      return 'All checks succeeded';
    } else if (allFailedFromDetailStatuses(detailStatuses)) {
      return 'All checks failed';
    } else {
      const noun = detailStatuses.length === 1 ? 'check' : 'checks';
      const parts = [];
      const {
        pending,
        failure,
        success
      } = countsFromStatuses(detailStatuses);
      if (pending > 0) {
        parts.push(`${pending} pending`);
      }
      if (failure > 0) {
        parts.push(`${failure} failing`);
      }
      if (success > 0) {
        parts.push(`${success} successful`);
      }
      return lib_gitPromptServer.toSentence(parts) + ` ${noun}`;
    }
  };
  const onDidRefetch = callback => {
    return emitter.on('did-refetch', callback);
  };
  return solid.createComponent(lib_accumulators_checkSuitesAccumulator.CheckSuitesAccumulator, {
    onDidRefetch: onDidRefetch,
    get commit() {
      return headCommit();
    },
    children: renderWithChecks
  });
}

exports.PR_STATUSES_VIEW_PULL_REQUEST = PR_STATUSES_VIEW_PULL_REQUEST;
exports.PeriodicRefresher = PeriodicRefresher;
exports.PullRequestStatusesView = PullRequestStatusesView;
