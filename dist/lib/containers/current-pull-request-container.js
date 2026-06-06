'use strict';

var index = require('../../index5.js');
var solid = require('../../solid.js');
var lib_controllers_issueishListController = require('../controllers/issueish-list-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_utils_console = require('../../console.js');
var lib_views_createPullRequestTile = require('../views/create-pull-request-tile.js');
var lib_views_queryErrorView = require('../views/query-error-view.js');
require('../../index3.js');
require('../../_commonjsHelpers.js');
require('electron');
require('../models/issueish.js');
require('../../moment.js');
require('url');
require('../models/build-status.js');
require('../../check-suites-accumulator.js');
require('../../web.js');
require('atom');
require('../atom/octicon.js');
require('../../index4.js');
require('../items/issueish-tooltip-item.js');
require('./issueish-tooltip-container.js');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
require('child_process');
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
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');
require('../../graphql.web.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('../items/user-mention-tooltip-item.js');
require('./user-mention-tooltip-container.js');
require('../models/repository.js');
require('../action-pipeline.js');
require('../models/repository-states/loading.js');
require('../models/repository-states/loading-guess.js');
require('../models/repository-states/absent.js');
require('../models/repository-states/absent-guess.js');
require('../models/repository-states/cloning.js');
require('../models/repository-states/destroyed.js');
require('../models/repository-states/empty.js');
require('../models/repository-states/initializing.js');
require('../models/repository-states/present.js');
require('../models/discard-history.js');
require('../models/discard-history-stores.js');
require('../models/workspace-change-observer.js');
require('../models/event-logger.js');
require('../models/repository-states/too-large.js');
require('../items/commit-detail-item.js');
require('./commit-detail-container.js');
require('../controllers/commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index6.js');
require('../mutations/add-pr-review.js');
require('../controllers/emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../mutations/add-pr-review-comment.js');
require('../mutations/resolve-review-thread.js');
require('../mutations/submit-pr-review.js');
require('../mutations/unresolve-review-thread.js');
require('../controllers/pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('../views/actionable-review-view.js');
require('../views/checkout-button.js');
require('../views/time-ago.js');
require('../hooks/use-github-login.js');
require('./aggregated-reviews-container.js');
require('../accumulators/review-summaries-accumulator.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/review-threads-accumulator.js');
require('../accumulators/review-comments-accumulator.js');
require('./comment-positioning-container.js');
require('crypto');
require('whats-my-line');
require('./pr-patch-container.js');
require('../models/patch/filter.js');
require('../views/issue-detail-view.js');
require('../controllers/issue-timeline-controller.js');
require('../views/timeline-items/cross-referenced-events-view.js');
require('../views/timeline-items/crossed-referenced-event-view.js');
require('../views/timeline-items/issue-comment-view.js');
require('../periodic-refresher.js');
require('../views/issueish-badge.js');
require('../views/pr-commits-view.js');
require('../views/pr-commit-view.js');
require('../views/pr-status-context-view.js');
require('../views/status-donut-chart.js');
require('../views/donut-chart.js');
require('../views/reviews-footer-view.js');
require('../views/issueish-list-view.js');
require('../views/accordion.js');
require('../views/query-error-tile.js');

const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[CurrentPullRequestContainer]', {
  enabled: DEBUG
});
const QUERY = lib_graphql_index.graphql(`
    query currentPullRequestContainerQuery(
      $headOwner: String!
      $headName: String!
      $headRef: String!
      $first: Int!
      $checkSuiteCount: Int!
      $checkSuiteCursor: String
      $checkRunCount: Int!
      $checkRunCursor: String
    ) {
      repository(owner: $headOwner, name: $headName) {
        ref(qualifiedName: $headRef) {
          associatedPullRequests(first: $first, states: [OPEN]) {
            totalCount
            nodes {
              ...issueishListController_results
            }
          }
        }
      }
    }
  `, [lib_controllers_issueishListController.ISSUEISH_LIST_CONTROLLER_RESULTS]);
function createCurrentPullRequestContainerQuery(variables) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  CONSOLE.log('createCurrentPullRequestContainerQuery using client:', client(), performance.now());
  // UGH. Should be paginated? Let's start with non-paginated and progress from
  // there.
  return index.useQuery(() => {
    let vars = variables() ?? {};
    let {
      headOwner,
      headName,
      headRef,
      first
    } = vars;
    return {
      queryKey: lib_queries_keys.KEYS.currentPullRequestContainer(headOwner, headName, headRef, first),
      async queryFn() {
        let vars = variables();
        CONSOLE.log('Requesting with variables:', vars);
        let response = await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, vars);
        CONSOLE.log('Response:', response);
        let result = response.repository?.ref?.associatedPullRequests;
        if (!result) {
          throw new lib_views_queryErrorView.UnknownQueryError('No such pull requests');
        }
        return result; //as QueryResult;
      },
      enabled: variables() !== null
    };
  });
}
function CurrentPullRequestContainer(rawProps) {
  const props = solid.mergeProps({
    limit: 5
  }, rawProps);
  CONSOLE.log('Props:', {
    ...props
  });
  const queryVariables = solid.createMemo(() => {
    const head = props.branches.getHeadBranch();
    if (!head.isPresent()) {
      CONSOLE.error('queryVariables = null because head is present?', head.isPresent());
      return null;
    }
    const push = head.getPush();
    if (!push.isPresent() || !push.isRemoteTracking()) {
      CONSOLE.error('queryVariables = null because push is present?', push.isPresent(), 'and is remote tracking?', push.isRemoteTracking());
      return null;
    }
    const pushRemote = props.remotes.withName(push.getRemoteName());
    if (!pushRemote.isPresent() || !pushRemote.isGithubRepo()) {
      CONSOLE.error('queryVariables = null because remote is present?', pushRemote.isPresent(), 'and is GitHub repo?', !pushRemote.isGithubRepo());
      return null;
    }
    return {
      headOwner: pushRemote.getOwner(),
      headName: pushRemote.getRepo(),
      headRef: push.getRemoteRef(),
      first: props.limit,
      checkSuiteCount: lib_gitPromptServer.CHECK_SUITE_PAGE_SIZE,
      checkSuiteCursor: null,
      checkRunCount: lib_gitPromptServer.CHECK_RUN_PAGE_SIZE,
      checkRunCursor: null
    };
  });
  const $query = createCurrentPullRequestContainerQuery(queryVariables);
  const renderEmptyTile = () => {
    return solid.createComponent(lib_views_createPullRequestTile, {
      get repository() {
        return props.repository;
      },
      get remote() {
        return props.remote;
      },
      get branches() {
        return props.branches;
      },
      get aheadCount() {
        return props.aheadCount;
      },
      get pushInProgress() {
        return props.pushInProgress;
      },
      get onCreatePr() {
        return props.onCreatePr;
      }
    });
  };
  const controllerProps = () => ({
    title: 'Checked out pull request',
    onOpenIssueish: props.onOpenIssueish,
    onOpenReviews: props.onOpenReviews,
    emptyComponent: renderEmptyTile,
    needReviewsButton: true
  });
  const listControllerResults = () => {
    return ($query.data?.nodes ?? []).filter(node => !!node);
  };
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return $query.isError;
        },
        get children() {
          return solid.createComponent(lib_controllers_issueishListController.default, solid.mergeProps({
            isLoading: false,
            get error() {
              return $query.error;
            }
          }, controllerProps));
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return !props.repository || !props.repository.ref;
        },
        get children() {
          return solid.createComponent(lib_controllers_issueishListController.default, solid.mergeProps({
            isLoading: false
          }, controllerProps));
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $query.isSuccess;
        },
        get children() {
          return solid.createComponent(lib_controllers_issueishListController.default, solid.mergeProps({
            get total() {
              return $query.data.totalCount;
            },
            get results() {
              return listControllerResults();
            },
            isLoading: false,
            get endpoint() {
              return props.endpoint;
            },
            resultFilter: issueish => issueish.getHeadRepositoryID() === props.repository.id
          }, controllerProps));
        }
      })];
    }
  });
}

module.exports = CurrentPullRequestContainer;
