'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../../web.js');
var solid = require('../../../solid.js');
var lib_graphql_index = require('../../graphql/index.js');
var lib_helpers = require('../../../helpers.js');
var lib_models_reviewState = require('../../models/review-state.js');
var lib_views_githubDotcomMarkdown = require('../github-dotcom-markdown.js');
var lib_views_timeAgo = require('../time-ago.js');
require('../../../graphql.web.js');
require('atom');
require('../../../index.js');
require('../../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../items/changed-file-item.js');
require('../../atom/uri-pattern.js');
require('url');
require('../../package-config.js');
require('../../items/file-patch-pane-item.js');
require('../../atom/base-pane-item.js');
require('../../../event-kit.js');
require('../../models/author.js');
require('../../../index2.js');
require('../../atom/commands.js');
require('../../atom-environment.js');
require('../../items/issueish-tooltip-item.js');
require('../../../index3.js');
require('../../containers/issueish-tooltip-container.js');
require('../../atom/octicon.js');
require('../../hooks/use-github-client.js');
require('../../../console.js');
require('../query-error-view.js');
require('../error-view.js');
require('../github-login-view.js');
require('../../shared/keytar-strategy.js');
require('child_process');
require('../offline-view.js');
require('../../queries/keys.js');
require('../../items/user-mention-tooltip-item.js');
require('../issueish-link.js');
require('electron');
require('../../items/issueish-detail-item.js');
require('../../../moment.js');

var _tmpl$ = /*#__PURE__*/web.template(`<a href=#>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class="issue timeline-item"><div class=info-row><span></span><img class=author-avatar><span class=comment-message-header> <!> `),
  _tmpl$3 = /*#__PURE__*/web.template(`<code>`);
const PULL_REQUEST_REVIEW_VIEW_ITEM = lib_graphql_index.graphql(`
  fragment pullRequestReviewView_item on PullRequestReview {
    author {
      login
      avatarUrl
    }
    state
    bodyHTML
    submittedAt
    comments(first: 1) {
      totalCount
      nodes {
        path
        bodyHTML
      }
    }
  }
`);
/**
 * A glimpse of a review in the timeline: who, what verdict, how many comments.
 * The review itself is read in the Reviews tab.
 */
function PullRequestReviewView(props) {
  const author = () => props.item.author ?? lib_helpers.GHOST_USER;
  const decision = () => lib_models_reviewState.iconAndCopyForReviewState(props.item.state);
  const commentCount = () => props.item.comments.totalCount;
  // A review with no summary is usually a single line comment; show that
  // comment instead, so the timeline item isn't empty.
  const onlyComment = () => {
    const {
      bodyHTML,
      comments
    } = props.item;
    return !bodyHTML && comments.totalCount === 1 ? comments.nodes?.[0] ?? null : null;
  };
  return (() => {
    var _el$ = _tmpl$2(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$4.nextSibling,
      _el$6 = _el$5.firstChild,
      _el$9 = _el$6.nextSibling;
      _el$9.nextSibling;
    web.insert(_el$5, () => author().login, _el$6);
    web.insert(_el$5, () => decision().copy || 'reviewed', _el$9);
    web.insert(_el$5, solid.createComponent(solid.Show, {
      get when() {
        return onlyComment();
      },
      children: comment => [' on ', (() => {
        var _el$0 = _tmpl$3();
        web.insert(_el$0, () => comment().path);
        return _el$0;
      })()]
    }), _el$9);
    web.insert(_el$5, solid.createComponent(solid.Show, {
      get when() {
        return commentCount() > 0;
      },
      get children() {
        return [' · ', (() => {
          var _el$7 = _tmpl$();
          _el$7.$$click = event => {
            event.preventDefault();
            props.openReviews();
          };
          web.insert(_el$7, () => lib_helpers.pluralize(commentCount(), 'comment', 'comments'));
          return _el$7;
        })()];
      }
    }), _el$9);
    web.insert(_el$5, solid.createComponent(solid.Show, {
      get when() {
        return props.item.submittedAt;
      },
      children: time => solid.createComponent(lib_views_timeAgo, {
        get time() {
          return time();
        },
        displayStyle: "long"
      })
    }), null);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return props.item.bodyHTML;
      },
      get fallback() {
        return solid.createComponent(solid.Show, {
          get when() {
            return onlyComment();
          },
          children: comment => solid.createComponent(lib_views_githubDotcomMarkdown.GithubDotcomMarkdown, {
            get html() {
              return comment().bodyHTML;
            },
            get switchToIssueish() {
              return props.switchToIssueish;
            }
          })
        });
      },
      get children() {
        return solid.createComponent(lib_views_githubDotcomMarkdown.GithubDotcomMarkdown, {
          get html() {
            return props.item.bodyHTML;
          },
          get switchToIssueish() {
            return props.switchToIssueish;
          }
        });
      }
    }), null);
    solid.createRenderEffect(_p$ => {
      var _v$ = `pre-timeline-item-icon icon ${decision().icon || 'icon-eye'}`,
        _v$2 = author().avatarUrl,
        _v$3 = author().login,
        _v$4 = author().login;
      _v$ !== _p$.e && web.className(_el$3, _p$.e = _v$);
      _v$2 !== _p$.t && web.setAttribute(_el$4, "src", _p$.t = _v$2);
      _v$3 !== _p$.a && web.setAttribute(_el$4, "alt", _p$.a = _v$3);
      _v$4 !== _p$.o && web.setAttribute(_el$4, "title", _p$.o = _v$4);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined,
      o: undefined
    });
    return _el$;
  })();
}
web.delegateEvents(["click"]);

exports.PULL_REQUEST_REVIEW_VIEW_ITEM = PULL_REQUEST_REVIEW_VIEW_ITEM;
exports.default = PullRequestReviewView;
