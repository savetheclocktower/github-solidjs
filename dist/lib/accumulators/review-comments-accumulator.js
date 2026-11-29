'use strict';

var index = require('../../index3.js');
var lib_controllers_emojiReactionsController = require('../controllers/emoji-reactions-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_accumulators_accumulator = require('./accumulator.js');
require('../../solid.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../../web.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../atom/tooltip.js');
require('../atom-environment.js');
require('atom');
require('../../index.js');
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
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
require('../atom/octicon.js');
require('../../graphql.web.js');
require('../../console.js');
require('../utils/timer.js');

const REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD = lib_graphql_index.graphql(`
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
  `, [lib_controllers_emojiReactionsController.EMOJI_REACTIONS_CONTROLLER_REACTABLE]);
const QUERY = lib_graphql_index.graphql(`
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
  `, [REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD]);
/**
 * All of one review thread's comments, fetched page by page until there are no
 * more. Keyed under `KEYS.reviewAll(prId)`, so review mutations refetch it.
 *
 * `threadId` is fixed: the aggregator creates one of these per thread (with
 * `mapArray`) and disposes it when the thread goes away.
 */
function useReviewComments(prId, threadId) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const firstPage = () => ({
    id: threadId,
    commentCount: lib_helpers.PAGE_SIZE
  });
  const $query = index.useInfiniteQuery(() => ({
    queryKey: lib_queries_keys.KEYS.reviewThreadComments(prId(), threadId),
    queryFn: ({
      pageParam
    }) => lib_hooks_useGithubClient.gqlQuery(client(), QUERY, pageParam),
    initialPageParam: firstPage(),
    getNextPageParam(lastPage) {
      const {
        hasNextPage,
        endCursor
      } = commentsOf(lastPage)?.pageInfo ?? {};
      if (!hasNextPage) return undefined;
      return {
        ...firstPage(),
        commentCursor: endCursor
      };
    }
  }));
  const comments = lib_accumulators_accumulator.useAccumulatedPages($query, page => (commentsOf(page)?.edges ?? []).map(edge => edge?.node).filter(node => !!node), lib_helpers.PAGINATION_WAIT_TIME_MS);
  return {
    comments,
    error: () => $query.error ?? null,
    /** True until every page has arrived. */
    loading: () => $query.isPending || $query.hasNextPage
  };
}
// `node(id:)` can return any kind of node; only a review thread has comments.
function commentsOf(page) {
  if (page.node?.__typename !== 'PullRequestReviewThread') return null;
  return lib_graphql_index.readFragment(REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD, page.node).comments;
}

exports.REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD = REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD;
exports.useReviewComments = useReviewComments;
