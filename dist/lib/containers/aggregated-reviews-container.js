'use strict';

var index = require('../../index3.js');
var solid = require('../../solid.js');
var lib_accumulators_reviewCommentsAccumulator = require('../accumulators/review-comments-accumulator.js');
var lib_accumulators_reviewSummariesAccumulator = require('../accumulators/review-summaries-accumulator.js');
var lib_accumulators_reviewThreadsAccumulator = require('../accumulators/review-threads-accumulator.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_queries_keys = require('../queries/keys.js');
require('../controllers/emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../../use-github-client.js');
require('../../graphql.web.js');
require('../../console.js');
require('../views/query-error-view.js');
require('../../web.js');
require('../atom-environment.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../atom/tooltip.js');
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../../moment.js');

/**
 * The first page of a pull request's reviews and review threads. Parent queries
 * spread this; `useAggregatedReviews` itself only needs the PR's `id` and
 * `url`, and fetches every page on its own.
 */
const AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST = lib_graphql_index.graphql(`
    fragment aggregatedReviewsContainer_pullRequest on PullRequest {
      id
      url
      ...reviewSummariesAccumulator_pullRequest
      ...reviewThreadsAccumulator_pullRequest
    }
  `, [lib_accumulators_reviewSummariesAccumulator.REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST, lib_accumulators_reviewThreadsAccumulator.REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST]);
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
function useAggregatedReviews(pullRequest) {
  const queryClient = index.useQueryClient();
  const prId = () => pullRequest().id;
  const reviews = lib_accumulators_reviewSummariesAccumulator.useReviewSummaries(prId);
  const threads = lib_accumulators_reviewThreadsAccumulator.useReviewThreads(prId, () => pullRequest().url);
  // `mapArray` runs its callback once per thread, in that thread's own reactive
  // scope; the comments query lives exactly as long as the thread does. Threads
  // are matched by identity, which TanStack's structural sharing preserves
  // across refetches for unchanged threads.
  const perThread = solid.mapArray(threads.threads, thread => {
    const comments = lib_accumulators_reviewCommentsAccumulator.useReviewComments(prId, thread.id);
    // A new entry only when *this* thread's comments change, so consumers
    // matching entries by identity don't see every thread as changed.
    const entry = solid.createMemo(() => ({
      thread,
      comments: comments.comments()
    }));
    return {
      ...comments,
      entry
    };
  });
  const commentThreads = solid.createMemo(() => perThread().map(t => t.entry()));
  const errors = solid.createMemo(() => [reviews.error(), threads.error(), ...perThread().map(t => t.error())].filter(error => error !== null));
  const loading = () => reviews.loading() || threads.loading() || perThread().some(t => t.loading());
  const refetch = () => queryClient.invalidateQueries({
    queryKey: lib_queries_keys.KEYS.reviewAll(prId())
  });
  return {
    summaries: reviews.summaries,
    commentThreads,
    errors,
    loading,
    refetch
  };
}

exports.AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST = AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST;
exports.useAggregatedReviews = useAggregatedReviews;
