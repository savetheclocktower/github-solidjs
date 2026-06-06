'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var index = require('../../index3.js');
var solid = require('../../solid.js');
var lib_models_issueish = require('../models/issueish.js');
var lib_views_reviewsView = require('../../check-suites-accumulator.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_utils_console = require('../../console.js');
var lib_views_issueishListView = require('../views/issueish-list-view.js');
require('../../_commonjsHelpers.js');
require('electron');
require('../../moment.js');
require('url');
require('../../worker-manager.js');
require('atom');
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
require('../../web.js');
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
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');
require('../models/build-status.js');
require('../../index5.js');
require('../hooks/use-github-client.js');
require('../../graphql.web.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('../queries/keys.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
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
require('../containers/commit-detail-container.js');
require('./commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index6.js');
require('../mutations/add-pr-review.js');
require('./emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('./reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../mutations/add-pr-review-comment.js');
require('../mutations/resolve-review-thread.js');
require('../mutations/submit-pr-review.js');
require('../mutations/unresolve-review-thread.js');
require('./pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('../views/actionable-review-view.js');
require('../views/checkout-button.js');
require('../views/time-ago.js');
require('../hooks/use-github-login.js');
require('../containers/aggregated-reviews-container.js');
require('../accumulators/review-summaries-accumulator.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/review-threads-accumulator.js');
require('../accumulators/review-comments-accumulator.js');
require('../containers/comment-positioning-container.js');
require('crypto');
require('whats-my-line');
require('../containers/pr-patch-container.js');
require('../models/patch/filter.js');
require('../views/issue-detail-view.js');
require('./issue-timeline-controller.js');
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
require('../views/accordion.js');
require('../views/query-error-tile.js');

const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[IssueishListController]', {
  enabled: DEBUG
});
// type SearchResult = {
//   number: number;
//   title: string;
//   url: string;
//   author: { login: string; avatarUrl: string };
//   createdAt: string;
//   headRefName: string;
//   repository: GithubRepository;
//   commits: GithubCommitList;
// };
const ISSUEISH_LIST_CONTROLLER_RESULTS = lib_graphql_index.graphql(`
    fragment issueishListController_results on PullRequest {
      number
      title
      url
      author {
        login
        avatarUrl
      }
      createdAt
      headRefName

      repository {
        id
        name
        owner {
          login
        }
      }

      commits(last: 1) {
        nodes {
          commit {
            status {
              contexts {
                id
                state
              }
            }

            ...checkSuitesAccumulator_commit
          }
        }
      }
    }
  `, [lib_views_reviewsView.CHECK_SUITES_ACCUMULATOR_COMMIT]);
function IssueishListController(rawProps) {
  const props = solid.mergeProps({
    results: [],
    total: 0,
    resultFilter: () => true
  }, rawProps);
  CONSOLE.log('Props:', {
    ...props
  });
  const [issueishes, setIssueishes] = solid.createSignal([]);
  solid.createEffect(solid.on(() => props.results, results => {
    let newIssueishes = (results ?? []).map(node => {
      let unmaskedNode = lib_graphql_index.readFragment(ISSUEISH_LIST_CONTROLLER_RESULTS, node);
      return new lib_models_issueish(unmaskedNode);
    }).filter(props.resultFilter);
    CONSOLE.log('Setting issueishes to', newIssueishes);
    setIssueishes(newIssueishes);
  }));
  const openOnGitHub = async url => await index.rendererExports.shell.openExternal(url);
  const showActionsMenu = issueish => {
    const menu = new index.rendererExports.Menu();
    menu.append(new index.rendererExports.MenuItem({
      label: 'See reviews',
      click: () => props.onOpenReviews(issueish)
    }));
    menu.append(new index.rendererExports.MenuItem({
      label: 'Open on GitHub',
      click: () => openOnGitHub(issueish.getGitHubURL())
    }));
  };
  return solid.createComponent(lib_views_issueishListView.default, {
    get title() {
      return props.title;
    },
    get isLoading() {
      return props.isLoading;
    },
    get total() {
      return props.total;
    },
    get issueishes() {
      return issueishes();
    },
    get error() {
      return props.error;
    },
    get needReviewsButton() {
      return props.needReviewsButton;
    },
    get onIssueishClick() {
      return props.onOpenIssueish;
    },
    get onMoreClick() {
      return props.onOpenMore;
    },
    get openReviews() {
      return props.onOpenReviews;
    },
    openOnGitHub: openOnGitHub,
    showActionsMenu: showActionsMenu,
    get emptyComponent() {
      return props.emptyComponent;
    }
  });
}

exports.ISSUEISH_LIST_CONTROLLER_RESULTS = ISSUEISH_LIST_CONTROLLER_RESULTS;
exports.default = IssueishListController;
