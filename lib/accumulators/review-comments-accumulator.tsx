import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery
} from '@tanstack/solid-query';
import { Accessor } from 'solid-js';

import { EMOJI_REACTIONS_CONTROLLER_REACTABLE } from '../controllers/emoji-reactions-controller';

import { graphql, readFragment, ResultOf, VariablesOf } from '../graphql/index';
import { PAGE_SIZE, PAGINATION_WAIT_TIME_MS } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
import { QueryError } from '../views/query-error-view';

import { useAccumulatedPages } from './accumulator';
import type { RCAReviewComment } from './review-threads-accumulator';

export const REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD = graphql(
  `
    fragment reviewCommentsAccumulator_reviewThread on PullRequestReviewThread {
      __typename
      id
      diffSide
      line
      startLine
      originalLine
      isResolved
      resolvedBy {
        login
      }
      # TEMP
      comments(first: $commentCount, after: $commentCursor) {
        pageInfo {
          hasNextPage
          endCursor
        }

        edges {
          cursor
          node {
            id
            author {
              avatarUrl
              login
              url
            }
            bodyHTML
            body
            isMinimized
            state
            viewerCanReact
            viewerCanUpdate
            viewerCanDelete
            path
            position
            createdAt
            lastEditedAt
            url
            authorAssociation
            line
            originalLine
            startLine
            originalStartLine
            outdated
            ...emojiReactionsController_reactable
          }
        }
      }
    }
  `,
  [EMOJI_REACTIONS_CONTROLLER_REACTABLE]
);

const QUERY = graphql(
  `
    query reviewCommentsAccumulatorQuery(
      $id: ID!
      $commentCount: Int!
      $commentCursor: String
    ) {
      node(id: $id) {
        __typename
        ... on PullRequestReviewThread {
          ...reviewCommentsAccumulator_reviewThread
        }
      }
    }
  `,
  [REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD]
);

type QueryParams = VariablesOf<typeof QUERY>;
type QueryResult = ResultOf<typeof QUERY>;

/**
 * All of one review thread's comments, fetched page by page until there are no
 * more. Keyed under `KEYS.reviewAll(prId)`, so review mutations refetch it.
 *
 * `threadId` is fixed: the aggregator creates one of these per thread (with
 * `mapArray`) and disposes it when the thread goes away.
 */
export function useReviewComments(prId: Accessor<string>, threadId: string) {
  const client = useGithubClient();
  const firstPage = () => ({ id: threadId, commentCount: PAGE_SIZE });

  const $query = useInfiniteQuery<
    QueryResult,
    QueryError,
    InfiniteData<QueryResult>,
    QueryKey,
    QueryParams
  >(() => ({
    queryKey: KEYS.reviewThreadComments(prId(), threadId),
    queryFn: ({ pageParam }) =>
      gqlQuery<QueryResult, QueryParams>(client(), QUERY, pageParam),
    initialPageParam: firstPage(),
    getNextPageParam(lastPage) {
      const { hasNextPage, endCursor } = commentsOf(lastPage)?.pageInfo ?? {};
      if (!hasNextPage) return undefined;
      return { ...firstPage(), commentCursor: endCursor };
    }
  }));

  const comments = useAccumulatedPages(
    $query,
    (page: QueryResult): RCAReviewComment[] =>
      (commentsOf(page)?.edges ?? [])
        .map((edge) => edge?.node)
        .filter((node) => !!node),
    PAGINATION_WAIT_TIME_MS
  );

  return {
    comments,
    error: () => $query.error ?? null,
    /** True until every page has arrived. */
    loading: () => $query.isPending || $query.hasNextPage
  };
}

// `node(id:)` can return any kind of node; only a review thread has comments.
function commentsOf(page: QueryResult) {
  if (page.node?.__typename !== 'PullRequestReviewThread') return null;
  return readFragment(REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD, page.node)
    .comments;
}
