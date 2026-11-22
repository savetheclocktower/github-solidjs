'use strict';

var lib_controllers_issueTimelineController = require('../controllers/issue-timeline-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_views_emojiReactionsView = require('./emoji-reactions-view.js');
require('./timeline-items/cross-referenced-events-view.js');
require('./timeline-items/crossed-referenced-event-view.js');
require('./timeline-items/issue-comment-view.js');
require('../../graphql.web.js');
require('../../web.js');
require('../../solid.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../atom/tooltip.js');
require('atom');
require('../atom-environment.js');
require('../../helpers.js');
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
require('../controllers/reaction-picker-controller.js');
require('./reaction-picker-view.js');

const ISSUE_DETAIL_VIEW_REPOSITORY = lib_graphql_index.graphql(`
  fragment issueDetailView_repository on Repository {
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
      ...emojiReactionsView_reactable
    }
  `, [lib_controllers_issueTimelineController.ISSUE_TIMELINE_CONTROLLER_ISSUE, lib_views_emojiReactionsView.EMOJI_REACTIONS_VIEW_REACTABLE]);

exports.ISSUE_DETAIL_VIEW_ISSUE = ISSUE_DETAIL_VIEW_ISSUE;
exports.ISSUE_DETAIL_VIEW_REPOSITORY = ISSUE_DETAIL_VIEW_REPOSITORY;
