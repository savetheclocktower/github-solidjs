import { useQuery, UseQueryOptions } from '@tanstack/solid-query';
import {
  Accessor,
  createEffect,
  Match,
  mergeProps,
  on,
  Switch
} from 'solid-js';

import { Endpoint } from '../models/endpoint';
import Issueish from '../models/issueish';
import Search from '../models/search';

import IssueishListController, {
  ISSUEISH_LIST_CONTROLLER_RESULTS
} from '../controllers/issueish-list-controller';

import { graphql, ResultOf, VariablesOf } from '../graphql/index';
import { CHECK_RUN_PAGE_SIZE, CHECK_SUITE_PAGE_SIZE } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
import Console from '../utils/console';
import { QueryError } from '../views/query-error-view';

const DEBUG = false;
const CONSOLE = new Console('[IssueishSearchContainer]', { enabled: DEBUG });

const QUERY = graphql(
  `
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
  `,
  [ISSUEISH_LIST_CONTROLLER_RESULTS]
);

function createIssueishSearchContainerQuery(
  variables: Accessor<QueryParams>,
  queryOptions: Accessor<Partial<UseQueryOptions<QueryData>>> = () => ({})
) {
  const client = useGithubClient();

  // `gqlQuery` throws only `QueryError`s.
  let $query = useQuery<QueryData, QueryError>(() => {
    let vars = variables();
    return {
      queryKey: KEYS.issueishSearchContainer(vars.searchQuery),
      async queryFn() {
        // CONSOLE.log('Client is:', client()._timestamp);
        let result = await gqlQuery<QueryData, QueryParams>(
          client(),
          QUERY,
          vars
        );
        CONSOLE.log('Query result:', result);
        return result;
      },
      ...queryOptions()
    };
  });

  createEffect(
    on(
      () => $query.isError,
      (newIsError) => {
        if (newIsError) {
          CONSOLE.error('QUERY ERROR:', $query.error);
        }
      }
    )
  );

  return $query;
}

type QueryParams = VariablesOf<typeof QUERY>;
type QueryData = ResultOf<typeof QUERY>;
type SearchNode = NonNullable<QueryData['search']['nodes']>[number];
type PullRequestResult = ResultOf<typeof ISSUEISH_LIST_CONTROLLER_RESULTS>;

// The search can return any kind of node, but only pull requests select any
// fields; everything else comes back as (at most) a `__typename`.
function isPullRequestResult(node: SearchNode): node is PullRequestResult {
  return node != null && 'number' in node;
}

interface IssueishSearchContainerProps {
  // Connection information
  endpoint: Endpoint;
  token: string;

  // Search model
  limit?: number;
  search: Search;

  // Action methods
  onOpenIssueish(issueish: Issueish): Promise<object>;
  onOpenReviews(issueish: Issueish): Promise<object>;
  onOpenSearch(search: Search): unknown;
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

export default function IssueishSearchContainer(
  rawProps: IssueishSearchContainerProps
) {
  const props = mergeProps(
    {
      limit: 20
    },
    rawProps
  );
  CONSOLE.log('Props:', props);

  const variables = () => ({
    searchQuery: props.search.createQuery(),
    first: props.limit,
    checkSuiteCount: CHECK_SUITE_PAGE_SIZE,
    checkSuiteCursor: null,
    checkRunCount: CHECK_RUN_PAGE_SIZE,
    checkRunCursor: null
  });

  // A null search has nothing to ask GitHub about.
  const $query = createIssueishSearchContainerQuery(variables, () => ({
    enabled: !props.search.isNull()
  }));

  createEffect(() => {
    CONSOLE.log('Tanstack query data is now:', $query.data);
  });

  const controllerProps = () => ({
    title: props.search.getName(),
    onOpenIssueish: props.onOpenIssueish,
    onOpenReviews: props.onOpenReviews,
    onOpenMore: () => props.onOpenSearch(props.search)
  });

  return (
    <Switch>
      <Match when={props.search.isNull()}>
        <IssueishListController isLoading={false} {...controllerProps()} />
      </Match>
      <Match when={$query.isError}>
        <IssueishListController
          isLoading={false}
          error={$query.error ?? undefined}
          {...controllerProps()}
        />
      </Match>
      <Match when={!$query.data}>
        <IssueishListController isLoading={true} {...controllerProps()} />
      </Match>
      <Match when={$query.isSuccess}>
        <IssueishListController
          total={$query.data!.search.issueCount}
          results={($query.data!.search.nodes ?? []).filter(
            isPullRequestResult
          )}
          isLoading={false}
          {...controllerProps()}
        />
      </Match>
    </Switch>
  );
}
