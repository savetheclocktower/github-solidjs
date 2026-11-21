'use strict';

var lib_graphql_index = require('../graphql/index.js');
var lib_views_timelineItems_commitCommentThreadView = require('../views/timeline-items/commit-comment-thread-view.js');
var lib_views_timelineItems_commitsView = require('../views/timeline-items/commits-view.js');
var lib_views_timelineItems_crossReferencedEventsView = require('../views/timeline-items/cross-referenced-events-view.js');
var lib_views_timelineItems_headRefForcePushedEventView = require('../views/timeline-items/head-ref-force-pushed-event-view.js');
var lib_views_timelineItems_issueCommentView = require('../views/timeline-items/issue-comment-view.js');
var lib_views_timelineItems_mergedEventView = require('../views/timeline-items/merged-event-view.js');
require('../../graphql.web.js');
require('../views/timeline-items/commit-comment-view.js');
require('../views/timeline-items/commit-view.js');
require('../views/timeline-items/crossed-referenced-event-view.js');

const PR_TIMELINE_CONTROLLER_PULL_REQUEST = lib_graphql_index.graphql(`
    fragment prTimelineController_pullRequest on PullRequest {
      url
      ...headRefForcePushedEventView_issueish
      timelineItems(first: $timelineCount, after: $timelineCursor) {
        pageInfo {
          endCursor
          hasNextPage
        }
        edges {
          cursor
          node {
            __typename
            ...commitsView_nodes
            ...issueCommentView_item
            ...mergedEventView_item
            ...headRefForcePushedEventView_item
            ...commitCommentThreadView_item
            ...crossReferencedEventsView_nodes
          }
        }
      }
    }
  `, [lib_views_timelineItems_headRefForcePushedEventView.HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH, lib_views_timelineItems_commitsView.COMMITS_VIEW_NODES, lib_views_timelineItems_issueCommentView.ISSUE_COMMENT_VIEW_ITEM, lib_views_timelineItems_mergedEventView.MERGED_EVENT_VIEW_ITEM, lib_views_timelineItems_headRefForcePushedEventView.HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM, lib_views_timelineItems_commitCommentThreadView.COMMIT_COMMENT_THREAD_VIEW_ITEM, lib_views_timelineItems_crossReferencedEventsView.CROSS_REFERENCED_EVENTS_VIEW_NODES]);

exports.PR_TIMELINE_CONTROLLER_PULL_REQUEST = PR_TIMELINE_CONTROLLER_PULL_REQUEST;
