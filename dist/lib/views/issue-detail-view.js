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
require('../../index4.js');
require('../../_commonjsHelpers.js');
require('../../worker-manager.js');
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
require('../atom/octicon.js');
require('../atom/commands.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./loading-view.js');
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
