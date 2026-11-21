'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var index = require('../../index3.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_utils_console = require('../../console.js');
var lib_accumulators_accumulator = require('./accumulator.js');
var lib_accumulators_reviewCommentsAccumulator = require('./review-comments-accumulator.js');
var solid = require('../../solid.js');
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
require('../../file-patch-pane-item.js');
require('../../base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../views/query-error-view.js');
require('../../web.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../utils/timer.js');
require('../controllers/emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../../index2.js');
require('../atom/tooltip.js');
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');

const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[ReviewThreadsAccumulator]', {
  enabled: DEBUG
});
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
// interface QueryParams {
//   url: string;
//   threadCount: number;
//   threadCursor?: string | null;
//   commentCount: number;
//   [key: string]: unknown;
// }
//
// interface QueryResult {
//   resource: PullRequest;
// }
function useReviewThreadsAccumulatorInfiniteQuery(url) {
  let initialParams = () => ({
    url,
    commentCount: lib_helpers.PAGE_SIZE,
    threadCount: lib_helpers.PAGE_SIZE
  });
  const client = lib_hooks_useGithubClient.useGithubClient();
  return index.useInfiniteQuery(() => {
    return {
      queryKey: lib_queries_keys.KEYS.reviewThreadsAccumulatorInfinite(url),
      async queryFn({
        pageParam
      }) {
        return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, pageParam);
      },
      initialPageParam: initialParams(),
      getNextPageParam(lastPage) {
        let resource = lib_graphql_index.readFragment(REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST, lastPage.resource);
        if (resource?.__typename !== 'PullRequest') return undefined;
        let {
          hasNextPage,
          endCursor
        } = resource.reviewThreads?.pageInfo ?? {};
        if (!hasNextPage) return undefined;
        return {
          ...initialParams(),
          threadCursor: endCursor
        };
      }
    };
  });
}
function ReviewThreadsAccumulator(props) {
  const $query = useReviewThreadsAccumulatorInfiniteQuery(props.url);
  let locator = page => {
    let resource = lib_graphql_index.readFragment(REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST, page.resource);
    if (resource?.__typename !== 'PullRequest') return [];
    let results = (resource.reviewThreads.edges ?? []).map(edge => edge?.node).filter(edge => !!edge);
    return results;
  };
  const renderReviewThread = (payload, threads) => {
    CONSOLE.log('renderReviewThread', payload.commentsByThread);
    // Recurse our way through the list of threads, building up one
    // `ReviewCommentsAccumulator` for each thread and popping one item off the
    // front of the list each time. When we run out of threads, we finally call
    // `props.children` and deliver a full map with comments grouped by thread.
    if (threads.length === 0) {
      let commentThreads = [];
      for (let [thread, comments] of payload.commentsByThread) {
        commentThreads.push({
          thread,
          comments
        });
      }
      CONSOLE.log('Done accumulating comments!', commentThreads);
      return props.children({
        commentThreads,
        errors: payload.errors,
        loading: payload.loading
      });
    }
    let [thread] = threads;
    return solid.createComponent(lib_accumulators_reviewCommentsAccumulator.default, {
      get onDidRefetch() {
        return props.onDidRefetch;
      },
      thread: thread,
      get threadId() {
        return thread.id;
      },
      children: ({
        error,
        comments,
        loading: threadLoading
      }) => {
        if (error) {
          payload.errors.push(error);
        }
        payload.commentsByThread.set(thread, comments);
        payload.loading || (payload.loading = threadLoading);
        return renderReviewThread(payload, threads.slice(1));
      }
    });
  };
  return solid.createComponent(lib_accumulators_accumulator, {
    query: $query,
    locator: locator,
    waitTimeMs: lib_helpers.PAGINATION_WAIT_TIME_MS,
    get onDidRefetch() {
      return props.onDidRefetch;
    },
    debugName: "A:ReviewThreadsAccumulator",
    children: (error, threads, loading) => {
      CONSOLE.log('Accumulating threads:', threads);
      if (error) {
        CONSOLE.error('Error!', error);
        return props.children({
          errors: [error],
          commentThreads: [],
          loading
        });
      }
      let maskedThreads = threads.map(thread => lib_graphql_index.readFragment(lib_accumulators_reviewCommentsAccumulator.REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD, thread));
      return renderReviewThread({
        errors: [],
        commentsByThread: new Map(),
        loading
      }, maskedThreads);
    }
  });
}

exports.REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST = REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST;
exports.default = ReviewThreadsAccumulator;
