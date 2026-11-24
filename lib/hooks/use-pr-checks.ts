import { useInfiniteQuery, useQueryClient } from '@tanstack/solid-query';
import { createMemo, mapArray } from 'solid-js';

import { useAccumulatedPages } from '../accumulators/accumulator';
import { graphql, readFragment, ResultOf, VariablesOf } from '../graphql/index';
import { PAGE_SIZE, PAGINATION_WAIT_TIME_MS } from '../helpers';
import { KEYS } from '../queries/keys';
import { CHECK_RUN_VIEW_CHECK_RUN } from '../views/check-run-view';
import { CHECK_SUITE_VIEW_CHECK_SUITE } from '../views/check-suite-view';

import { gqlQuery, useGithubClient } from './use-github-client';

// CHECK RUNS
// ==========

export const CHECK_RUNS_ACCUMULATOR_CHECK_SUITE = graphql(
  `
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
  `,
  [CHECK_RUN_VIEW_CHECK_RUN]
);

const RUNS_QUERY = graphql(
  `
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
  `,
  [CHECK_RUNS_ACCUMULATOR_CHECK_SUITE]
);

type RunsQueryParams = VariablesOf<typeof RUNS_QUERY>;
type RunsQueryResult = ResultOf<typeof RUNS_QUERY>;

/** A check run, as `CheckRunView` renders it. */
export type CheckRun = ResultOf<typeof CHECK_RUN_VIEW_CHECK_RUN>;

function runsOf(page: RunsQueryResult) {
  const node = page.node;
  return node?.__typename === 'CheckSuite' ? node.checkRuns : null;
}

export function useCheckRuns(suiteId: () => string) {
  const client = useGithubClient();
  const firstPage = (): RunsQueryParams => ({
    id: suiteId(),
    checkRunCount: PAGE_SIZE
  });
  const $query = useInfiniteQuery(() => ({
    queryKey: KEYS.checkRuns(suiteId()),
    queryFn: ({ pageParam }) => gqlQuery(client(), RUNS_QUERY, pageParam),
    initialPageParam: firstPage(),
    getNextPageParam(lastPage) {
      const { hasNextPage, endCursor } = runsOf(lastPage)?.pageInfo ?? {};
      return hasNextPage
        ? { ...firstPage(), checkRunCursor: endCursor }
        : undefined;
    }
  }));
  const runs = useAccumulatedPages(
    $query,
    (page) =>
      (runsOf(page)?.edges ?? [])
        .map((edge) => edge?.node)
        .filter((node) => !!node)
        .map((node) => readFragment(CHECK_RUN_VIEW_CHECK_RUN, node)),
    PAGINATION_WAIT_TIME_MS
  );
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
export const CHECK_SUITES_ACCUMULATOR_COMMIT = graphql(
  `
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
  `,
  [CHECK_SUITE_VIEW_CHECK_SUITE, CHECK_RUNS_ACCUMULATOR_CHECK_SUITE]
);

const SUITES_QUERY = graphql(
  `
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
  `,
  [CHECK_SUITES_ACCUMULATOR_COMMIT]
);

type SuitesQueryParams = VariablesOf<typeof SUITES_QUERY>;
type SuitesQueryResult = ResultOf<typeof SUITES_QUERY>;

/** A check suite, as this hook fetches it. */
export type CheckSuite = NonNullable<
  NonNullable<NonNullable<ReturnType<typeof suitesOf>>['edges']>[number]
>['node'] & {};

// `node(id:)` can return any kind of node; only a commit has check suites.
function suitesOf(page: SuitesQueryResult) {
  const node = page.node;
  return node?.__typename === 'Commit' ? node.checkSuites : null;
}

/** Every check suite on a commit, paged in until there are no more. */
export function useCheckSuites(commitId: () => string) {
  const client = useGithubClient();
  const firstPage = (): SuitesQueryParams => ({
    id: commitId(),
    checkSuiteCount: PAGE_SIZE,
    // The fragment also selects each suite's first page of runs. Those are
    // ignored here; `useCheckRuns` fetches and pages them itself.
    checkRunCount: PAGE_SIZE
  });
  const $query = useInfiniteQuery(() => ({
    queryKey: KEYS.checkSuitesAccumulator(commitId()),
    queryFn: ({ pageParam }) => gqlQuery(client(), SUITES_QUERY, pageParam),
    initialPageParam: firstPage(),
    getNextPageParam(lastPage) {
      const { hasNextPage, endCursor } = suitesOf(lastPage)?.pageInfo ?? {};
      return hasNextPage
        ? { ...firstPage(), checkSuiteCursor: endCursor }
        : undefined;
    }
  }));
  const suites = useAccumulatedPages(
    $query,
    (page): CheckSuite[] =>
      (suitesOf(page)?.edges ?? [])
        .map((edge) => edge?.node)
        .filter((node) => !!node),
    PAGINATION_WAIT_TIME_MS
  );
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
export function useCheckSuitesWithRuns(commitId: () => string) {
  const queryClient = useQueryClient();
  const suites = useCheckSuites(commitId);

  const perSuite = mapArray(suites.suites, (suite) => ({
    suite,
    ...useCheckRuns(() => suite.id)
  }));

  const runsBySuite = createMemo(
    () =>
      new Map<CheckSuite, CheckRun[]>(
        perSuite().map((entry) => [entry.suite, entry.runs()])
      )
  );

  const errors = createMemo(() =>
    [suites.error(), ...perSuite().map((entry) => entry.error())].filter(
      (error) => error !== null
    )
  );

  const loading = () =>
    suites.loading() || perSuite().some((entry) => entry.loading());

  /** Reload the suites and every suite's runs, all pages. */
  const refetch = () => {
    void queryClient.invalidateQueries({
      queryKey: KEYS.checkSuitesAccumulator(commitId())
    });
    for (const suite of suites.suites()) {
      void queryClient.invalidateQueries({
        queryKey: KEYS.checkRuns(suite.id)
      });
    }
  };

  return { suites: suites.suites, runsBySuite, errors, loading, refetch };
}
