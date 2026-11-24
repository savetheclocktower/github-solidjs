'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../../web.js');
var lib_atom_octicon = require('../../atom/octicon.js');
var lib_graphql_index = require('../../graphql/index.js');
var lib_helpers = require('../../../helpers.js');
var lib_views_githubDotcomMarkdown = require('../github-dotcom-markdown.js');
var lib_views_timeAgo = require('../time-ago.js');
var solid = require('../../../solid.js');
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
require('../../items/file-patch-pane-item.js');
require('../../atom/base-pane-item.js');
require('../../../event-kit.js');
require('../../models/author.js');
require('../../atom/commands.js');
require('../../atom-environment.js');
require('../../items/issueish-tooltip-item.js');
require('../../../index3.js');
require('../../containers/issueish-tooltip-container.js');
require('../../hooks/use-github-client.js');
require('../../../console.js');
require('../query-error-view.js');
require('../error-view.js');
require('../github-login-view.js');
require('../../shared/keytar-strategy.js');
require('child_process');
require('../../queries/keys.js');
require('../../items/user-mention-tooltip-item.js');
require('../../containers/user-mention-tooltip-container.js');
require('../issueish-link.js');
require('electron');
require('../../items/issueish-detail-item.js');
require('../../../moment.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class="issue timeline-item"><div class=info-row><img class=author-avatar><span class=comment-message-header> commented <a>`);
const ISSUE_COMMENT_VIEW_ITEM = lib_graphql_index.graphql(`
  fragment issueCommentView_item on IssueComment {
    author {
      avatarUrl
      login
    }
    bodyHTML
    createdAt
    url
  }
`);
/** A comment on the issue or pull request's conversation. */
function IssueCommentView(props) {
  const author = () => props.item.author ?? lib_helpers.GHOST_USER;
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$4.firstChild,
      _el$7 = _el$5.nextSibling;
    web.insert(_el$2, solid.createComponent(lib_atom_octicon, {
      "class": "pre-timeline-item-icon",
      icon: "comment"
    }), _el$3);
    web.insert(_el$4, () => author().login, _el$5);
    web.insert(_el$7, solid.createComponent(lib_views_timeAgo, {
      get time() {
        return props.item.createdAt;
      },
      displayStyle: "long"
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
        _v$3 = author().login,
        _v$4 = props.item.url;
      _v$ !== _p$.e && web.setAttribute(_el$3, "src", _p$.e = _v$);
      _v$2 !== _p$.t && web.setAttribute(_el$3, "alt", _p$.t = _v$2);
      _v$3 !== _p$.a && web.setAttribute(_el$3, "title", _p$.a = _v$3);
      _v$4 !== _p$.o && web.setAttribute(_el$7, "href", _p$.o = _v$4);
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

exports.ISSUE_COMMENT_VIEW_ITEM = ISSUE_COMMENT_VIEW_ITEM;
exports.default = IssueCommentView;
