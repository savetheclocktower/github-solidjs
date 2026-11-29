'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_controllers_emojiReactionsController = require('../controllers/emoji-reactions-controller.js');
var lib_controllers_issueTimelineController = require('../controllers/issue-timeline-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_periodicRefresher = require('../periodic-refresher.js');
var lib_views_githubDotcomMarkdown = require('./github-dotcom-markdown.js');
var lib_views_issueishBadge = require('./issueish-badge.js');
var lib_views_issueishTimelineView = require('./issueish-timeline-view.js');
var lib_views_queryErrorView = require('./query-error-view.js');
require('../../_commonjsHelpers.js');
require('../mutations/add-reaction.js');
require('../../index3.js');
require('../../use-github-client.js');
require('../../graphql.web.js');
require('../../console.js');
require('../mutations/remove-reaction.js');
require('./emoji-reactions-view.js');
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
require('./reaction-picker-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('./offline-view.js');
require('../queries/keys.js');
require('./timeline-items/cross-referenced-events-view.js');
require('./time-ago.js');
require('../../moment.js');
require('./timeline-items/cross-referenced-event-view.js');
require('./issueish-link.js');
require('../items/issueish-detail-item.js');
require('./timeline-items/issue-comment-view.js');
require('../atom/commands.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('./timeline-items/commit-comment-thread-view.js');
require('./timeline-items/commit-comment-view.js');
require('./timeline-items/commits-view.js');
require('./timeline-items/commit-view.js');
require('./timeline-items/head-ref-force-pushed-event-view.js');
require('./timeline-items/merged-event-view.js');
require('./timeline-items/pull-request-review-view.js');
require('../models/review-state.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class="github-IssueishDetailView native-key-bindings"><div class=github-IssueishDetailView-container><header class=github-IssueishDetailView-header><div class=github-IssueishDetailView-headerColumn><a class=github-IssueishDetailView-avatar><img class=github-IssueishDetailView-avatarImage></a></div><div class="github-IssueishDetailView-headerColumn is-flexible"><div class="github-IssueishDetailView-headerRow is-fullwidth"><a class=github-IssueishDetailView-title></a></div><div class=github-IssueishDetailView-headerRow><a class=github-IssueishDetailView-headerLink title="open on GitHub.com"></a></div></div></header><div class=github-IssueishDetailView-issueBody></div><footer class=github-IssueishDetailView-footer><a class="github-IssueishDetailView-footerLink icon icon-mark-github">`);
const ISSUE_DETAIL_VIEW_REPOSITORY = lib_graphql_index.graphql(`
  fragment issueDetailView_repository on Repository {
    __typename
    id
    name
    owner {
      login
    }
  }
`);
const ISSUE_DETAIL_VIEW_ISSUE = lib_graphql_index.graphql(`
    fragment issueDetailView_issue on Issue {
      id
      __typename
      url
      state
      number
      title
      bodyHTML
      author {
        login
        avatarUrl
        url
      }

      ...issueTimelineController_issue
      ...emojiReactionsController_reactable
    }
  `, [lib_controllers_issueTimelineController.ISSUE_TIMELINE_CONTROLLER_ISSUE, lib_controllers_emojiReactionsController.EMOJI_REACTIONS_CONTROLLER_REACTABLE]);
/** The detail view for a GitHub issue. Pull requests have their own view. */
function IssueDetailView(props) {
  const reportQueryError = lib_views_queryErrorView.useReportQueryError();
  // `node` returns null if the issue is gone or inaccessible. Fall back to the
  // props so a failed refresh keeps showing the last data we had.
  const repo = () => lib_graphql_index.readFragment(ISSUE_DETAIL_VIEW_REPOSITORY, props.repository);
  const issue = () => lib_graphql_index.readFragment(ISSUE_DETAIL_VIEW_ISSUE, props.issue);
  const author = () => issue().author ?? lib_helpers.GHOST_USER;
  const issueRef = () => `${repo().owner.login}/${repo().name}#${issue().number}`;
  // Ignore a refresh requested while one is still running.
  const refresh = () => {
    if (props.isRefreshing) return Promise.resolve();
    return props.refresh().catch(err => {
      reportQueryError('Unable to refresh issue details', err);
    });
  };
  // Auto-refresh is disabled until timeline pagination is handled, so this is
  // only used for manual refreshes. Don't call `start()`.
  const refresher = new lib_periodicRefresher(IssueDetailView, {
    interval: () => 5 * 60 * 1000,
    getCurrentId: () => issue().id,
    refresh,
    minimumIntervalPerId: 2 * 60 * 1000
  });
  solid.onCleanup(() => refresher.destroy());
  const timeline = lib_controllers_issueTimelineController.useIssueTimeline(() => issue().url);
  const handleRefreshClick = event => {
    event.preventDefault();
    refresher.refreshNow(true);
  };
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.firstChild,
      _el$5 = _el$4.firstChild,
      _el$6 = _el$5.firstChild,
      _el$7 = _el$4.nextSibling,
      _el$8 = _el$7.firstChild,
      _el$9 = _el$8.firstChild,
      _el$0 = _el$8.nextSibling,
      _el$1 = _el$0.firstChild,
      _el$10 = _el$3.nextSibling,
      _el$11 = _el$10.nextSibling,
      _el$12 = _el$11.firstChild;
    web.insert(_el$9, () => issue().title);
    web.insert(_el$0, solid.createComponent(lib_views_issueishBadge, {
      "class": "github-IssueishDetailView-headerBadge",
      get type() {
        return issue().__typename;
      },
      get state() {
        return issue().state;
      }
    }), _el$1);
    web.insert(_el$0, solid.createComponent(lib_atom_octicon, {
      icon: "repo-sync",
      get ["class"]() {
        return index.cx('github-IssueishDetailView-headerRefreshButton', {
          refreshing: props.isRefreshing
        });
      },
      onClick: handleRefreshClick
    }), _el$1);
    web.insert(_el$1, issueRef);
    web.insert(_el$10, solid.createComponent(lib_views_githubDotcomMarkdown.GithubDotcomMarkdown, {
      get html() {
        return issue().bodyHTML || '<em>No description provided.</em>';
      },
      get switchToIssueish() {
        return props.switchToIssueish;
      }
    }), null);
    web.insert(_el$10, solid.createComponent(lib_controllers_emojiReactionsController.default, {
      get reactable() {
        return issue();
      }
    }), null);
    web.insert(_el$10, solid.createComponent(solid.Show, {
      get when() {
        return timeline.isLoaded();
      },
      get children() {
        return solid.createComponent(lib_views_issueishTimelineView, {
          get edges() {
            return timeline.edges();
          },
          issueish: null,
          get hasMore() {
            return timeline.hasMore();
          },
          get isLoadingMore() {
            return timeline.isLoadingMore();
          },
          get loadMore() {
            return timeline.loadMore;
          },
          get switchToIssueish() {
            return props.switchToIssueish;
          }
        });
      }
    }), null);
    web.insert(_el$12, issueRef);
    solid.createRenderEffect(_p$ => {
      var _v$ = author().url,
        _v$2 = author().avatarUrl,
        _v$3 = author().login,
        _v$4 = author().login,
        _v$5 = issue().url,
        _v$6 = issue().url,
        _v$7 = issue().url;
      _v$ !== _p$.e && web.setAttribute(_el$5, "href", _p$.e = _v$);
      _v$2 !== _p$.t && web.setAttribute(_el$6, "src", _p$.t = _v$2);
      _v$3 !== _p$.a && web.setAttribute(_el$6, "title", _p$.a = _v$3);
      _v$4 !== _p$.o && web.setAttribute(_el$6, "alt", _p$.o = _v$4);
      _v$5 !== _p$.i && web.setAttribute(_el$9, "href", _p$.i = _v$5);
      _v$6 !== _p$.n && web.setAttribute(_el$1, "href", _p$.n = _v$6);
      _v$7 !== _p$.s && web.setAttribute(_el$12, "href", _p$.s = _v$7);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined,
      o: undefined,
      i: undefined,
      n: undefined,
      s: undefined
    });
    return _el$;
  })();
}

exports.ISSUE_DETAIL_VIEW_ISSUE = ISSUE_DETAIL_VIEW_ISSUE;
exports.ISSUE_DETAIL_VIEW_REPOSITORY = ISSUE_DETAIL_VIEW_REPOSITORY;
exports.default = IssueDetailView;
