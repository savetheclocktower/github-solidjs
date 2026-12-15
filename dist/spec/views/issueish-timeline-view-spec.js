'use strict';

var index = require('../../index5.js');
var lib_views_issueishTimelineView = require('../../lib/views/issueish-timeline-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/views/timeline-items/commit-comment-thread-view.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/views/timeline-items/commit-comment-view.js');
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
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../index3.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../use-github-client.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/queries/keys.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/views/issueish-link.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/views/time-ago.js');
require('../../moment.js');
require('../../lib/views/timeline-items/commits-view.js');
require('../../lib/views/timeline-items/commit-view.js');
require('../../lib/views/timeline-items/cross-referenced-events-view.js');
require('../../lib/views/timeline-items/cross-referenced-event-view.js');
require('../../lib/views/issueish-badge.js');
require('../../lib/views/timeline-items/head-ref-force-pushed-event-view.js');
require('../../lib/views/timeline-items/issue-comment-view.js');
require('../../lib/views/timeline-items/merged-event-view.js');
require('../../lib/views/timeline-items/pull-request-review-view.js');
require('../../lib/models/review-state.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../utils.js');

// Port changes: the view takes `edges`, `hasMore`, `isLoadingMore` and
// `loadMore` instead of a Relay connection, and groups are read from the DOM.
// Dropped: the `collectionRenderer` cases, a Relay helper the port lacks.
describe('IssueishTimelineView', () => {
  let user = {
    name: 'someone',
    avatarUrl: '',
    user: {
      login: 'someone'
    }
  };
  let nodes = {
    PullRequestCommit: id => ({
      __typename: 'PullRequestCommit',
      commit: {
        id: `commit${id}`,
        author: user,
        committer: user,
        authoredByCommitter: true,
        sha: `sha${id}`,
        message: `commit ${id}`,
        messageHeadlineHTML: `commit ${id}`,
        commitUrl: ''
      }
    }),
    IssueComment: id => ({
      __typename: 'IssueComment',
      author: {
        avatarUrl: '',
        login: 'someone'
      },
      bodyHTML: `<p>comment ${id}</p>`,
      createdAt: '2026-01-01T00:00:00Z',
      url: ''
    }),
    MergedEvent: id => ({
      __typename: 'MergedEvent',
      actor: {
        avatarUrl: '',
        login: 'someone'
      },
      commit: {
        oid: `merge${id}`
      },
      mergeRefName: 'main',
      createdAt: '2026-01-01T00:00:00Z'
    })
  };
  let edges = kinds => kinds.map((kind, i) => ({
    cursor: `result${i}`,
    node: nodes[kind]?.(i) ?? {
      __typename: kind
    }
  }));
  function build(overrides = {}) {
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_issueishTimelineView, solid.mergeProps({
      edges: [],
      issueish: null,
      hasMore: false,
      isLoadingMore: false,
      loadMore: () => {},
      switchToIssueish: async () => {}
    }, overrides)));
    let timeline = () => result.container.querySelector('.github-PrTimeline');
    return {
      ...result,
      timeline
    };
  }
  /** Each top-level group's kind and how many items it holds. */
  let groupsOf = timeline => Array.from(timeline.children).filter(el => !el.classList.contains('github-PrTimeline-loadMore')).map(el => {
    if (el.classList.contains('commits')) return `commits:${el.querySelectorAll('.commit').length}`;
    if (el.classList.contains('issue')) return 'comment';
    if (el.querySelector('.merged-event')) return `merged:${el.querySelectorAll('.merged-event').length}`;
    return el.className;
  });
  it('separates timeline issues by typename and renders a grouped child component for each', () => {
    let {
      timeline
    } = build({
      edges: edges(['PullRequestCommit', 'PullRequestCommit', 'IssueComment', 'MergedEvent', 'PullRequestCommit', 'PullRequestCommit', 'PullRequestCommit', 'PullRequestCommit', 'IssueComment', 'IssueComment'])
    });
    // Comments render one view per comment within their group.
    spec_helpers.assert.deepEqual(groupsOf(timeline()), ['commits:2', 'comment', 'merged:1', 'commits:4', 'comment', 'comment']);
  });
  it('skips unrecognized timeline events', () => {
    let warn = spyOn(console, 'warn');
    let {
      timeline
    } = build({
      edges: edges(['PullRequestCommit', 'PullRequestCommit', 'FancyNewDotcomFeature', 'IssueComment'])
    });
    spec_helpers.assert.deepEqual(groupsOf(timeline()), ['commits:2', 'comment']);
    spec_helpers.assert.match(warn.mostRecentCall.args[0], /unrecognized timeline event type: FancyNewDotcomFeature/i);
  });
  it('omits the load more link if there are no more events', () => {
    let {
      timeline
    } = build({
      hasMore: false
    });
    spec_helpers.assert.isNull(timeline().querySelector('.github-PrTimeline-loadMoreButton'));
  });
  it('renders a link to load more timeline events', () => {
    let loadMore = jasmine.createSpy('loadMore');
    let {
      timeline
    } = build({
      hasMore: true,
      loadMore,
      edges: edges(['PullRequestCommit', 'IssueComment'])
    });
    let button = timeline().querySelector('.github-PrTimeline-loadMoreButton');
    spec_helpers.assert.strictEqual(button.textContent, 'Load More');
    spec_helpers.assert.isFalse(loadMore.wasCalled);
    index.fireEvent.click(button);
    spec_helpers.assert.isTrue(loadMore.wasCalled);
  });
  it('renders ellipses while loading', () => {
    let {
      timeline
    } = build({
      hasMore: true,
      isLoadingMore: true
    });
    spec_helpers.assert.isNotNull(timeline().querySelector('.github-PrTimeline-loadMoreButton .icon-ellipsis'));
  });
});
