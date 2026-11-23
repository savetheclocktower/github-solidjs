import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery
} from '@tanstack/solid-query';
import { Accessor } from 'solid-js';

import { graphql, readFragment, ResultOf, VariablesOf } from '../graphql/index';
import { PAGE_SIZE, PAGINATION_WAIT_TIME_MS } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
import { NonNullableList } from '../types/util';
import { QueryError } from '../views/query-error-view';

import { useAccumulatedPages } from './accumulator';
import { REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD } from './review-comments-accumulator';

export const REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST = graphql(
  `
    fragment reviewThreadsAccumulator_pullRequest on PullRequest {
      __typename
      url
      reviewThreads(first: $threadCount, after: $threadCursor) {
        pageInfo {
          hasNextPage
          endCursor
        }

        edges {
          cursor
          node {
            id
            isResolved
            resolvedBy {
              login
            }
            viewerCanResolve
            viewerCanUnresolve

            ...reviewCommentsAccumulator_reviewThread
          }
        }
      }
    }
  `,
  [REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD]
);

// A review thread as this accumulator fetches it: its own fields (e.g.,
// `viewerCanResolve`) plus everything from the comments accumulator's
// fragment, which it spreads.
export type RCAReviewThread = NonNullable<
  NonNullableList<
    ResultOf<
      typeof REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST
    >['reviewThreads']['edges']
  >[number]['node']
>;
export type RCAReviewComment = NonNullable<
  NonNullableList<RCAReviewThread['comments']['edges']>[number]['node']
>;

export type RCAGroupedCommentsByThread = Array<{
  thread: RCAReviewThread;
  comments: RCAReviewComment[];
}>;

const QUERY = graphql(
  `
    query reviewThreadsAccumulatorQuery(
      $url: URI!
      $threadCount: Int!
      $threadCursor: String
      $commentCount: Int!
      $commentCursor: String
    ) {
      resource(url: $url) {
        ... on PullRequest {
          ...reviewThreadsAccumulator_pullRequest
        }
      }
    }
  `,
  [REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST]
);

type QueryParams = VariablesOf<typeof QUERY>;
type QueryResult = ResultOf<typeof QUERY>;

/**
 * All of a pull request's review threads, fetched page by page until there are
 * no more. (Each thread's comments are paginated separately; see
 * `useReviewComments`.) Keyed under `KEYS.reviewAll(prId)`, so review
 * mutations refetch it.
 */
export function useReviewThreads(
  prId: Accessor<string>,
  url: Accessor<string>
) {
  const client = useGithubClient();
  const firstPage = () => ({
    url: url(),
    threadCount: PAGE_SIZE,
    commentCount: PAGE_SIZE
  });

  const $query = useInfiniteQuery<
    QueryResult,
    QueryError,
    InfiniteData<QueryResult>,
    QueryKey,
    QueryParams
  >(() => ({
    queryKey: KEYS.reviewThreads(prId()),
    queryFn: ({ pageParam }) =>
      gqlQuery<QueryResult, QueryParams>(client(), QUERY, pageParam),
    initialPageParam: firstPage(),
    getNextPageParam(lastPage) {
      const { hasNextPage, endCursor } = threadsOf(lastPage)?.pageInfo ?? {};
      if (!hasNextPage) return undefined;
      return { ...firstPage(), threadCursor: endCursor };
    }
  }));

  const threads = useAccumulatedPages(
    $query,
    (page: QueryResult): RCAReviewThread[] =>
      (threadsOf(page)?.edges ?? [])
        .map((edge) => edge?.node)
        .filter((node) => !!node),
    PAGINATION_WAIT_TIME_MS
  );

  return {
    threads,
    error: () => $query.error ?? null,
    /** True until every page has arrived. */
    loading: () => $query.isPending || $query.hasNextPage
  };
}

// `resource(url:)` can return any kind of resource; only a pull request has
// review threads.
function threadsOf(page: QueryResult) {
  const resource = readFragment(
    REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST,
    page.resource
  );
  return resource?.__typename === 'PullRequest' ? resource.reviewThreads : null;
}
