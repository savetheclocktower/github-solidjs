'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../../web.js');
var solid = require('../../../solid.js');
var lib_atom_octicon = require('../../atom/octicon.js');
var lib_graphql_index = require('../../graphql/index.js');
var lib_helpers = require('../../../helpers.js');
var lib_views_githubDotcomMarkdown = require('../github-dotcom-markdown.js');
var lib_views_timeAgo = require('../time-ago.js');
require('../../../index2.js');
require('../../../_commonjsHelpers.js');
require('../../../graphql.web.js');
require('atom');
require('../../../index.js');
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
require('../../../package-json.js');
require('../../items/file-patch-pane-item.js');
require('../../atom/base-pane-item.js');
require('../../../event-kit.js');
require('../../models/author.js');
require('../../atom/commands.js');
require('../../atom-environment.js');
require('../../items/issueish-tooltip-item.js');
require('../../../index3.js');
require('../../containers/issueish-tooltip-container.js');
require('../../../use-github-client.js');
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
require('../../items/issueish-detail-item.js');
require('../../../moment.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=issue><div class=info-row><img class=author-avatar><span class=comment-message-header>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<span>on <code></code> `);
const COMMIT_COMMENT_VIEW_ITEM = lib_graphql_index.graphql(`
  fragment commitCommentView_item on CommitComment {
    author {
      login
      avatarUrl
    }
    commit {
      oid
    }
    bodyHTML
    createdAt
    path
    position
  }
`);
/** One comment on a commit (as opposed to on the pull request itself). */
function CommitCommentView(props) {
  const author = () => props.item.author ?? lib_helpers.GHOST_USER;
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling;
    web.insert(_el$2, solid.createComponent(solid.Show, {
      get when() {
        return !props.isReply;
      },
      get children() {
        return solid.createComponent(lib_atom_octicon, {
          "class": "pre-timeline-item-icon",
          icon: "comment"
        });
      }
    }), _el$3);
    web.insert(_el$4, solid.createComponent(solid.Show, {
      get when() {
        return !props.isReply;
      },
      get fallback() {
        return [web.memo(() => author().login), " replied", ' ', solid.createComponent(lib_views_timeAgo, {
          get time() {
            return props.item.createdAt;
          },
          displayStyle: "long"
        })];
      },
      get children() {
        return [web.memo(() => author().login), " commented", ' ', solid.createComponent(solid.Show, {
          get when() {
            return props.item.path;
          },
          children: path => (() => {
            var _el$5 = _tmpl$2(),
              _el$6 = _el$5.firstChild,
              _el$7 = _el$6.nextSibling;
            web.insert(_el$7, path);
            return _el$5;
          })()
        }), "in ", web.memo(() => props.item.commit?.oid.slice(0, 7) ?? 'a commit'), ' ', solid.createComponent(lib_views_timeAgo, {
          get time() {
            return props.item.createdAt;
          },
          displayStyle: "long"
        })];
      }
    }));
    web.insert(_el$, solid.createComponent(lib_views_githubDotcomMarkdown.GithubDotcomMarkdown, {
      get html() {
        return props.item.bodyHTML;
      },
      get switchToIssueish() {
        return props.switchToIssueish;
      }
    }), null);
    solid.createRenderEffect(_p$ => {
      var _v$ = author().avatarUrl,
        _v$2 = author().login,
        _v$3 = author().login;
      _v$ !== _p$.e && web.setAttribute(_el$3, "src", _p$.e = _v$);
      _v$2 !== _p$.t && web.setAttribute(_el$3, "alt", _p$.t = _v$2);
      _v$3 !== _p$.a && web.setAttribute(_el$3, "title", _p$.a = _v$3);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined
    });
    return _el$;
  })();
}

exports.COMMIT_COMMENT_VIEW_ITEM = COMMIT_COMMENT_VIEW_ITEM;
exports.default = CommitCommentView;
