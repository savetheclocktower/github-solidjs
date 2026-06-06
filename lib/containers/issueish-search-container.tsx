import {
  CheckSuiteConnection,
  Issue,
  PullRequest,
  SearchResultItemConnection,
  User
} from '@octokit/graphql-schema';
import { UseQueryOptions, useQuery } from '@tanstack/solid-query';
import { Disposable } from 'atom';
import {
  Accessor,
  Match,
  Switch,
  createEffect,
  mergeProps,
  on
} from 'solid-js';

import { Endpoint } from '../models/endpoint';
import Issueish from '../models/issueish';
import Search from '../models/search';

import IssueishListController from '../controllers/issueish-list-controller';

import { CHECK_RUNS_ACCUMULATOR_CHECK_SUITE } from '../accumulators/check-runs-accumulator';
import { ResultOf, VariablesOf, graphql } from '../graphql/index';
import { CHECK_RUN_PAGE_SIZE, CHECK_SUITE_PAGE_SIZE } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { getGraphQLClient } from '../queries/client';
import { KEYS } from '../queries/keys';
import Console from '../utils/console';
import { CHECK_SUITE_VIEW_CHECK_SUITE } from '../views/check-suite-view';

const DEBUG = true;
const CONSOLE = new Console('[IssueishSearchContainer]', { enabled: DEBUG });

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

const ISSUEISH_LIST_CONTROLLER_RESULTS = graphql(
  `
    fragment issueishListController_results on PullRequest {
      number
      title
      url
      author {
        login
        avatarUrl
      }
      createdAt
      headRefName

      repository {
        id
        name
        owner {
          login
        }
      }

      commits(last: 1) {
        nodes {
          commit {
            status {
              contexts {
                id
                state
              }
            }

            ...checkSuitesAccumulator_commit
          }
        }
      }
    }
  `,
  [CHECK_SUITES_ACCUMULATOR_COMMIT]
);

// ${}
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

  let $query = useQuery<QueryData>(() => {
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

// type QueryData = {
//   search: Pick<SearchResultItemConnection, 'issueCount' | 'nodes'>;
// };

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

  let sub = new Disposable();

  const variables = () => ({
    searchQuery: props.search.createQuery(),
    first: props.limit,
    checkSuiteCount: CHECK_SUITE_PAGE_SIZE,
    checkSuiteCursor: null,
    checkRunCount: CHECK_RUN_PAGE_SIZE,
    checkRunCursor: null
  });

  const $query = createIssueishSearchContainerQuery(variables);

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
          results={$query.data!.search.nodes as Array<PullRequest | Issue>}
          isLoading={false}
          {...controllerProps()}
        />
      </Match>
    </Switch>
  );
}
