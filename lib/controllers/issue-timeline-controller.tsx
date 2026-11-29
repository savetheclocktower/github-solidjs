import { useInfiniteQuery } from '@tanstack/solid-query';
import { createMemo } from 'solid-js';

import { graphql, ResultOf } from '../graphql/index';
import { PAGE_SIZE } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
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

const ISSUE_TIMELINE_QUERY = graphql(
  `
    query issueTimelineControllerQuery(
      $url: URI!
      $timelineCount: Int!
      $timelineCursor: String
    ) {
      resource(url: $url) {
        __typename
        ... on Issue {
          ...issueTimelineController_issue
        }
      }
    }
  `,
  [ISSUE_TIMELINE_CONTROLLER_ISSUE]
);

type IssueTimelinePage = ResultOf<typeof ISSUE_TIMELINE_QUERY>;

/** A non-null timeline edge, as this hook's query returns it. */
type TimelineEdge = NonNullable<
  NonNullable<
    NonNullable<ReturnType<typeof issueOf>>['timelineItems']['edges']
  >[number]
>;

// `resource(url:)` can return any kind of resource.
function issueOf(page: IssueTimelinePage) {
  const resource = page.resource;
  return resource?.__typename === 'Issue' ? resource : null;
}

/**
 * An issue's timeline, one page at a time. The first page loads on its own;
 * later pages load when `loadMore` is called (the [Load More] button). As with
 * pull requests, a refresh of the detail view invalidates it.
 */
export function useIssueTimeline(url: () => string) {
  const client = useGithubClient();
  const $query = useInfiniteQuery(() => ({
    queryKey: KEYS.timeline(url()),
    queryFn: ({ pageParam }) =>
      gqlQuery(client(), ISSUE_TIMELINE_QUERY, {
        url: url(),
        timelineCount: PAGE_SIZE,
        timelineCursor: pageParam
      }),
    initialPageParam: null as string | null,
    getNextPageParam(page) {
      const info = issueOf(page)?.timelineItems.pageInfo;
      return info?.hasNextPage ? info.endCursor : undefined;
    }
  }));

  const pages = createMemo(
    () => $query.data?.pages.map(issueOf).filter((issue) => issue !== null) ?? []
  );

  const edges = createMemo(() =>
    pages().flatMap((issue) =>
      (issue.timelineItems.edges ?? []).filter(
        (edge): edge is NonNullable<TimelineEdge> => !!edge?.node
      )
    )
  );

  return {
    /** Whether the first page has loaded. */
    isLoaded: () => pages().length > 0,
    edges,
    hasMore: () => !!$query.hasNextPage,
    isLoadingMore: () => $query.isFetchingNextPage,
    loadMore: () => void $query.fetchNextPage(),
    isPending: () => $query.isPending,
    error: () => $query.error ?? null
  };
}
