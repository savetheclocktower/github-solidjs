'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var index = require('../../index3.js');
var lib_controllers_emojiReactionsController = require('../controllers/emoji-reactions-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_utils_console = require('../../console.js');
var lib_accumulators_accumulator = require('./accumulator.js');
var solid = require('../../solid.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../../web.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../atom/tooltip.js');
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
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../../graphql.web.js');
require('../views/query-error-view.js');
require('../atom-environment.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../utils/timer.js');

const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[ReviewCommentsAccumulator]', {
  enabled: DEBUG
});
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
function useReviewCommentsAccumulatorInfiniteQuery(threadId) {
  let initialParams = () => ({
    id: threadId,
    commentCount: lib_helpers.PAGE_SIZE
  });
  const client = lib_hooks_useGithubClient.useGithubClient();
  return index.useInfiniteQuery(() => {
    return {
      queryKey: lib_queries_keys.KEYS.reviewCommentsAccumulatorInfiniteQuery(threadId),
      async queryFn({
        pageParam
      }) {
        return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, pageParam);
      },
      initialPageParam: initialParams(),
      getNextPageParam(lastPage) {
        if (lastPage.node?.__typename !== 'PullRequestReviewThread') {
          return undefined;
        }
        let frag = lib_graphql_index.readFragment(REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD, lastPage.node);
        let {
          hasNextPage,
          endCursor
        } = frag.comments?.pageInfo ?? {};
        if (!hasNextPage) return undefined;
        return {
          ...initialParams(),
          commentCursor: endCursor
        };
      }
    };
  });
}
function ReviewCommentsAccumulator(props) {
  const $query = useReviewCommentsAccumulatorInfiniteQuery(props.threadId);
  const locator = page => {
    if (page.node?.__typename !== 'PullRequestReviewThread') return [];
    let frag = lib_graphql_index.readFragment(REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD, page.node);
    let results = (frag.comments.edges ?? []).map(edge => edge?.node).filter(node => !!node);
    return results;
  };
  return solid.createComponent(lib_accumulators_accumulator, {
    query: $query,
    locator: locator,
    waitTimeMs: lib_helpers.PAGINATION_WAIT_TIME_MS,
    get onDidRefetch() {
      return props.onDidRefetch;
    },
    debugName: "A:ReviewCommentsAccumulator",
    children: (error, comments, loading) => {
      CONSOLE.log('Accumulated commments:', comments);
      return props.children({
        error,
        comments,
        loading
      });
    }
  });
}

exports.REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD = REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD;
exports.default = ReviewCommentsAccumulator;
