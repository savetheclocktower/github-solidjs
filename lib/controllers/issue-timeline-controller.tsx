

import { graphql } from '../graphql/index';
import { CROSS_REFERENCED_EVENTS_VIEW_NODES } from '../views/timeline-items/cross-referenced-events-view';
import { ISSUE_COMMENT_VIEW_ITEM } from '../views/timeline-items/issue-comment-view';

export const ISSUE_TIMELINE_CONTROLLER_ISSUE = graphql(
  `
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
  `,
  [ISSUE_COMMENT_VIEW_ITEM, CROSS_REFERENCED_EVENTS_VIEW_NODES]
);
