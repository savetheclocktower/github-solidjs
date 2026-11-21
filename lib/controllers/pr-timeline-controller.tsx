import { graphql } from '../graphql/index';

import { COMMIT_COMMENT_THREAD_VIEW_ITEM } from '../views/timeline-items/commit-comment-thread-view';
import { COMMITS_VIEW_NODES } from '../views/timeline-items/commits-view';
import { CROSS_REFERENCED_EVENTS_VIEW_NODES } from '../views/timeline-items/cross-referenced-events-view';
import {
  HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH,
  HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM
} from '../views/timeline-items/head-ref-force-pushed-event-view';
import { ISSUE_COMMENT_VIEW_ITEM } from '../views/timeline-items/issue-comment-view';
import { MERGED_EVENT_VIEW_ITEM } from '../views/timeline-items/merged-event-view';

export const PR_TIMELINE_CONTROLLER_PULL_REQUEST = graphql(
  `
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
  `,
  [
    HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH,
    COMMITS_VIEW_NODES,
    ISSUE_COMMENT_VIEW_ITEM,
    MERGED_EVENT_VIEW_ITEM,
    HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM,
    COMMIT_COMMENT_THREAD_VIEW_ITEM,
    CROSS_REFERENCED_EVENTS_VIEW_NODES
  ]
);
