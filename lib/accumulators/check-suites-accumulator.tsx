import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery
} from '@tanstack/solid-query';
import { Disposable } from 'atom';
import { For, JSX, Match, Switch, mergeProps } from 'solid-js';

import {
  FragmentOf,
  ResultOf,
  VariablesOf,
  graphql,
  readFragment
} from '../graphql/index';
import { PAGE_SIZE, PAGINATION_WAIT_TIME_MS } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
import { CHECK_RUN_VIEW_CHECK_RUN } from '../views/check-run-view';
import { CHECK_SUITE_VIEW_CHECK_SUITE } from '../views/check-suite-view';
import { NonNullableList } from '../types/util';
import { QueryError } from '../views/query-error-view';

import Accumulator from './accumulator';
import {
  CHECK_RUNS_ACCUMULATOR_CHECK_SUITE,
  CheckRunsAccumulator
} from './check-runs-accumulator';

export const CHECK_SUITES_ACCUMULATOR_COMMIT = graphql(
  `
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
  `,
  [CHECK_SUITE_VIEW_CHECK_SUITE, CHECK_RUNS_ACCUMULATOR_CHECK_SUITE]
);

type CheckRun = ResultOf<typeof CHECK_RUN_VIEW_CHECK_RUN>;

/** A check suite as this accumulator fetches it. */
export type CheckSuite = NonNullable<
  NonNullableList<
    NonNullable<
      ResultOf<typeof CHECK_SUITES_ACCUMULATOR_COMMIT>['checkSuites']
    >['edges']
  >[number]['node']
>;

export type CheckSuitesAccumulatorBundle = {
  errors: Error[];
  suites: CheckSuite[];
  runsBySuite: Map<CheckSuite, CheckRun[]>;
  loading: boolean;
};

interface CheckSuitesAccumulatorProps {
  commit: FragmentOf<typeof CHECK_SUITES_ACCUMULATOR_COMMIT>;

  children(bundle: CheckSuitesAccumulatorBundle): JSX.Element;

  onDidRefetch(callback: () => unknown): Disposable;
}

const QUERY = graphql(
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

// interface QueryParams {
//   id: string;
//   checkSuiteCount: number;
//   checkSuiteCursor?: string | null;
//   checkRunCount: number;
// }

type QueryParams = VariablesOf<typeof CHECK_SUITES_ACCUMULATOR_COMMIT>;
type QueryResult = ResultOf<typeof CHECK_SUITES_ACCUMULATOR_COMMIT>;

// interface QueryResult {
//   node: Commit;
// }

function useCheckSuitesAccumulatorInfiniteQuery(
  _commit: FragmentOf<typeof CHECK_SUITES_ACCUMULATOR_COMMIT>
) {
  const commit = readFragment(CHECK_SUITES_ACCUMULATOR_COMMIT, _commit);
  const client = useGithubClient();
  const initialParams = () => ({
    id: commit.id,
    checkSuiteCount: PAGE_SIZE,
    checkRunCount: PAGE_SIZE
  });
  return useInfiniteQuery<
    QueryResult,
    QueryError,
    InfiniteData<QueryResult>,
    QueryKey,
    QueryParams
  >(() => {
    return {
      queryKey: KEYS.checkSuitesAccumulator(commit.id),
      async queryFn() {
        return await gqlQuery<QueryResult>(client(), QUERY);
      },
      initialPageParam: initialParams(),
      getNextPageParam(lastPage) {
        let { hasNextPage, endCursor } = lastPage.checkSuites?.pageInfo ?? {};
        if (!hasNextPage) return undefined;
        return { ...initialParams(), checkSuiteCursor: endCursor };
      }
    };
  });
}

export function CheckSuitesAccumulator(rawProps: CheckSuitesAccumulatorProps) {
  const props = mergeProps(
    {
      onDidRefetch: () => new Disposable()
    },
    rawProps
  );
  const $query = useCheckSuitesAccumulatorInfiniteQuery(props.commit);

  const locator = (page: QueryResult) => {
    let nodes = (page.checkSuites?.edges ?? [])
      .map((e) => e?.node)
      .filter((n) => !!n);
    if (!nodes) return [];
    return nodes.filter((n) => n !== null);
  };

  const runsBySuite = new Map<CheckSuite, CheckRun[]>();

  const renderCheckSuite = (
    payload: CheckSuitesAccumulatorBundle,
    suites: CheckSuite[]
  ) => {
    if (suites.length === 0) {
      // No more suites to render! We've visited each suite with the crucial
      // `Map` payload and can now return that association to the user.
      return props.children(payload);
    }

    let [suite] = suites;

    return (
      <CheckRunsAccumulator
        onDidRefetch={props.onDidRefetch}
        checkSuite={suite}
      >
        {({ error, checkRuns, loading: runsLoading }) => {
          if (error) {
            payload.errors.push(error);
          }
          let maskedCheckRuns = checkRuns
            .map((cr) => readFragment(CHECK_RUN_VIEW_CHECK_RUN, cr))
            .filter((cr) => !!cr);

          payload.runsBySuite.set(suite, maskedCheckRuns);
          payload.loading ||= runsLoading;
          return renderCheckSuite(payload, suites.slice(1));
        }}
      </CheckRunsAccumulator>
    );
  };

  return (
    <Switch>
      <Match when={$query.isError}>
        <p>Error! (TODO)</p>
      </Match>
      <Match when={$query.isLoading}>
        <p>Loading… (TODO)</p>
      </Match>
      <Match when={!!$query.data}>
        <Accumulator
          query={$query}
          locator={locator}
          waitTimeMs={PAGINATION_WAIT_TIME_MS}
          onDidRefetch={props.onDidRefetch}
        >
          {(error, suites, loading) => {
            if (error) {
              return props.children({
                errors: [error],
                suites,
                runsBySuite: new Map<CheckSuite, CheckRun[]>(),
                loading
              });
            }

            let payload = {
              errors: [] as Error[],
              suites,
              runsBySuite: new Map<CheckSuite, CheckRun[]>(),
              loading
            };

            return renderCheckSuite(payload, suites);
          }}
        </Accumulator>
      </Match>
    </Switch>
  );
}
