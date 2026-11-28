import { useQuery } from '@tanstack/solid-query';
import {
  Accessor,
  createEffect,
  createMemo,
  For,
  mergeProps,
  onCleanup,
  Show
} from 'solid-js';

import Octicon from '../atom/octicon';

import {
  BuildStatus,
  buildStatusFromCheckResult,
  buildStatusFromStatusContext,
  combineBuildStatuses
} from '../models/build-status';

import { FragmentOf, graphql, ResultOf, VariablesOf } from '../graphql/index';
import { PAGE_SIZE, toSentence } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import {
  CHECK_SUITES_ACCUMULATOR_COMMIT,
  useCheckSuitesWithRuns
} from '../hooks/use-pr-checks';
import PeriodicRefresher from '../periodic-refresher';
import { KEYS } from '../queries/keys';

import CheckSuiteView from './check-suite-view';
import {
  PR_STATUS_CONTEXT_VIEW_CONTEXT,
  PullRequestStatusContextView
} from './pr-status-context-view';
import StatusDonutChart from './status-donut-chart';

interface PullRequestStatusesViewProps {
  pullRequest: FragmentOf<typeof PR_STATUSES_VIEW_PULL_REQUEST>;

  // Control
  displayType?: 'check' | 'full';

  // Action
  switchToIssueish(owner: string, name: string, number: number): Promise<void>;
}

const COMPLETED_REFRESH_TIMEOUT = 3 * 60 * 1000;
const PENDING_REFRESH_TIMEOUT = 30 * 1000;
const MINIMUM_REFRESH_INTERVAL = 15 * 1000;

export const PR_STATUSES_VIEW_PULL_REQUEST = graphql(
  `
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
  `,
  [PR_STATUS_CONTEXT_VIEW_CONTEXT, CHECK_SUITES_ACCUMULATOR_COMMIT]
);

const QUERY = graphql(
  `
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
  `,
  [PR_STATUSES_VIEW_PULL_REQUEST]
);

type QueryParams = VariablesOf<typeof QUERY>;
type QueryResult = ResultOf<typeof QUERY>;

/** The pull request's most recent commit, or `null` if it has none. */
function headCommitOf(pr: ResultOf<typeof PR_STATUSES_VIEW_PULL_REQUEST>) {
  return pr.recentCommits?.edges?.[0]?.node?.commit ?? null;
}

type HeadCommit = NonNullable<ReturnType<typeof headCommitOf>>;

function usePullRequestStatusesViewQuery(id: Accessor<string>) {
  const client = useGithubClient();

  const initialParams = (): QueryParams => ({
    id: id(),
    checkSuiteCount: PAGE_SIZE,
    checkRunCount: PAGE_SIZE
  });

  // This view handles the initial request; the accumulators have the infinite
  // queries because they're responsible for loading more pages.
  return useQuery(() => {
    let params = initialParams();
    return {
      queryKey: KEYS.pullRequestStatuses(id()),
      async queryFn() {
        return await gqlQuery<QueryResult, QueryParams>(
          client(),
          QUERY,
          params
        );
        // TODO: Store the first page of data for each of the accumulators?
        // return result;
      }
    };
  });
}

export default function PullRequestStatusesView(
  rawProps: PullRequestStatusesViewProps
) {
  const props = mergeProps({ displayType: 'full' as const }, rawProps);
  const $query = usePullRequestStatusesViewQuery(() => props.pullRequest.id);

  // Prefer refetched data once there is some; until then, prefer what the
  // parent passed in.
  const current = () => {
    const node = $query.data?.node;
    return node?.__typename === 'PullRequest' ? node : props.pullRequest;
  };

  const headCommit = () => headCommitOf(current());

  return (
    <Show when={headCommit()}>
      {(commit) => (
        <StatusesForCommit
          commit={commit()}
          prId={props.pullRequest.id}
          displayType={props.displayType}
          refetchStatuses={() => void $query.refetch()}
          switchToIssueish={props.switchToIssueish}
        />
      )}
    </Show>
  );
}

