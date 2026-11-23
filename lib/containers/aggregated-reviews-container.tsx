import { useQueryClient } from '@tanstack/solid-query';
import { Accessor, createMemo, mapArray } from 'solid-js';

import { useReviewComments } from '../accumulators/review-comments-accumulator';
import {
  REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST,
  RSAPullRequestReview,
  useReviewSummaries
} from '../accumulators/review-summaries-accumulator';
import {
  RCAGroupedCommentsByThread,
  REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST,
  useReviewThreads
} from '../accumulators/review-threads-accumulator';
import { graphql } from '../graphql/index';
import { KEYS } from '../queries/keys';
import type { QueryError } from '../views/query-error-view';

/**
 * The first page of a pull request's reviews and review threads. Parent queries
 * spread this; `useAggregatedReviews` itself only needs the PR's `id` and
 * `url`, and fetches every page on its own.
 */
export const AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST = graphql(
  `
    fragment aggregatedReviewsContainer_pullRequest on PullRequest {
      id
      url
      ...reviewSummariesAccumulator_pullRequest
      ...reviewThreadsAccumulator_pullRequest
    }
  `,
  [
    REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST,
    REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST
  ]
);

export interface AggregatedReviews {
  /** Every review, oldest first. */
  summaries: Accessor<RSAPullRequestReview[]>;
  /** Every review thread, with all of its comments. */
  commentThreads: Accessor<RCAGroupedCommentsByThread>;
  /** Errors from any level of fetching. */
  errors: Accessor<QueryError[]>;
  /** True until every page of everything has arrived. */
  loading: Accessor<boolean>;
  /** Refetches everything; resolves when the refetch is done. */
  refetch(): Promise<void>;
}

/**
 * All of a pull request's reviews, review threads, and each thread's comments.
 *
 * GitHub paginates each of these separately, so there's one infinite query for
 * the reviews, one for the threads, and one *per thread* for its comments.
 * Every level updates in place as pages arrive: a thread's comments query is
 * created when the thread first appears and disposed when it goes away, and
 * nothing else is rebuilt.
 *
 * Everything is keyed under `KEYS.reviewAll(prId)`, which review mutations
 * invalidate.
 */
export function useAggregatedReviews(
  pullRequest: Accessor<{ id: string; url: string }>
): AggregatedReviews {
  const queryClient = useQueryClient();
  const prId = () => pullRequest().id;

  const reviews = useReviewSummaries(prId);
  const threads = useReviewThreads(prId, () => pullRequest().url);

  // `mapArray` runs its callback once per thread, in that thread's own reactive
  // scope; the comments query lives exactly as long as the thread does. Threads
  // are matched by identity, which TanStack's structural sharing preserves
  // across refetches for unchanged threads.
  const perThread = mapArray(threads.threads, (thread) => {
    const comments = useReviewComments(prId, thread.id);
    // A new entry only when *this* thread's comments change, so consumers
    // matching entries by identity don't see every thread as changed.
    const entry = createMemo(() => ({ thread, comments: comments.comments() }));
    return { ...comments, entry };
  });

  const commentThreads = createMemo(() => perThread().map((t) => t.entry()));

  const errors = createMemo(() =>
    [
      reviews.error(),
      threads.error(),
      ...perThread().map((t) => t.error())
    ].filter((error): error is QueryError => error !== null)
  );

  const loading = () =>
    reviews.loading() ||
    threads.loading() ||
    perThread().some((t) => t.loading());

  const refetch = () =>
    queryClient.invalidateQueries({ queryKey: KEYS.reviewAll(prId()) });

  return {
    summaries: reviews.summaries,
    commentThreads,
    errors,
    loading,
    refetch
  };
}
