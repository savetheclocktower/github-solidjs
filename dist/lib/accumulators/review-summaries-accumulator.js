'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index3.js');
var moment = require('../../moment.js');
var lib_controllers_emojiReactionsController = require('../controllers/emoji-reactions-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_utils_console = require('../../console.js');
var lib_accumulators_accumulator = require('./accumulator.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../../index2.js');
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
require('../views/query-error-view.js');
require('../atom-environment.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../../graphql.web.js');
require('../utils/timer.js');

var _tmpl$ = /*#__PURE__*/web.template(`<p>RSA: Exists`);
const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[ReviewSummariesAccumulator]', {
  enabled: DEBUG
});
const REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST = lib_graphql_index.graphql(`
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
  `, [lib_controllers_emojiReactionsController.EMOJI_REACTIONS_CONTROLLER_REACTABLE]);
const QUERY = lib_graphql_index.graphql(`
    query reviewSummariesAccumulatorRefetchQuery(
      $prId: ID!
      $reviewCount: Int!
      $reviewCursor: String
    ) {
      pullRequest: node(id: $prId) {
        ...reviewSummariesAccumulator_pullRequest
      }
    }
  `, [REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST]);
// `node(id:)` can return any kind of node; only a pull request has reviews.
function reviewsOf(page) {
  let node = page.pullRequest;
  return node && 'reviews' in node ? node.reviews : null;
}
function useReviewSummariesAccumulatorQuery(prId) {
  const initialParams = () => ({
    prId,
    reviewCount: lib_helpers.PAGE_SIZE
  });
  const client = lib_hooks_useGithubClient.useGithubClient();
  return index.useInfiniteQuery(() => {
    return {
      queryKey: lib_queries_keys.KEYS.reviewSummariesAccumulator(prId),
      async queryFn({
        pageParam
      }) {
        CONSOLE.log('Sending query data:', pageParam);
        return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, pageParam);
      },
      initialPageParam: initialParams(),
      getNextPageParam(lastPage) {
        let {
          hasNextPage,
          endCursor
        } = reviewsOf(lastPage)?.pageInfo ?? {};
        if (!hasNextPage) return undefined;
        return {
          ...initialParams(),
          reviewCursor: endCursor
        };
      }
    };
  });
}
function ReviewSummariesAccumulator(props) {
  CONSOLE.log('Props:', {
    ...props
  });
  const $query = useReviewSummariesAccumulatorQuery(props.prId);
  let locator = page => {
    let results = (reviewsOf(page)?.edges ?? []).map(edge => edge?.node).filter(edge => !!edge);
    return results;
  };
  return [_tmpl$(), solid.createComponent(lib_accumulators_accumulator, {
    query: $query,
    locator: locator,
    get onDidRefetch() {
      return props.onDidRefetch;
    },
    waitTimeMs: lib_helpers.PAGINATION_WAIT_TIME_MS,
    debugName: "A:ReviewSummariesAccumulator",
    children: (error, results, loading) => {
      CONSOLE.log('Accumulator gave us results:', results);
      let summaries = Array.from(results).sort((a, b) => {
        return Number(moment.moment(a.submittedAt, moment.moment.ISO_8601)) - Number(moment.moment(b.submittedAt, moment.moment.ISO_8601));
      });
      CONSOLE.log('Sorted results are:', summaries);
      return props.children({
        error,
        summaries,
        loading
      });
    }
  })];
}

exports.REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST = REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST;
exports.default = ReviewSummariesAccumulator;
