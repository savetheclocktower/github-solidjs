import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery,
  useQueryClient
} from '@tanstack/solid-query';
import { Disposable } from 'atom';

import { JSX, createEffect } from 'solid-js';

import Issueish from '../models/issueish';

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
import { QueryError } from '../views/query-error-view';

import Accumulator from './accumulator';

// ${}
/** A check suite, as far as this accumulator is concerned. */
type CheckSuite = ResultOf<typeof CHECK_RUNS_ACCUMULATOR_CHECK_SUITE>;

export const CHECK_RUNS_ACCUMULATOR_CHECK_SUITE = graphql(
  `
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
  `,
  [CHECK_RUN_VIEW_CHECK_RUN]
);

const QUERY = graphql(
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

type QueryParams = VariablesOf<typeof CHECK_RUNS_ACCUMULATOR_CHECK_SUITE>;
type QueryResult = ResultOf<typeof CHECK_RUNS_ACCUMULATOR_CHECK_SUITE>;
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

function createCheckRunsInfiniteQuery(checkSuite: CheckSuite) {
  const client = useGithubClient();
  const initialParams = () => ({ id: checkSuite.id, checkRunCount: PAGE_SIZE });
  return useInfiniteQuery<
    QueryResult,
    QueryError,
    InfiniteData<QueryResult>,
    QueryKey,
    QueryParams
  >(() => ({
    queryKey: KEYS.checkRuns(checkSuite.id),
    async queryFn({ pageParam }) {
      let result = await gqlQuery<QueryResult>(client(), QUERY, pageParam);
      return result;
    },
    initialPageParam: initialParams(),
    getNextPageParam(lastPage) {
      let { hasNextPage, endCursor } = lastPage.checkRuns?.pageInfo ?? {};
      if (!hasNextPage) {
        return undefined;
      }
      return { ...initialParams(), checkRunCursor: endCursor };
    }
  }));
}

interface CheckRunsAccumulatorProps {
  checkSuite: CheckSuite;
  children(bundle: {
    error?: Error;
    checkRuns: Array<ResultOf<typeof CHECK_RUN_VIEW_CHECK_RUN>>;
    loading: boolean;
  }): JSX.Element;
  onDidRefetch(callback: () => unknown): Disposable;
}

export function CheckRunsAccumulator(props: CheckRunsAccumulatorProps) {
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

  let locator = (page: QueryResult) =>
    (page.checkRuns?.edges ?? [])
      .map((edge) => edge?.node)
      .filter((node) => !!node);

  return (
    <Accumulator
      query={$query}
      locator={locator}
      onDidRefetch={props.onDidRefetch}
      waitTimeMs={PAGINATION_WAIT_TIME_MS}
    >
      {(error, checkRuns, loading) => {
        return props.children({ error, checkRuns, loading });
      }}
    </Accumulator>
  );
}
