import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery
} from '@tanstack/solid-query';
import moment from 'moment';
import { Accessor, createMemo } from 'solid-js';

import { EMOJI_REACTIONS_CONTROLLER_REACTABLE } from '../controllers/emoji-reactions-controller';

import { graphql, ResultOf, VariablesOf } from '../graphql/index';
import { PAGE_SIZE, PAGINATION_WAIT_TIME_MS } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
import { NonNullableList } from '../types/util';
import { QueryError } from '../views/query-error-view';

import { useAccumulatedPages } from './accumulator';

export const REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST = graphql(
  `
    fragment reviewSummariesAccumulator_pullRequest on PullRequest {
      url
      reviews(first: $reviewCount, after: $reviewCursor) {
        pageInfo {
          hasNextPage
          endCursor
        }

        edges {
          cursor
          node {
            id
            body
            bodyHTML
            state
            submittedAt
            lastEditedAt
            url
            author {
              login
              avatarUrl
              url
            }
            viewerCanUpdate
            authorAssociation
            ...emojiReactionsController_reactable
          }
        }
      }
    }
  `,
  [EMOJI_REACTIONS_CONTROLLER_REACTABLE]
);

export type RSAPullRequest = ResultOf<
  typeof REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST
>;
export type RSAPullRequestReview = NonNullable<
  NonNullableList<
    NonNullable<RSAPullRequest['reviews']>['edges']
  >[number]['node']
>;

const QUERY = graphql(
  `
    query reviewSummariesAccumulatorRefetchQuery(
      $prId: ID!
      $reviewCount: Int!
      $reviewCursor: String
    ) {
      pullRequest: node(id: $prId) {
        ...reviewSummariesAccumulator_pullRequest
      }
    }
  `,
  [REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST]
);

type QueryParams = VariablesOf<typeof QUERY>;
type QueryResult = ResultOf<typeof QUERY>;

// `node(id:)` can return any kind of node; only a pull request has reviews.
function reviewsOf(page: QueryResult) {
  let node = page.pullRequest;
  return node && 'reviews' in node ? node.reviews : null;
}

/**
 * All of a pull request's reviews, oldest first, fetched page by page until
 * there are no more. Keyed under `KEYS.reviewAll(prId)`, so review mutations
 * refetch it.
 */
export function useReviewSummaries(prId: Accessor<string>) {
  const client = useGithubClient();
  const firstPage = () => ({ prId: prId(), reviewCount: PAGE_SIZE });

  const $query = useInfiniteQuery<
    QueryResult,
    QueryError,
    InfiniteData<QueryResult>,
    QueryKey,
    QueryParams
  >(() => ({
    queryKey: KEYS.reviewSummaries(prId()),
    queryFn: ({ pageParam }) =>
      gqlQuery<QueryResult, QueryParams>(client(), QUERY, pageParam),
    initialPageParam: firstPage(),
    getNextPageParam(lastPage) {
      const { hasNextPage, endCursor } = reviewsOf(lastPage)?.pageInfo ?? {};
      if (!hasNextPage) return undefined;
      return { ...firstPage(), reviewCursor: endCursor };
    }
  }));

  const reviews = useAccumulatedPages(
    $query,
    (page: QueryResult) =>
      (reviewsOf(page)?.edges ?? [])
        .map((edge) => edge?.node)
        .filter((node) => !!node),
    PAGINATION_WAIT_TIME_MS
  );

  const summaries = createMemo(() =>
    [...reviews()].sort(
      (a, b) =>
        Number(moment(a.submittedAt, moment.ISO_8601)) -
        Number(moment(b.submittedAt, moment.ISO_8601))
    )
  );

  return {
    summaries,
    error: () => $query.error ?? null,
    /** True until every page has arrived. */
    loading: () => $query.isPending || $query.hasNextPage
  };
}
