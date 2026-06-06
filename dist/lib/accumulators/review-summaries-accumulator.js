'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index5.js');
var moment = require('../../moment.js');
var lib_controllers_emojiReactionsController = require('../controllers/emoji-reactions-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_utils_console = require('../../console.js');
var lib_accumulators_accumulator = require('./accumulator.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../../index4.js');
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('fs');
require('atom');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
require('../../index3.js');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../atom/octicon.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');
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
function useReviewSummariesAccumulatorQuery(prId) {
  const initialParams = () => ({
    prId,
    reviewCount: lib_gitPromptServer.PAGE_SIZE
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
        } = lastPage.pullRequest.reviews?.pageInfo ?? {};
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
    let results = (page.pullRequest.reviews?.edges ?? []).map(edge => edge?.node).filter(edge => !!edge);
    return results;
  };
  return [_tmpl$(), solid.createComponent(lib_accumulators_accumulator, {
    query: $query,
    locator: locator,
    get onDidRefetch() {
      return props.onDidRefetch;
    },
    waitTimeMs: lib_gitPromptServer.PAGINATION_WAIT_TIME_MS,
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
