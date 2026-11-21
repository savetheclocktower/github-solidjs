'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_helpers = require('../../helpers.js');
var lib_views_actionableReviewView = require('./actionable-review-view.js');
var lib_views_githubDotcomMarkdown = require('./github-dotcom-markdown.js');
var lib_views_timeAgo = require('./time-ago.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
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
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('@electron/remote');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');
require('../items/issueish-tooltip-item.js');
require('../../index3.js');
require('../containers/issueish-tooltip-container.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../hooks/use-github-client.js');
require('../../console.js');
require('./query-error-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../queries/keys.js');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('./issueish-link.js');
require('electron');
require('../items/issueish-detail-item.js');
require('../../moment.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class="github-Review-comment github-Review-comment--hidden"><em>comment was hidden`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div><header class=github-Review-header><div class=github-Review-header-authorData><img class=github-Review-avatar><a class=github-Review-username></a><a class=github-Review-timeAgo></a></div></header><div class=github-Review-text>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<span class="github-Review-pendingBadge badge badge-warning">pending`);
function ReviewCommentView(props) {
  const renderComment = showActionsMenu => {
    let comment = props.comment;
    if (comment.isMinimized) {
      return (() => {
        var _el$ = _tmpl$(),
          _el$2 = _el$.firstChild;
        web.insert(_el$, solid.createComponent(lib_atom_octicon, {
          icon: 'fold',
          "class": "github-Review-icon"
        }), _el$2);
        return _el$;
      })();
    }
    let commentClassNames = index.classnames('github-Review-comment', {
      'github-Review-comment--pending': comment.state === 'PENDING'
    });
    const switchToIssueish = async (owner, name, number) => {
      await props.openIssueish(owner, name, number);
    };
    const author = comment.author || lib_helpers.GHOST_USER;
    return (() => {
      var _el$3 = _tmpl$2(),
        _el$4 = _el$3.firstChild,
        _el$5 = _el$4.firstChild,
        _el$6 = _el$5.firstChild,
        _el$7 = _el$6.nextSibling,
        _el$8 = _el$7.nextSibling,
        _el$9 = _el$4.nextSibling;
      web.className(_el$3, commentClassNames);
      web.insert(_el$7, () => author.login);
      web.insert(_el$8, solid.createComponent(lib_views_timeAgo, {
        displayStyle: "long",
        get time() {
          return comment.createdAt;
        }
      }));
      web.insert(_el$5, () => props.renderEditedLink(comment), null);
      web.insert(_el$5, () => props.renderAuthorAssociation(comment), null);
      web.insert(_el$5, (() => {
        var _c$ = web.memo(() => comment.state === 'PENDING');
        return () => _c$() && _tmpl$3();
      })(), null);
      web.insert(_el$4, solid.createComponent(lib_atom_octicon, {
        icon: "ellipses",
        "class": "github-Review-actionsMenu",
        onClick: event => showActionsMenu(event, comment, comment.author)
      }), null);
      web.insert(_el$9, solid.createComponent(lib_views_githubDotcomMarkdown.GithubDotcomMarkdown, {
        get markdown() {
          return comment.bodyHTML;
        },
        switchToIssueish: switchToIssueish
      }));
      solid.createRenderEffect(_p$ => {
        var _v$ = author.avatarUrl,
          _v$2 = author.login,
          _v$3 = author.url,
          _v$4 = comment.url;
        _v$ !== _p$.e && web.setAttribute(_el$6, "src", _p$.e = _v$);
        _v$2 !== _p$.t && web.setAttribute(_el$6, "alt", _p$.t = _v$2);
        _v$3 !== _p$.a && web.setAttribute(_el$7, "href", _p$.a = _v$3);
        _v$4 !== _p$.o && web.setAttribute(_el$8, "href", _p$.o = _v$4);
        return _p$;
      }, {
        e: undefined,
        t: undefined,
        a: undefined,
        o: undefined
      });
      return _el$3;
    })();
  };
  return solid.createComponent(lib_views_actionableReviewView, {
    get originalContent() {
      return props.comment;
    },
    get isPosting() {
      return props.isPosting;
    },
    get confirm() {
      return props.confirm;
    },
    get commands() {
      return props.commands;
    },
    get contentUpdater() {
      return props.updateComment;
    },
    render: renderComment
  });
}

module.exports = ReviewCommentView;