interface StatusesForCommitProps {
  commit: HeadCommit;
  prId: string;
  displayType: 'check' | 'full';
  refetchStatuses(): void;
  switchToIssueish: PullRequestStatusesViewProps['switchToIssueish'];
}

function StatusesForCommit(props: StatusesForCommitProps) {
  const checks = useCheckSuitesWithRuns(() => props.commit.id);
  createEffect(() => {
    for (const error of checks.errors()) console.error(error);
  });

  const contexts = () => props.commit.status?.contexts ?? [];
  const summaryStatus = createMemo(() =>
    combineBuildStatuses(
      buildStatusFromStatusContext(props.commit.status ?? {}),
      ...[...checks.runsBySuite().values()]
        .flat()
        .map(buildStatusFromCheckResult)
    )
  );
  const detailStatuses = createMemo(() => [
    ...contexts().map(buildStatusFromStatusContext),
    ...[...checks.runsBySuite().values()].flat().map(buildStatusFromCheckResult)
  ]);

  // Poll faster while the commit's rollup status or any suite is pending, as
  // the original did.
  const refresher = new PeriodicRefresher(PullRequestStatusesView, {
    interval: () =>
      [
        buildStatusFromStatusContext(props.commit.status ?? {}),
        ...checks.suites().map(buildStatusFromCheckResult)
      ].some((status) => status.classSuffix === 'pending')
        ? PENDING_REFRESH_TIMEOUT
        : COMPLETED_REFRESH_TIMEOUT,
    getCurrentId: () => props.prId,
    refresh: () => {
      props.refetchStatuses();
      checks.refetch();
    },
    minimumIntervalPerId: MINIMUM_REFRESH_INTERVAL
  });
  refresher.start();
  onCleanup(() => refresher.destroy());

  const hasAnything = () => !!props.commit.status || checks.suites().length > 0;

  const countsFromStatuses = (statuses: BuildStatus[]) => {
    const counts: Record<BuildStatus['classSuffix'], number> = {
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

  const allSucceededFromSummaryStatus = (summaryStatus: BuildStatus) =>
    summaryStatus.classSuffix === 'success';

  const allFailedFromDetailStatuses = (detailStatuses: BuildStatus[]) => {
    return detailStatuses.every((s) => s.classSuffix === 'failure');
  };

  const summarySentence = (
    summaryStatus: BuildStatus,
    detailStatuses: BuildStatus[]
  ) => {
    if (allSucceededFromSummaryStatus(summaryStatus)) {
      return 'All checks succeeded';
    } else if (allFailedFromDetailStatuses(detailStatuses)) {
      return 'All checks failed';
    } else {
      const noun = detailStatuses.length === 1 ? 'check' : 'checks';
      const parts = [];
      const { pending, failure, success } = countsFromStatuses(detailStatuses);

      if (pending > 0) {
        parts.push(`${pending} pending`);
      }
      if (failure > 0) {
        parts.push(`${failure} failing`);
      }
      if (success > 0) {
        parts.push(`${success} successful`);
      }
      return toSentence(parts) + ` ${noun}`;
    }
  };

  return (
    <Show when={hasAnything()}>
      <Show
        when={props.displayType === 'full'}
        fallback={
          <Octicon
            icon={summaryStatus().icon}
            class={`github-PrStatuses--${summaryStatus().classSuffix}`}
          />
        }
      >
        <div class="github-PrStatuses">
          <div class="github-PrStatuses-header">
            <div class="github-PrStatuses-donut-chart">
              <StatusDonutChart {...countsFromStatuses(detailStatuses())} />
            </div>
            <div class="github-PrStatuses-summary">
              {summarySentence(summaryStatus(), detailStatuses())}
            </div>
          </div>
          <ul class="github-PrStatuses-list">
            <For each={contexts()}>
              {(context) => <PullRequestStatusContextView context={context} />}
            </For>
            <For each={checks.suites()}>
              {(suite) => (
                <CheckSuiteView
                  checkSuite={suite}
                  checkRuns={checks.runsBySuite().get(suite) ?? []}
                  switchToIssueish={props.switchToIssueish}
                />
              )}
            </For>
          </ul>
        </div>
      </Show>
    </Show>
  );
}
