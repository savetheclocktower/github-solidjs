'use strict';

var index = require('../../index3.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_accumulators_accumulator = require('./accumulator.js');
var lib_accumulators_reviewCommentsAccumulator = require('./review-comments-accumulator.js');
require('../../solid.js');
require('../../graphql.web.js');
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
require('../../console.js');
require('../views/query-error-view.js');
require('../../web.js');
require('../atom-environment.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../utils/timer.js');
require('../controllers/emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../atom/tooltip.js');
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');

const REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST = lib_graphql_index.graphql(`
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
  `, [lib_accumulators_reviewCommentsAccumulator.REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD]);
const QUERY = lib_graphql_index.graphql(`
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
  `, [REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST]);
/**
 * All of a pull request's review threads, fetched page by page until there are
 * no more. (Each thread's comments are paginated separately; see
 * `useReviewComments`.) Keyed under `KEYS.reviewAll(prId)`, so review
 * mutations refetch it.
 */
function useReviewThreads(prId, url) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const firstPage = () => ({
    url: url(),
    threadCount: lib_helpers.PAGE_SIZE,
    commentCount: lib_helpers.PAGE_SIZE
  });
  const $query = index.useInfiniteQuery(() => ({
    queryKey: lib_queries_keys.KEYS.reviewThreads(prId()),
    queryFn: ({
      pageParam
    }) => lib_hooks_useGithubClient.gqlQuery(client(), QUERY, pageParam),
    initialPageParam: firstPage(),
    getNextPageParam(lastPage) {
      const {
        hasNextPage,
        endCursor
      } = threadsOf(lastPage)?.pageInfo ?? {};
      if (!hasNextPage) return undefined;
      return {
        ...firstPage(),
        threadCursor: endCursor
      };
    }
  }));
  const threads = lib_accumulators_accumulator.useAccumulatedPages($query, page => (threadsOf(page)?.edges ?? []).map(edge => edge?.node).filter(node => !!node), lib_helpers.PAGINATION_WAIT_TIME_MS);
  return {
    threads,
    error: () => $query.error ?? null,
    /** True until every page has arrived. */
    loading: () => $query.isPending || $query.hasNextPage
  };
}
// `resource(url:)` can return any kind of resource; only a pull request has
// review threads.
function threadsOf(page) {
  const resource = lib_graphql_index.readFragment(REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST, page.resource);
  return resource?.__typename === 'PullRequest' ? resource.reviewThreads : null;
}

exports.REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST = REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST;
exports.useReviewThreads = useReviewThreads;
