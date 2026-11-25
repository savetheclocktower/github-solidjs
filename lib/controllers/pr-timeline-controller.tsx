import { useInfiniteQuery } from '@tanstack/solid-query';
import { createMemo } from 'solid-js';

import { graphql, ResultOf } from '../graphql/index';
import { PAGE_SIZE } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
import { COMMIT_COMMENT_THREAD_VIEW_ITEM } from '../views/timeline-items/commit-comment-thread-view';
import { COMMITS_VIEW_NODES } from '../views/timeline-items/commits-view';
import { CROSS_REFERENCED_EVENTS_VIEW_NODES } from '../views/timeline-items/cross-referenced-events-view';
import {
  HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH,
  HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM
} from '../views/timeline-items/head-ref-force-pushed-event-view';
import { ISSUE_COMMENT_VIEW_ITEM } from '../views/timeline-items/issue-comment-view';
import { MERGED_EVENT_VIEW_ITEM } from '../views/timeline-items/merged-event-view';
import { PULL_REQUEST_REVIEW_VIEW_ITEM } from '../views/timeline-items/pull-request-review-view';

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
            ...pullRequestReviewView_item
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
    PULL_REQUEST_REVIEW_VIEW_ITEM,
    CROSS_REFERENCED_EVENTS_VIEW_NODES
  ]
);

const PR_TIMELINE_QUERY = graphql(
  `
    query prTimelineControllerQuery(
      $url: URI!
      $timelineCount: Int!
      $timelineCursor: String
    ) {
      resource(url: $url) {
        __typename
        ... on PullRequest {
          ...prTimelineController_pullRequest
        }
      }
    }
  `,
  [PR_TIMELINE_CONTROLLER_PULL_REQUEST]
);

type PrTimelinePage = ResultOf<typeof PR_TIMELINE_QUERY>;

/** A non-null timeline edge, as this hook's query returns it. */
type TimelineEdge = NonNullable<
  NonNullable<
    NonNullable<ReturnType<typeof pullRequestOf>>['timelineItems']['edges']
  >[number]
>;

// `resource(url:)` can return any kind of resource.
function pullRequestOf(page: PrTimelinePage) {
  const resource = page.resource;
  return resource?.__typename === 'PullRequest' ? resource : null;
}

/**
 * A pull request's timeline, one page at a time. The first page loads on its
 * own; later pages load when `loadMore` is called (the [Load More] button).
 */
export function usePullRequestTimeline(url: () => string) {
  const client = useGithubClient();
  const $query = useInfiniteQuery(() => ({
    queryKey: KEYS.timeline(url()),
    queryFn: ({ pageParam }) =>
      gqlQuery(client(), PR_TIMELINE_QUERY, {
        url: url(),
        timelineCount: PAGE_SIZE,
        timelineCursor: pageParam
      }),
    initialPageParam: null as string | null,
    getNextPageParam(page) {
      const info = pullRequestOf(page)?.timelineItems.pageInfo;
      return info?.hasNextPage ? info.endCursor : undefined;
    }
  }));

  const pages = createMemo(
    () =>
      $query.data?.pages.map(pullRequestOf).filter((pr) => pr !== null) ?? []
  );

  const edges = createMemo(() =>
    pages().flatMap((pr) =>
      (pr.timelineItems.edges ?? []).filter(
        (edge): edge is NonNullable<TimelineEdge> => !!edge?.node
      )
    )
  );

  return {
    /** The pull request's own fields (for views that need the issueish). */
    pullRequest: () => pages()[0] ?? null,
    edges,
    hasMore: () => !!$query.hasNextPage,
    isLoadingMore: () => $query.isFetchingNextPage,
    loadMore: () => void $query.fetchNextPage(),
    isPending: () => $query.isPending,
    error: () => $query.error ?? null
  };
}
