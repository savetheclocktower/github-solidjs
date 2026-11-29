'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../../web.js');
var solid = require('../../../solid.js');
var lib_graphql_index = require('../../graphql/index.js');
var lib_views_timelineItems_commitCommentView = require('./commit-comment-view.js');
require('../../../graphql.web.js');
require('../../atom/octicon.js');
require('../../../index2.js');
require('../../../_commonjsHelpers.js');
require('../../../helpers.js');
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
require('../github-dotcom-markdown.js');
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
require('../time-ago.js');
require('../../../moment.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class="commit-comment-thread timeline-item">`);
const COMMIT_COMMENT_THREAD_VIEW_ITEM = lib_graphql_index.graphql(`
    fragment commitCommentThreadView_item on PullRequestCommitCommentThread {
      commit {
        oid
      }
      comments(first: 100) {
        edges {
          node {
            id
            ...commitCommentView_item
          }
        }
      }
    }
  `, [lib_views_timelineItems_commitCommentView.COMMIT_COMMENT_VIEW_ITEM]);
/** A thread of comments on one commit; the first starts it, the rest reply. */
function CommitCommentThreadView(props) {
  const comments = () => (props.item.comments.edges ?? []).map(edge => edge?.node).filter(node => !!node);
  return (() => {
    var _el$ = _tmpl$();
    web.insert(_el$, solid.createComponent(solid.For, {
      get each() {
        return comments();
      },
      children: (comment, index) => solid.createComponent(lib_views_timelineItems_commitCommentView.default, {
        item: comment,
        get isReply() {
          return index() !== 0;
        },
        get switchToIssueish() {
          return props.switchToIssueish;
        }
      })
    }));
    return _el$;
  })();
}

exports.COMMIT_COMMENT_THREAD_VIEW_ITEM = COMMIT_COMMENT_THREAD_VIEW_ITEM;
exports.default = CommitCommentThreadView;
