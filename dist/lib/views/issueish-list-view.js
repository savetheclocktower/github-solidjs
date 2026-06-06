'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index5.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_views_reviewsView = require('../../check-suites-accumulator.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_utils_console = require('../../console.js');
var lib_views_accordion = require('./accordion.js');
var lib_views_queryErrorTile = require('./query-error-tile.js');
var lib_views_statusDonutChart = require('./status-donut-chart.js');
var lib_views_timeAgo = require('./time-ago.js');
var solid = require('../../solid.js');
require('../../index4.js');
require('../../_commonjsHelpers.js');
require('atom');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../models/build-status.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('electron');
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
require('url');
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
require('../../index3.js');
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
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./loading-view.js');
require('./query-error-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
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
require('../controllers/commit-detail-controller.js');
require('./commit-detail-view.js');
require('../../moment.js');
require('../../index6.js');
require('../mutations/add-pr-review.js');
require('../controllers/emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('./emoji-reactions-view.js');
require('../controllers/reaction-picker-controller.js');
require('./reaction-picker-view.js');
require('../mutations/add-pr-review-comment.js');
require('../mutations/resolve-review-thread.js');
require('../mutations/submit-pr-review.js');
require('../mutations/unresolve-review-thread.js');
require('../controllers/pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('./actionable-review-view.js');
require('./checkout-button.js');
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
require('./issue-detail-view.js');
require('../controllers/issue-timeline-controller.js');
require('./timeline-items/cross-referenced-events-view.js');
require('./timeline-items/crossed-referenced-event-view.js');
require('./timeline-items/issue-comment-view.js');
require('../periodic-refresher.js');
require('./issueish-badge.js');
require('./pr-commits-view.js');
require('./pr-commit-view.js');
require('./pr-status-context-view.js');
require('./reviews-footer-view.js');
require('./donut-chart.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-IssueishList-more><a>More...`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=github-IssueishList-loading>Loading`),
  _tmpl$3 = /*#__PURE__*/web.template(`<button class="btn btn-primary btn-sm github-IssueishList-openReviewsButton">See reviews`),
  _tmpl$4 = /*#__PURE__*/web.template(`<img class="github-IssueishList-item github-IssueishList-item--avatar">`),
  _tmpl$5 = /*#__PURE__*/web.template(`<span class="github-IssueishList-item github-IssueishList-item--title">`),
  _tmpl$6 = /*#__PURE__*/web.template(`<span class="github-IssueishList-item github-IssueishList-item--number">#`);
const DEBUG = true;
new lib_utils_console.Console('[IssueishListView]', {
  enabled: DEBUG
});
function createCheckSuitesInfiniteQuery(issueish) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  return index.useInfiniteQuery(() => ({
    queryKey: lib_queries_keys.KEYS.checkSuites(issueish),
    async queryFn({
      pageParam
    }) {
      let result = await lib_hooks_useGithubClient.gqlQuery(client(), lib_views_reviewsView.CHECK_SUITES_ACCUMULATOR_COMMIT, {
        checkSuiteCount: lib_gitPromptServer.CHECK_SUITE_PAGE_SIZE,
        after: pageParam
      });
      return result;
    },
    getNextPageParam(lastPage) {
      if (!lastPage.checkSuites.pageInfo.hasNextPage) {
        return undefined;
      }
    },
    initialPageParam() {
      return null;
    }
  }));
}
function IssueishListView(props) {
  const openReviews = event => {
    event.stopPropagation();
    props.openReviews(props.issueishes[0]);
  };
  const renderEmptyTile = () => {
    if (props.error) {
      return solid.createComponent(lib_views_queryErrorTile, {
        get error() {
          return props.error;
        }
      });
    }
    if (props.emptyComponent) {
      return props.emptyComponent();
    }
  };
  const renderMoreTile = () => {
    if (!props.onMoreClick) return null;
    return (() => {
      var _el$ = _tmpl$(),
        _el$2 = _el$.firstChild;
      web.addEventListener(_el$2, "click", props.onMoreClick, true);
      return _el$;
    })();
  };
  const renderLoadingTile = () => {
    return _tmpl$2();
  };
  const renderReviewsButton = () => {
    if (!props.needReviewsButton || props.issueishes.length < 1) {
      return null;
    }
    return (() => {
      var _el$4 = _tmpl$3();
      _el$4.$$click = openReviews;
      return _el$4;
    })();
  };
  const showActionsMenu = (event, issueish) => {
    event.preventDefault();
    event.stopPropagation();
    props.showActionsMenu(issueish);
  };
  const renderStatusSummary = statusCounts => {
    let hasNoStatuses = ['success', 'failure', 'pending'].every(kind => {
      return statusCounts[kind] === 0;
    });
    if (hasNoStatuses) {
      return solid.createComponent(lib_atom_octicon, {
        "class": "github-IssueishList-item github-IssueishList-item--status",
        icon: "dash"
      });
    }
    if (statusCounts.success > 0 && statusCounts.failure === 0 && statusCounts.pending === 0) {
      return solid.createComponent(lib_atom_octicon, {
        "class": "github-IssueishList-item github-IssueishList-item--status",
        icon: "check"
      });
    }
    if (statusCounts.success === 0 && statusCounts.failure > 0 && statusCounts.pending === 0) {
      return solid.createComponent(lib_atom_octicon, {
        "class": "github-IssueishList-item github-IssueishList-item--status",
        icon: "x"
      });
    }
    return solid.createComponent(lib_views_statusDonutChart, solid.mergeProps(statusCounts, {
      "class": "github-IssueishList-item github-IssueishList-item--status"
    }));
  };
  return solid.createComponent(lib_views_accordion, {
    get leftTitle() {
      return props.title;
    },
    get isLoading() {
      return props.isLoading;
    },
    get results() {
      return props.issueishes;
    },
    get total() {
      return props.total;
    },
    loadingComponent: renderLoadingTile,
    emptyComponent: renderEmptyTile,
    moreComponent: renderMoreTile,
    reviewsButton: renderReviewsButton,
    get onClickItem() {
      return props.onIssueishClick;
    },
    children: issueish => {
      // CONSOLE.log(
      //   'This is the raw data:',
      //   props.issueishes,
      //   'to go with issueish:',
      //   issueish
      // );
      return [(() => {
        var _el$5 = _tmpl$4();
        solid.createRenderEffect(_p$ => {
          var _v$ = issueish.getAuthorAvatarURL(32),
            _v$2 = issueish.getAuthorLogin(),
            _v$3 = issueish.getAuthorLogin();
          _v$ !== _p$.e && web.setAttribute(_el$5, "src", _p$.e = _v$);
          _v$2 !== _p$.t && web.setAttribute(_el$5, "title", _p$.t = _v$2);
          _v$3 !== _p$.a && web.setAttribute(_el$5, "alt", _p$.a = _v$3);
          return _p$;
        }, {
          e: undefined,
          t: undefined,
          a: undefined
        });
        return _el$5;
      })(), (() => {
        var _el$6 = _tmpl$5();
        web.insert(_el$6, () => issueish.getTitle());
        return _el$6;
      })(), (() => {
        var _el$7 = _tmpl$6();
          _el$7.firstChild;
        web.insert(_el$7, () => issueish.getNumber(), null);
        return _el$7;
      })(), web.memo(() => renderStatusSummary(issueish.getStatusCounts())), solid.createComponent(lib_views_timeAgo, {
        get time() {
          return issueish.getCreatedAt();
        },
        displayStyle: "short",
        "class": "github-IssueishList-item github-IssueishList-item--age"
      }), solid.createComponent(lib_atom_octicon, {
        icon: "ellipses",
        "class": "github-IssueishList-item github-IssueishList-item--menu",
        onClick: event => showActionsMenu(event, issueish)
      })];
    }
  });
}
web.delegateEvents(["click"]);

exports.createCheckSuitesInfiniteQuery = createCheckSuitesInfiniteQuery;
exports.default = IssueishListView;
