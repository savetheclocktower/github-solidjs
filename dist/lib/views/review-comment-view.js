'use strict';

var web = require('../../web.js');
var index = require('../../index4.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_views_actionableReviewView = require('./actionable-review-view.js');
var lib_views_reviewsView = require('../../check-suites-accumulator.js');
var lib_views_timeAgo = require('./time-ago.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('atom');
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
require('../../console.js');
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
require('../../index5.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../hooks/use-github-client.js');
require('./query-error-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('../queries/keys.js');
require('../models/build-status.js');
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
require('./status-donut-chart.js');
require('./donut-chart.js');
require('./reviews-footer-view.js');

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
    const author = comment.author || lib_gitPromptServer.GHOST_USER;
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
      web.insert(_el$9, solid.createComponent(lib_views_reviewsView.GithubDotcomMarkdown, {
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
