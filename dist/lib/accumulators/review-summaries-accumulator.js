'use strict';

var index = require('../../index3.js');
var moment = require('../../moment.js');
var solid = require('../../solid.js');
var lib_controllers_emojiReactionsController = require('../controllers/emoji-reactions-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_accumulators_accumulator = require('./accumulator.js');
require('../../_commonjsHelpers.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../../web.js');
require('../../index2.js');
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
/**
 * All of a pull request's reviews, oldest first, fetched page by page until
 * there are no more. Keyed under `KEYS.reviewAll(prId)`, so review mutations
 * refetch it.
 */
function useReviewSummaries(prId) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const firstPage = () => ({
    prId: prId(),
    reviewCount: lib_helpers.PAGE_SIZE
  });
  const $query = index.useInfiniteQuery(() => ({
    queryKey: lib_queries_keys.KEYS.reviewSummaries(prId()),
    queryFn: ({
      pageParam
    }) => lib_hooks_useGithubClient.gqlQuery(client(), QUERY, pageParam),
    initialPageParam: firstPage(),
    getNextPageParam(lastPage) {
      const {
        hasNextPage,
        endCursor
      } = reviewsOf(lastPage)?.pageInfo ?? {};
      if (!hasNextPage) return undefined;
      return {
        ...firstPage(),
        reviewCursor: endCursor
      };
    }
  }));
  const reviews = lib_accumulators_accumulator.useAccumulatedPages($query, page => (reviewsOf(page)?.edges ?? []).map(edge => edge?.node).filter(node => !!node), lib_helpers.PAGINATION_WAIT_TIME_MS);
  const summaries = solid.createMemo(() => [...reviews()].sort((a, b) => Number(moment.moment(a.submittedAt, moment.moment.ISO_8601)) - Number(moment.moment(b.submittedAt, moment.moment.ISO_8601))));
  return {
    summaries,
    error: () => $query.error ?? null,
    /** True until every page has arrived. */
    loading: () => $query.isPending || $query.hasNextPage
  };
}

exports.REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST = REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST;
exports.useReviewSummaries = useReviewSummaries;
