'use strict';

var index = require('../../index3.js');
var solid = require('../../solid.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_views_timelineItems_crossReferencedEventsView = require('../views/timeline-items/cross-referenced-events-view.js');
var lib_views_timelineItems_issueCommentView = require('../views/timeline-items/issue-comment-view.js');
require('../../graphql.web.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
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
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../../console.js');
require('../views/query-error-view.js');
require('../../web.js');
require('../atom-environment.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../views/time-ago.js');
require('../../moment.js');
require('../views/timeline-items/cross-referenced-event-view.js');
require('../views/issueish-badge.js');
require('../views/issueish-link.js');
require('../items/issueish-detail-item.js');
require('../views/github-dotcom-markdown.js');
require('../atom/commands.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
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
const ISSUE_TIMELINE_QUERY = lib_graphql_index.graphql(`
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
  `, [ISSUE_TIMELINE_CONTROLLER_ISSUE]);
// `resource(url:)` can return any kind of resource.
function issueOf(page) {
  const resource = page.resource;
  return resource?.__typename === 'Issue' ? resource : null;
}
/**
 * An issue's timeline, one page at a time. The first page loads on its own;
 * later pages load when `loadMore` is called (the [Load More] button). As with
 * pull requests, a refresh of the detail view invalidates it.
 */
function useIssueTimeline(url) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const $query = index.useInfiniteQuery(() => ({
    queryKey: lib_queries_keys.KEYS.timeline(url()),
    queryFn: ({
      pageParam
    }) => lib_hooks_useGithubClient.gqlQuery(client(), ISSUE_TIMELINE_QUERY, {
      url: url(),
      timelineCount: lib_helpers.PAGE_SIZE,
      timelineCursor: pageParam
    }),
    initialPageParam: null,
    getNextPageParam(page) {
      const info = issueOf(page)?.timelineItems.pageInfo;
      return info?.hasNextPage ? info.endCursor : undefined;
    }
  }));
  const pages = solid.createMemo(() => $query.data?.pages.map(issueOf).filter(issue => issue !== null) ?? []);
  const edges = solid.createMemo(() => pages().flatMap(issue => (issue.timelineItems.edges ?? []).filter(edge => !!edge?.node)));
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

exports.ISSUE_TIMELINE_CONTROLLER_ISSUE = ISSUE_TIMELINE_CONTROLLER_ISSUE;
exports.useIssueTimeline = useIssueTimeline;
