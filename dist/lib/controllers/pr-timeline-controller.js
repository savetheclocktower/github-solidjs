'use strict';

var index = require('../../index3.js');
var solid = require('../../solid.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_views_timelineItems_commitCommentThreadView = require('../views/timeline-items/commit-comment-thread-view.js');
var lib_views_timelineItems_commitsView = require('../views/timeline-items/commits-view.js');
var lib_views_timelineItems_crossReferencedEventsView = require('../views/timeline-items/cross-referenced-events-view.js');
var lib_views_timelineItems_headRefForcePushedEventView = require('../views/timeline-items/head-ref-force-pushed-event-view.js');
var lib_views_timelineItems_issueCommentView = require('../views/timeline-items/issue-comment-view.js');
var lib_views_timelineItems_mergedEventView = require('../views/timeline-items/merged-event-view.js');
var lib_views_timelineItems_pullRequestReviewView = require('../views/timeline-items/pull-request-review-view.js');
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
require('../views/timeline-items/commit-comment-view.js');
require('../views/github-dotcom-markdown.js');
require('../atom/commands.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../views/issueish-link.js');
require('../items/issueish-detail-item.js');
require('../views/time-ago.js');
require('../../moment.js');
require('../views/timeline-items/commit-view.js');
require('../views/timeline-items/cross-referenced-event-view.js');
require('../views/issueish-badge.js');
require('../models/review-state.js');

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
            ...pullRequestReviewView_item
            ...crossReferencedEventsView_nodes
          }
        }
      }
    }
  `, [lib_views_timelineItems_headRefForcePushedEventView.HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH, lib_views_timelineItems_commitsView.COMMITS_VIEW_NODES, lib_views_timelineItems_issueCommentView.ISSUE_COMMENT_VIEW_ITEM, lib_views_timelineItems_mergedEventView.MERGED_EVENT_VIEW_ITEM, lib_views_timelineItems_headRefForcePushedEventView.HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM, lib_views_timelineItems_commitCommentThreadView.COMMIT_COMMENT_THREAD_VIEW_ITEM, lib_views_timelineItems_pullRequestReviewView.PULL_REQUEST_REVIEW_VIEW_ITEM, lib_views_timelineItems_crossReferencedEventsView.CROSS_REFERENCED_EVENTS_VIEW_NODES]);
const PR_TIMELINE_QUERY = lib_graphql_index.graphql(`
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
  `, [PR_TIMELINE_CONTROLLER_PULL_REQUEST]);
// `resource(url:)` can return any kind of resource.
function pullRequestOf(page) {
  const resource = page.resource;
  return resource?.__typename === 'PullRequest' ? resource : null;
}
/**
 * A pull request's timeline, one page at a time. The first page loads on its
 * own; later pages load when `loadMore` is called (the [Load More] button).
 */
function usePullRequestTimeline(url) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const $query = index.useInfiniteQuery(() => ({
    queryKey: lib_queries_keys.KEYS.timeline(url()),
    queryFn: ({
      pageParam
    }) => lib_hooks_useGithubClient.gqlQuery(client(), PR_TIMELINE_QUERY, {
      url: url(),
      timelineCount: lib_helpers.PAGE_SIZE,
      timelineCursor: pageParam
    }),
    initialPageParam: null,
    getNextPageParam(page) {
      const info = pullRequestOf(page)?.timelineItems.pageInfo;
      return info?.hasNextPage ? info.endCursor : undefined;
    }
  }));
  const pages = solid.createMemo(() => $query.data?.pages.map(pullRequestOf).filter(pr => pr !== null) ?? []);
  const edges = solid.createMemo(() => pages().flatMap(pr => (pr.timelineItems.edges ?? []).filter(edge => !!edge?.node)));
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

exports.PR_TIMELINE_CONTROLLER_PULL_REQUEST = PR_TIMELINE_CONTROLLER_PULL_REQUEST;
exports.usePullRequestTimeline = usePullRequestTimeline;
