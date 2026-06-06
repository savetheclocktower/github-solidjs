'use strict';

var lib_graphql_index = require('../graphql/index.js');
var lib_views_timelineItems_crossReferencedEventsView = require('../views/timeline-items/cross-referenced-events-view.js');
var lib_views_timelineItems_issueCommentView = require('../views/timeline-items/issue-comment-view.js');
require('../../graphql.web.js');
require('../views/timeline-items/crossed-referenced-event-view.js');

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
