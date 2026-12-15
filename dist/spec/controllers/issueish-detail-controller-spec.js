'use strict';

var index = require('../../index5.js');
var index$1 = require('../../index3.js');
var lib_controllers_issueishDetailController = require('../../lib/controllers/issueish-detail-controller.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_items_commitDetailItem = require('../../lib/items/commit-detail-item.js');
var lib_items_issueishDetailItem = require('../../lib/items/issueish-detail-item.js');
var lib_items_reviewsItem = require('../../lib/items/reviews-item.js');
var lib_models_branch = require('../../lib/models/branch.js');
var lib_models_branchSet = require('../../lib/models/branch-set.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_remote = require('../../lib/models/remote.js');
var lib_models_remoteSet = require('../../lib/models/remote-set.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/atom-environment.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/views/issue-detail-view.js');
require('../../index2.js');
require('../../lib/atom/octicon.js');
require('../../lib/controllers/emoji-reactions-controller.js');
require('../../lib/mutations/add-reaction.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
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
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/mutations/remove-reaction.js');
require('../../lib/views/emoji-reactions-view.js');
require('../../lib/atom/tooltip.js');
require('../../lib/controllers/reaction-picker-controller.js');
require('../../lib/views/reaction-picker-view.js');
require('../../lib/controllers/issue-timeline-controller.js');
require('../../lib/queries/keys.js');
require('../../lib/views/timeline-items/cross-referenced-events-view.js');
require('../../lib/views/time-ago.js');
require('../../moment.js');
require('../../lib/views/timeline-items/cross-referenced-event-view.js');
require('../../lib/views/issueish-badge.js');
require('../../lib/views/issueish-link.js');
require('../../lib/views/timeline-items/issue-comment-view.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/atom/commands.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/periodic-refresher.js');
require('../../lib/views/issueish-timeline-view.js');
require('../../lib/views/timeline-items/commit-comment-thread-view.js');
require('../../lib/views/timeline-items/commit-comment-view.js');
require('../../lib/views/timeline-items/commits-view.js');
require('../../lib/views/timeline-items/commit-view.js');
require('../../lib/views/timeline-items/head-ref-force-pushed-event-view.js');
require('../../lib/views/timeline-items/merged-event-view.js');
require('../../lib/views/timeline-items/pull-request-review-view.js');
require('../../lib/models/review-state.js');
require('../../lib/views/pr-detail-view.js');
require('../../tabs.js');
require('../../lib/controllers/pr-checkout-controller.js');
require('../../lib/models/enableable-operation.js');
require('../../lib/models/pull-request-checkout.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@electron/remote');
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
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/controllers/pr-timeline-controller.js');
require('../../lib/containers/pr-changed-files-container.js');
require('../../lib/controllers/multi-file-patch-controller.js');
require('../../lib/views/multi-file-patch-view.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/decoration.js');
require('../../marker.js');
require('../../lib/atom/gutter.js');
require('../../lib/controllers/comment-gutter-decoration-controller.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/file-patch-header-view.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/views/hunk-header-view.js');
require('../../keystroke.js');
require('../../lib/views/loading-view.js');
require('../../lib/containers/pr-patch-container.js');
require('../../lib/models/patch/filter.js');
require('../../lib/views/checkout-button.js');
require('../../lib/views/pr-commits-view.js');
require('../../lib/views/pr-commit-view.js');
require('../../lib/emoji.js');
require('../../lib/views/pr-statuses-view.js');
require('../../lib/models/build-status.js');
require('../../lib/hooks/use-pr-checks.js');
require('../../lib/accumulators/accumulator.js');
require('../../lib/views/check-run-view.js');
require('../../lib/views/check-suite-view.js');
require('../../lib/views/pr-status-context-view.js');
require('../../lib/views/status-donut-chart.js');
require('../../lib/views/donut-chart.js');
require('../../lib/views/reviews-footer-view.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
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

// Port changes: actions are driven through the rendered views (the reviews
// footer's button, a commit headline in the Commits tab) instead of calling a
// child's prop, and `workspace.open` is spied on instead of registering
// openers. Dropped: openCommit's "reports an event" (telemetry removed).
describe('IssueishDetailController', () => {
  let localRepository;
  let github;
  beforeEach(async () => {
    jasmine.useRealClock();
    github = spec_githubFakes.fakeGithub();
    localRepository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository());
  });
  let author = {
    login: 'author0',
    avatarUrl: 'https://example.com/a.png',
    url: 'https://github.com/author0'
  };
  let issue = (overrides = {}) => ({
    __typename: 'Issue',
    id: 'issue0',
    url: 'https://github.com/ownername/reponame/issues/34',
    state: 'OPEN',
    number: 34,
    title: 'the title',
    bodyHTML: '',
    author,
    reactionGroups: [],
    viewerCanReact: false,
    ...overrides
  });
  let commitEdge = {
    cursor: 'c0',
    node: {
      commit: {
        id: 'commit0',
        committer: {
          avatarUrl: '',
          name: 'someone',
          date: '2026-01-01T00:00:00Z'
        },
        messageHeadline: 'a commit',
        messageBody: '',
        shortSha: '1234',
        sha: '1234',
        url: 'https://github.com/ownername/reponame/commit/1234'
      }
    }
  };
  let pullRequest = (overrides = {}) => ({
    __typename: 'PullRequest',
    id: 'pr0',
    url: 'https://github.com/ownername/reponame/pull/12',
    isCrossRepository: false,
    changedFiles: 0,
    state: 'OPEN',
    number: 12,
    title: 'the title',
    bodyHTML: '',
    baseRefName: 'master',
    headRefName: 'feature',
    countedCommits: {
      totalCount: 1
    },
    author,
    commits: {
      pageInfo: {
        endCursor: null,
        hasNextPage: false
      },
      edges: [commitEdge]
    },
    recentCommits: {
      edges: []
    },
    headRepository: {
      name: 'reponame',
      url: 'https://github.com/ownername/reponame',
      sshUrl: 'git@github.com:ownername/reponame.git',
      owner: {
        login: 'ownername'
      }
    },
    reactionGroups: [],
    viewerCanReact: false,
    ...overrides
  });
  let repository = (issueish, overrides = {}) => ({
    __typename: 'Repository',
    id: 'repo0',
    name: 'reponame',
    owner: {
      login: 'ownername'
    },
    issueish,
    ...overrides
  });
  function build(overrides = {}) {
    let [props, setProps] = index$1.createStore({
      repository: repository(pullRequest()),
      localRepository,
      branches: new lib_models_branchSet(),
      remotes: new lib_models_remoteSet(),
      isMerging: false,
      isRebasing: false,
      isAbsent: false,
      isLoading: false,
      isPresent: true,
      workdirPath: localRepository.getWorkingDirectoryPath(),
      issueishNumber: 100,
      reviewCommentsLoading: false,
      reviewCommentsTotalCount: 0,
      reviewCommentsResolvedCount: 0,
      reviewCommentThreads: [],
      endpoint: lib_models_endpoint.getEndpoint('github.com'),
      onTitleChange: () => {},
      switchToIssueish: async () => {},
      destroy: () => {},
      refresh: async () => {},
      isRefreshing: false,
      itemType: 'IssueishDetailItem',
      refEditor: () => {},
      selectedTab: lib_items_issueishDetailItem.SubTab.OVERVIEW,
      onTabSelected: () => {},
      onOpenFilesTab: () => ({
        dispose() {}
      }),
      ...overrides
    });
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(lib_controllers_issueishDetailController.default, props);
      }
    }));
    let find = selector => result.container.querySelector(selector);
    return {
      ...result,
      setProps,
      find
    };
  }
  it('updates the pane title for a pull request on mount', () => {
    let onTitleChange = jasmine.createSpy('onTitleChange');
    build({
      onTitleChange
    });
    spec_helpers.assert.strictEqual(onTitleChange.mostRecentCall.args[0], 'PR: ownername/reponame#12 — the title');
  });
  it('updates the pane title for an issue on mount', () => {
    let onTitleChange = jasmine.createSpy('onTitleChange');
    build({
      onTitleChange,
      repository: repository(issue())
    });
    spec_helpers.assert.strictEqual(onTitleChange.mostRecentCall.args[0], 'Issue: ownername/reponame#34 — the title');
  });
  it('updates the pane title on update', () => {
    let onTitleChange = jasmine.createSpy('onTitleChange');
    let {
      setProps
    } = build({
      onTitleChange
    });
    spec_helpers.assert.strictEqual(onTitleChange.mostRecentCall.args[0], 'PR: ownername/reponame#12 — the title');
    setProps({
      repository: repository(pullRequest({
        number: 34
      }), {
        name: 'different',
        owner: {
          login: 'new'
        }
      })
    });
    spec_helpers.assert.strictEqual(onTitleChange.mostRecentCall.args[0], 'PR: new/different#34 — the title');
  });
  it('leaves the title alone and renders a message if no repository was found', () => {
    let onTitleChange = jasmine.createSpy('onTitleChange');
    let {
      container
    } = build({
      onTitleChange,
      repository: null,
      issueishNumber: 123
    });
    spec_helpers.assert.isFalse(onTitleChange.wasCalled);
    spec_helpers.assert.match(container.textContent, /#123 not found/);
  });
  it('leaves the title alone and renders a message if no issueish was found', () => {
    let onTitleChange = jasmine.createSpy('onTitleChange');
    let {
      container
    } = build({
      onTitleChange,
      repository: repository(null),
      issueishNumber: 123
    });
    spec_helpers.assert.isFalse(onTitleChange.wasCalled);
    spec_helpers.assert.match(container.textContent, /#123 not found/);
  });
  it('opens a CommitDetailItem in the workspace from openCommit', async () => {
    let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve({}));
    // The Commits tab fetches its own commits.
    github.handlers.prCommitsViewQuery = () => ({
      data: {
        resource: {
          __typename: 'PullRequest',
          url: pullRequest().url,
          commits: pullRequest().commits
        }
      }
    });
    // The headline is a button only when the pull request is checked out.
    let upstream = lib_models_branch.default.createRemoteTracking('remotes/origin/feature', 'origin', 'refs/heads/feature');
    let {
      find
    } = build({
      branches: new lib_models_branchSet([new lib_models_branch.default('feature', upstream, upstream, true)]),
      remotes: new lib_models_remoteSet([new lib_models_remote.default('origin', 'git@github.com:ownername/reponame.git')]),
      selectedTab: lib_items_issueishDetailItem.SubTab.COMMITS
    });
    await spec_helpers.waitForCondition(() => !!find('button.github-PrCommitView-messageHeadline'), 'the commit button');
    index.fireEvent.click(find('button.github-PrCommitView-messageHeadline'));
    await spec_helpers.waitForCondition(() => open.wasCalled, 'the open');
    spec_helpers.assert.strictEqual(open.mostRecentCall.args[0], lib_items_commitDetailItem.buildURI(localRepository.getWorkingDirectoryPath(), '1234'));
  });
  describe('openReviews', () => {
    let openFromFooter = async overrides => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve({}));
      let {
        find
      } = build({
        endpoint: lib_models_endpoint.getEndpoint('github.enterprise.horse'),
        issueishNumber: 100,
        ...overrides
      });
      index.fireEvent.click(find('.github-ReviewsFooterView-openReviewsButton'));
      await spec_helpers.waitForCondition(() => open.wasCalled, 'the open');
      return open.mostRecentCall.args[0];
    };
    it('opens a ReviewsItem corresponding to our pull request', async () => {
      let workdir = localRepository.getWorkingDirectoryPath();
      spec_helpers.assert.strictEqual(await openFromFooter({
        workdirPath: workdir
      }), lib_items_reviewsItem.buildURI({
        host: 'github.enterprise.horse',
        owner: 'ownername',
        repo: 'reponame',
        number: '100',
        workdir
      }));
    });
    it('opens a ReviewsItem for a pull request that has no local workdir', async () => {
      spec_helpers.assert.strictEqual(await openFromFooter({
        workdirPath: undefined
      }), lib_items_reviewsItem.buildURI({
        host: 'github.enterprise.horse',
        owner: 'ownername',
        repo: 'reponame',
        number: '100'
      }));
    });
  });
});
