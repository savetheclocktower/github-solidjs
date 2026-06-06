'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index5.js');
var atom = require('atom');
var solid = require('../../solid.js');
var lib_controllers_prCheckoutController = require('../controllers/pr-checkout-controller.js');
var lib_accumulators_reviewSummariesAccumulator = require('../accumulators/review-summaries-accumulator.js');
var lib_accumulators_reviewThreadsAccumulator = require('../accumulators/review-threads-accumulator.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_utils_console = require('../../console.js');
require('../models/enableable-operation.js');
require('../../moment.js');
require('../../_commonjsHelpers.js');
require('../controllers/emoji-reactions-controller.js');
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
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/review-comments-accumulator.js');
require('../../graphql.web.js');

var _tmpl$ = /*#__PURE__*/web.template(`<p>ARC: is PR`),
  _tmpl$2 = /*#__PURE__*/web.template(`<p>Loading…`);
const DEBUG = false;
const CONSOLE = new lib_utils_console.Console('[AggregatedReviewsContainer]', {
  enabled: DEBUG
});
const AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST = lib_graphql_index.graphql(`
    fragment aggregatedReviewsContainer_pullRequest on PullRequest {
      id
      url
      ...reviewSummariesAccumulator_pullRequest
      ...reviewThreadsAccumulator_pullRequest
    }
  `, [lib_accumulators_reviewSummariesAccumulator.REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST, lib_accumulators_reviewThreadsAccumulator.REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST]);
const QUERY = lib_graphql_index.graphql(`
    query aggregatedReviewsContainerRefetchQuery(
      $prId: ID!
      $reviewCount: Int!
      $reviewCursor: String
      $threadCount: Int!
      $threadCursor: String
      $commentCount: Int!
      $commentCursor: String
    ) {
      pullRequest: node(id: $prId) {
        ...prCheckoutController_pullRequest
        ...aggregatedReviewsContainer_pullRequest
      }
    }
  `, [lib_controllers_prCheckoutController.PR_CHECKOUT_CONTROLLER_PULL_REQUEST, AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST]);
function useAggregatedReviewsContainerQuery(prId, enabled) {
  const variables = () => ({
    prId,
    reviewCount: lib_gitPromptServer.PAGE_SIZE,
    threadCount: lib_gitPromptServer.PAGE_SIZE,
    commentCount: lib_gitPromptServer.PAGE_SIZE
  });
  const client = lib_hooks_useGithubClient.useGithubClient();
  return index.useQuery(() => {
    return {
      queryKey: lib_queries_keys.KEYS.aggregatedReviewsContainer(prId),
      async queryFn() {
        return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, variables());
      },
      enabled: enabled()
    };
  });
}
function AggregatedReviewsContainer(props) {
  // We can either fetch our own PR or have it supplied by a parent.
  let enabled = () => !props.pullRequest;
  const $query = useAggregatedReviewsContainerQuery(props.prId, enabled);
  let pullRequest = () => {
    if (props.pullRequest) {
      return lib_graphql_index.readFragment(AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST, props.pullRequest);
    }
    if ($query.isSuccess && !$query.isPending) {
      if ($query.data.pullRequest?.__typename !== 'PullRequest') {
        return null;
      }
      return lib_graphql_index.readFragment(AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST, $query.data.pullRequest);
    }
    return null;
  };
  let emitter = new atom.Emitter();
  const refetch = () => $query.refetch().then(() => emitter.emit('did-refetch'));
  const onDidRefetch = callback => {
    return emitter.on('did-refetch', callback);
  };
  solid.createEffect(() => {
    let pr = pullRequest();
    if (pr) {
      CONSOLE.log('Got PR data:', pr);
    }
  });
  return solid.createComponent(solid.Switch, {
    get fallback() {
      return _tmpl$2();
    },
    get children() {
      return solid.createComponent(solid.Match, {
        get when() {
          return pullRequest();
        },
        get children() {
          return [_tmpl$(), solid.createComponent(lib_accumulators_reviewSummariesAccumulator.default, {
            onDidRefetch: onDidRefetch,
            get pullRequest() {
              return pullRequest();
            },
            get prId() {
              return pullRequest().id;
            },
            children: ({
              error: summaryError,
              summaries,
              loading: summariesLoading
            }) => {
              CONSOLE.log('Accumulating summaries:', summaries);
              return solid.createComponent(lib_accumulators_reviewThreadsAccumulator.default, {
                onDidRefetch: onDidRefetch,
                get pullRequest() {
                  return pullRequest();
                },
                get url() {
                  return pullRequest().url;
                },
                children: payload => {
                  CONSOLE.log('Accumulating threads:', payload.commentThreads);
                  let errors = [];
                  let result = {
                    errors,
                    summaries,
                    commentThreads: payload.commentThreads,
                    loading: payload.loading || summariesLoading,
                    refetch
                  };
                  if (summaryError) {
                    result.errors.push(summaryError);
                  }
                  result.errors.push(...payload.errors);
                  return props.children(result);
                }
              });
            }
          })];
        }
      });
    }
  });
}

exports.AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST = AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST;
exports.default = AggregatedReviewsContainer;
