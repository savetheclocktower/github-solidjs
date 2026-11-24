'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index3.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_models_buildStatus = require('../models/build-status.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_hooks_usePrChecks = require('../hooks/use-pr-checks.js');
var lib_periodicRefresher = require('../periodic-refresher.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_views_checkSuiteView = require('./check-suite-view.js');
var lib_views_prStatusContextView = require('./pr-status-context-view.js');
var lib_views_statusDonutChart = require('./status-donut-chart.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../graphql.web.js');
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
require('url');
require('../package-config.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../../console.js');
require('./query-error-view.js');
require('../atom-environment.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('./check-run-view.js');
require('./github-dotcom-markdown.js');
require('../atom/commands.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('./issueish-link.js');
require('electron');
require('../items/issueish-detail-item.js');
require('./donut-chart.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-PrStatuses><div class=github-PrStatuses-header><div class=github-PrStatuses-donut-chart></div><div class=github-PrStatuses-summary></div></div><ul class=github-PrStatuses-list>`);
// const LAST_REFRESH_PER_PR = new Map<PullRequest, number>();
const COMPLETED_REFRESH_TIMEOUT = 3 * 60 * 1000;
const PENDING_REFRESH_TIMEOUT = 30 * 1000;
const MINIMUM_REFRESH_INTERVAL = 15 * 1000;
const PR_STATUSES_VIEW_PULL_REQUEST = lib_graphql_index.graphql(`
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
  `, [lib_views_prStatusContextView.PR_STATUS_CONTEXT_VIEW_CONTEXT, lib_hooks_usePrChecks.CHECK_SUITES_ACCUMULATOR_COMMIT]);
const QUERY = lib_graphql_index.graphql(`
    query prStatusesViewRefetchQuery(
      $id: ID!
      $checkSuiteCount: Int!
      $checkSuiteCursor: String
      $checkRunCount: Int!
      $checkRunCursor: String
    ) {
      node(id: $id) {
        __typename
        ... on PullRequest {
          ...prStatusesView_pullRequest
        }
      }
    }
  `, [PR_STATUSES_VIEW_PULL_REQUEST]);
// interface QueryParams {
//   id: string;
//   checkSuiteCount: number;
//   checkSuiteCursor?: string;
//   checkRunCount: number;
//   checkRunCursor?: string;
//   [key: string]: unknown;
// }
//
// interface QueryResult {
//   node: PullRequest & {
//     recentCommits: PullRequest['commits'];
//   };
// }
/** The pull request's most recent commit, or `null` if it has none. */
function headCommitOf(pr) {
  return pr.recentCommits?.edges?.[0]?.node?.commit ?? null;
}
function usePullRequestStatusesViewQuery(id) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const initialParams = () => ({
    id: id(),
    checkSuiteCount: lib_helpers.PAGE_SIZE,
    checkRunCount: lib_helpers.PAGE_SIZE
  });
  // This view handles the initial request; the accumulators have the infinite
  // queries because they're responsible for loading more pages.
  return index.useQuery(() => {
    let params = initialParams();
    return {
      queryKey: lib_queries_keys.KEYS.pullRequestStatuses(id()),
      async queryFn() {
        return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, params);
        // TODO: Store the first page of data for each of the accumulators?
        // return result;
      }
    };
  });
}
function PullRequestStatusesView(rawProps) {
  const props = solid.mergeProps({
    displayType: 'full'
  }, rawProps);
  const $query = usePullRequestStatusesViewQuery(() => props.pullRequest.id);
  // Prefer refetched data once there is some; until then, prefer what the
  // parent passed in.
  const current = () => {
    const node = $query.data?.node;
    return node?.__typename === 'PullRequest' ? node : props.pullRequest;
  };
  const headCommit = () => headCommitOf(current());
  return solid.createComponent(solid.Show, {
    get when() {
      return headCommit();
    },
    children: commit => solid.createComponent(StatusesForCommit, {
      get commit() {
        return commit();
      },
      get prId() {
        return props.pullRequest.id;
      },
      get displayType() {
        return props.displayType;
      },
      refetchStatuses: () => void $query.refetch(),
      get switchToIssueish() {
        return props.switchToIssueish;
      }
    })
  });
}
function StatusesForCommit(props) {
  const checks = lib_hooks_usePrChecks.useCheckSuitesWithRuns(() => props.commit.id);
  solid.createEffect(() => {
    for (const error of checks.errors()) console.error(error);
  });
  const contexts = () => props.commit.status?.contexts ?? [];
  const summaryStatus = solid.createMemo(() => lib_models_buildStatus.combineBuildStatuses(lib_models_buildStatus.buildStatusFromStatusContext(props.commit.status ?? {}), ...[...checks.runsBySuite().values()].flat().map(lib_models_buildStatus.buildStatusFromCheckResult)));
  const detailStatuses = solid.createMemo(() => [...contexts().map(lib_models_buildStatus.buildStatusFromStatusContext), ...[...checks.runsBySuite().values()].flat().map(lib_models_buildStatus.buildStatusFromCheckResult)]);
  // Poll faster while anything is pending, as the original did.
  const refresher = new lib_periodicRefresher(PullRequestStatusesView, {
    interval: () => detailStatuses().some(status => status.classSuffix === 'pending') ? PENDING_REFRESH_TIMEOUT : COMPLETED_REFRESH_TIMEOUT,
    getCurrentId: () => props.prId,
    refresh: () => {
      props.refetchStatuses();
      checks.refetch();
    },
    minimumIntervalPerId: MINIMUM_REFRESH_INTERVAL
  });
  refresher.start();
  solid.onCleanup(() => refresher.destroy());
  const hasAnything = () => !!props.commit.status || checks.suites().length > 0;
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
  const allSucceededFromSummaryStatus = summaryStatus => summaryStatus.classSuffix === 'success';
  const allFailedFromDetailStatuses = detailStatuses => {
    return detailStatuses.every(s => s.classSuffix === 'failure');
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
      return lib_helpers.toSentence(parts) + ` ${noun}`;
    }
  };
  return solid.createComponent(solid.Show, {
    get when() {
      return hasAnything();
    },
    get children() {
      return solid.createComponent(solid.Show, {
        get when() {
          return props.displayType === 'full';
        },
        get fallback() {
          return solid.createComponent(lib_atom_octicon, {
            get icon() {
              return summaryStatus().icon;
            },
            get ["class"]() {
              return `github-PrStatuses--${summaryStatus().classSuffix}`;
            }
          });
        },
        get children() {
          var _el$ = _tmpl$(),
            _el$2 = _el$.firstChild,
            _el$3 = _el$2.firstChild,
            _el$4 = _el$3.nextSibling,
            _el$5 = _el$2.nextSibling;
          web.insert(_el$3, solid.createComponent(lib_views_statusDonutChart, solid.mergeProps(() => countsFromStatuses(detailStatuses()))));
          web.insert(_el$4, () => summarySentence(summaryStatus(), detailStatuses()));
          web.insert(_el$5, solid.createComponent(solid.For, {
            get each() {
              return contexts();
            },
            children: context => solid.createComponent(lib_views_prStatusContextView.PullRequestStatusContextView, {
              context: context
            })
          }), null);
          web.insert(_el$5, solid.createComponent(solid.For, {
            get each() {
              return checks.suites();
            },
            children: suite => solid.createComponent(lib_views_checkSuiteView.default, {
              checkSuite: suite,
              get checkRuns() {
                return checks.runsBySuite().get(suite) ?? [];
              },
              get switchToIssueish() {
                return props.switchToIssueish;
              }
            })
          }), null);
          return _el$;
        }
      });
    }
  });
}
// export function _PullRequestStatusesView(
//   rawProps: PullRequestStatusesViewProps
// ) {
//   const props = mergeProps(
//     {
//       displayType: 'full'
//     },
//     rawProps
//   );
//
//   const pr = () =>
//     readFragment(PR_STATUSES_VIEW_PULL_REQUEST, props.pullRequest);
//   const $query = usePullRequestStatusesViewQuery(pr().id);
//
//   const emitter = new Emitter();
//   let refresher: PeriodicRefresher | undefined;
//   const refresh = () => $query.refetch();
//
//   const headCommit = () => {
//     return pr().recentCommits!.edges![0]!.node!.commit!;
//   };
//
//   // TODO: Revisit after writing `CheckSuitesAccumulator`.
//   const createIntervalCallback = (runs: CheckSuite[]) => {
//     return () => {
//       let statuses = [
//         buildStatusFromStatusContext(headCommit().status ?? { state: 'ERROR' }),
//         ...runs.map(buildStatusFromCheckResult)
//       ];
//
//       if (statuses.some((status) => status.classSuffix === 'pending')) {
//         return PENDING_REFRESH_TIMEOUT;
//       } else {
//         return COMPLETED_REFRESH_TIMEOUT;
//       }
//     };
//   };
//
//   // const getSummaryBuildStatus = (runsBySuite) => {
//   //   const contextStatus = buildStatusFromStatusContext()
//   // }
//
//   const allSucceededFromSummaryStatus = (summaryStatus: BuildStatus) =>
//     summaryStatus.classSuffix === 'success';
//
//   const allFailedFromDetailStatuses = (detailStatuses: BuildStatus[]) => {
//     return detailStatuses.every((s) => s.classSuffix === 'failure');
//   };
//
//   const refresherOptions = {
//     interval: createIntervalCallback([]),
//     getCurrentId: () => pr().id,
//     refresh,
//     minimumIntervalPerId: MINIMUM_REFRESH_INTERVAL
//   };
//
//   onMount(() => {
//     // Until the refetch query has data, use the check suites that arrived
//     // with the pull request.
//     let node = $query.data?.node;
//     let source = node && 'recentCommits' in node ? node : pr();
//     let suites = (
//       source.recentCommits?.edges?.[0]?.node?.commit.checkSuites?.edges ?? []
//     )
//       .map((edge) => edge?.node)
//       .filter((suite) => !!suite);
//     refresherOptions.interval = createIntervalCallback(suites);
//     refresher = new PeriodicRefresher(
//       PullRequestStatusesView,
//       refresherOptions
//     );
//   });
//
//   onCleanup(() => refresher?.destroy());
//
//   const getSummaryBuildStatus = (
//     runsBySuite: CheckSuitesAccumulatorBundle['runsBySuite']
//   ) => {
//     const contextStatus = buildStatusFromStatusContext(
//       headCommit().status || {}
//     );
//     const checkRunStatuses = [];
//     for (const [, runs] of runsBySuite) {
//       for (const checkRun of runs) {
//         checkRunStatuses.push(buildStatusFromCheckResult(checkRun));
//       }
//     }
//
//     return combineBuildStatuses(contextStatus, ...checkRunStatuses);
//   };
//
//   const getDetailBuildStatuses = (
//     runsBySuite: CheckSuitesAccumulatorBundle['runsBySuite']
//   ) => {
//     let hc = headCommit();
//     let statuses: BuildStatus[] = [];
//
//     if (hc.status) {
//       for (let context of hc.status.contexts) {
//         statuses.push(buildStatusFromStatusContext(context));
//       }
//     }
//
//     for (let checkRuns of runsBySuite.values()) {
//       for (let checkRun of checkRuns) {
//         statuses.push(buildStatusFromCheckResult(checkRun));
//       }
//     }
//
//     return statuses;
//   };
//
//   const renderWithChecks = (result: CheckSuitesAccumulatorBundle) => {
//     for (const err of result.errors) {
//       console.error(err);
//     }
//
//     if (!headCommit().status && result.suites.length === 0) {
//       return null;
//     }
//
//     refresherOptions.interval = createIntervalCallback(result.suites);
//
//     if (props.displayType === 'full') {
//       return renderAsFull(result);
//     } else {
//       return renderAsCheck(result);
//     }
//   };
//
//   const renderAsCheck = ({ runsBySuite }: CheckSuitesAccumulatorBundle) => {
//     let summaryStatus = getSummaryBuildStatus(runsBySuite);
//     return (
//       <Octicon
//         icon={summaryStatus.icon}
//         class={`github-PrStatuses--${summaryStatus.classSuffix}`}
//       />
//     );
//   };
//
//   const renderAsFull = ({
//     suites,
//     runsBySuite
//   }: CheckSuitesAccumulatorBundle) => {
//     const status = headCommit().status;
//     const contexts = status ? status.contexts : [];
//
//     const summaryStatus = getSummaryBuildStatus(runsBySuite);
//     const detailStatuses = getDetailBuildStatuses(runsBySuite);
//
//     return (
//       <div class="github-PrStatuses">
//         <div class="github-PrStatuses-header">
//           <div class="github-PrStatuses-donut-chart">
//             {renderDonutChart(detailStatuses)}
//           </div>
//           <div class="github-PrStatuses-summary">
//             {summarySentence(summaryStatus, detailStatuses)}
//           </div>
//         </div>
//         <ul class="github-PrStatuses-list">
//           <For each={contexts}>
//             {(context) => <PullRequestStatusContextView context={context} />}
//           </For>
//           <For each={suites}>
//             {(suite) => (
//               <CheckSuiteView
//                 checkSuite={suite}
//                 checkRuns={runsBySuite.get(suite) ?? []}
//                 switchToIssueish={props.switchToIssueish}
//               />
//             )}
//           </For>
//         </ul>
//       </div>
//     );
//   };
//
//   const countsFromStatuses = (statuses: BuildStatus[]) => {
//     const counts: Record<BuildStatus['classSuffix'], number> = {
//       pending: 0,
//       failure: 0,
//       success: 0,
//       neutral: 0
//     };
//
//     for (const buildStatus of statuses) {
//       const count = counts[buildStatus.classSuffix];
//       if (count !== undefined) {
//         counts[buildStatus.classSuffix] = count + 1;
//       }
//     }
//     return counts;
//   };
//
//   const renderDonutChart = (detailStatuses: BuildStatus[]) => {
//     let counts = countsFromStatuses(detailStatuses);
//     return <StatusDonutChart {...counts} />;
//   };
//
//   const summarySentence = (
//     summaryStatus: BuildStatus,
//     detailStatuses: BuildStatus[]
//   ) => {
//     if (allSucceededFromSummaryStatus(summaryStatus)) {
//       return 'All checks succeeded';
//     } else if (allFailedFromDetailStatuses(detailStatuses)) {
//       return 'All checks failed';
//     } else {
//       const noun = detailStatuses.length === 1 ? 'check' : 'checks';
//       const parts = [];
//       const { pending, failure, success } = countsFromStatuses(detailStatuses);
//
//       if (pending > 0) {
//         parts.push(`${pending} pending`);
//       }
//       if (failure > 0) {
//         parts.push(`${failure} failing`);
//       }
//       if (success > 0) {
//         parts.push(`${success} successful`);
//       }
//       return toSentence(parts) + ` ${noun}`;
//     }
//   };
//
//   const onDidRefetch = (callback: () => unknown) => {
//     return emitter.on('did-refetch', callback);
//   };
//
//   return (
//     <CheckSuitesAccumulator onDidRefetch={onDidRefetch} commit={headCommit()}>
//       {renderWithChecks}
//     </CheckSuitesAccumulator>
//   );
// }

exports.PR_STATUSES_VIEW_PULL_REQUEST = PR_STATUSES_VIEW_PULL_REQUEST;
exports.default = PullRequestStatusesView;
