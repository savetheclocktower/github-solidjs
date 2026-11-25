'use strict';

var lib_graphql_index = require('../graphql/index.js');
var lib_views_timelineItems_crossReferencedEventsView = require('../views/timeline-items/cross-referenced-events-view.js');
var lib_views_timelineItems_issueCommentView = require('../views/timeline-items/issue-comment-view.js');
require('../../graphql.web.js');
require('../../web.js');
require('../../solid.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../views/time-ago.js');
require('../../moment.js');
require('../views/timeline-items/cross-referenced-event-view.js');
require('../views/issueish-badge.js');
require('../views/issueish-link.js');
require('electron');
require('url');
require('../items/issueish-detail-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../atom/uri-pattern.js');
require('../package-config.js');
require('../../helpers.js');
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
require('../items/file-patch-pane-item.js');
require('../models/author.js');
require('../views/github-dotcom-markdown.js');
require('../atom/commands.js');
require('../atom-environment.js');
require('../items/issueish-tooltip-item.js');
require('../../index3.js');
require('../containers/issueish-tooltip-container.js');
require('../hooks/use-github-client.js');
require('../../console.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
require('../queries/keys.js');
require('../items/user-mention-tooltip-item.js');

const ISSUE_TIMELINE_CONTROLLER_ISSUE = lib_graphql_index.graphql(`
    fragment issueTimelineController_issue on Issue {
      url
      timelineItems(first: $timelineCount, after: $timelineCursor) {
        pageInfo {
          endCursor
          hasNextPage
        }
        edges {
          cursor
          node {
            __typename
            ...issueCommentView_item
            ...crossReferencedEventsView_nodes
          }
        }
      }
    }
  `, [lib_views_timelineItems_issueCommentView.ISSUE_COMMENT_VIEW_ITEM, lib_views_timelineItems_crossReferencedEventsView.CROSS_REFERENCED_EVENTS_VIEW_NODES]);

exports.ISSUE_TIMELINE_CONTROLLER_ISSUE = ISSUE_TIMELINE_CONTROLLER_ISSUE;
