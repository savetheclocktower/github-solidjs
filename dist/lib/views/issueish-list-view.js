'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index3.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_accumulators_checkSuitesAccumulator = require('../accumulators/check-suites-accumulator.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_utils_console = require('../../console.js');
var lib_views_accordion = require('./accordion.js');
var lib_views_queryErrorTile = require('./query-error-tile.js');
var lib_views_statusDonutChart = require('./status-donut-chart.js');
var lib_views_timeAgo = require('./time-ago.js');
var solid = require('../../solid.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('atom');
require('../graphql/index.js');
require('../../graphql.web.js');
require('./check-run-view.js');
require('../models/build-status.js');
require('./github-dotcom-markdown.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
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
require('../../file-patch-pane-item.js');
require('../../base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('./query-error-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('./issueish-link.js');
require('electron');
require('../items/issueish-detail-item.js');
require('./check-suite-view.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/check-runs-accumulator.js');
require('./donut-chart.js');
require('../../moment.js');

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
      let result = await lib_hooks_useGithubClient.gqlQuery(client(), lib_accumulators_checkSuitesAccumulator.CHECK_SUITES_ACCUMULATOR_COMMIT, {
        checkSuiteCount: lib_helpers.CHECK_SUITE_PAGE_SIZE,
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
