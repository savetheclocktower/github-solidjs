'use strict';

var index = require('../../index5.js');
var lib_items_issueishDetailItem = require('../../lib/items/issueish-detail-item.js');
var lib_items_issueishDetailItemView = require('../../lib/items/issueish-detail-item-view.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_githubLoginModel = require('../../lib/models/github-login-model.js');
var lib_models_repository = require('../../lib/models/repository.js');
var lib_models_workdirContextPool = require('../../lib/models/workdir-context-pool.js');
var lib_packageConfig = require('../../lib/package-config.js');
var lib_shared_keytarStrategy = require('../../lib/shared/keytar-strategy.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var spec_reviewFakes = require('../review-fakes.js');
var spec_items_sharedPaneItemBehavior = require('./shared-pane-item-behavior.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../package-json.js');
require('atom');
require('../../index3.js');
require('../../lib/containers/issueish-detail-container.js');
require('../../index4.js');
require('../../lib/controllers/issueish-detail-controller.js');
require('../../lib/atom-environment.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/items/reviews-item.js');
require('../../lib/views/issue-detail-view.js');
require('../../index2.js');
require('../../lib/atom/octicon.js');
require('../../lib/controllers/emoji-reactions-controller.js');
require('../../lib/mutations/add-reaction.js');
require('../../use-github-client.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../helpers.js');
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
require('../../lib/models/author.js');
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
require('../../lib/hooks/use-github-login.js');
require('../../lib/containers/aggregated-reviews-container.js');
require('../../lib/accumulators/review-comments-accumulator.js');
require('../../lib/accumulators/review-summaries-accumulator.js');
require('../../lib/accumulators/review-threads-accumulator.js');
require('../../lib/action-pipeline.js');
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
require('../../lib/models/event-logger.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../../compare-sets.js');
require('../../lib/models/workdir-context.js');
require('../../lib/models/conflicts/resolution-progress.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../utils.js');

// Port changes: the item is a plain class built from its URI, and switching
// lives in its view, so the switching cases render the view against a fake
// GitHub. They switch by running "open link in this tab" on an issue link
// in the body, and read the issueish from the container's query variables
// and the repository from whichever `Repository` the container reads branches
// from. They use github.com throughout (other hosts need their own login).
// The selected tab isn't part of the URI; it's serialized beside it.
// Pending state and find-and-replace come from the shared BasePaneItem cases.
// Dropped: "records an event after switching" (telemetry removed). The tab
// navigation cases check the selected tab; `initChangedFilePath` isn't
// observable outside the Files tab.
describe('IssueishDetailItem', () => {
  let params = {
    host: 'one.com',
    owner: 'me',
    repo: 'code',
    number: 400,
    workdir: '/some/dir'
  };
  let build = (overrides = {}) => new lib_items_issueishDetailItem.default(lib_items_issueishDetailItem.default.buildURI({
    ...params,
    ...overrides
  }));
  spec_items_sharedPaneItemBehavior.itBehavesLikeABasePaneItem(() => build());
  it('renders within the workspace center', async () => {
    jasmine.useRealClock();
    let sub = atom.workspace.addOpener(uri => lib_items_issueishDetailItem.default.matches(uri) ? new lib_items_issueishDetailItem.default(uri) : undefined);
    let uri = lib_items_issueishDetailItem.default.buildURI(params);
    let item = await atom.workspace.open(uri);
    spec_helpers.assert.include(atom.workspace.getCenter().getPaneItems().map(i => i.getURI?.()), uri);
    spec_helpers.assert.strictEqual(item.getURI(), uri);
    spec_helpers.assert.strictEqual(item.getTitle(), 'me/code#400');
    sub.dispose();
  });
  it('reconstitutes its original URI', () => {
    let item = new lib_items_issueishDetailItem.default(lib_items_issueishDetailItem.default.buildURI({
      ...params,
      number: 1337
    }), lib_items_issueishDetailItem.SubTab.BUILD_STATUS);
    let uri = lib_items_issueishDetailItem.default.buildURI({
      ...params,
      number: 1337
    });
    spec_helpers.assert.strictEqual(item.getURI(), uri);
    spec_helpers.assert.deepEqual(item.serialize(), {
      deserializer: `${lib_packageConfig.PACKAGE_NAME}:PaneItem`,
      uri,
      selectedTab: lib_items_issueishDetailItem.SubTab.BUILD_STATUS
    });
  });
  it('broadcasts title changes', () => {
    let item = build({
      owner: 'user',
      repo: 'repo',
      number: 1
    });
    spec_helpers.assert.strictEqual(item.getTitle(), 'user/repo#1');
    let handler = jasmine.createSpy('handler');
    let sub = item.onDidChangeTitle(handler);
    item.setTitle('SUP');
    spec_helpers.assert.strictEqual(handler.callCount, 1);
    spec_helpers.assert.strictEqual(item.getTitle(), 'SUP');
    item.setTitle('SUP');
    spec_helpers.assert.strictEqual(handler.callCount, 1);
    sub.dispose();
  });
  describe('its view', () => {
    let pool;
    let loginModel;
    let github;
    let atomGithubRepo;
    let atomAtomRepo;
    /** Every repository the container has read branches from, in order. */
    let branchReads;
    let issue = (owner, repo, number) => ({
      __typename: 'Issue',
      id: `${owner}/${repo}#${number}`,
      url: `https://github.com/${owner}/${repo}/issues/${number}`,
      state: 'OPEN',
      number,
      title: 'an issue',
      bodyHTML: '<a class="issue-link" href="https://github.com/you/switched/issues/2">link</a>',
      author: null,
      reactionGroups: [],
      viewerCanReact: false
    });
    let pullRequest = (owner, repo, number) => ({
      ...issue(owner, repo, number),
      __typename: 'PullRequest',
      url: `https://github.com/${owner}/${repo}/pull/${number}`,
      isCrossRepository: false,
      changedFiles: 0,
      baseRefName: 'master',
      headRefName: 'feature',
      countedCommits: {
        totalCount: 0
      },
      commits: spec_reviewFakes.page([]),
      recentCommits: {
        edges: []
      },
      headRepository: null,
      reviews: spec_reviewFakes.page([]),
      reviewThreads: spec_reviewFakes.page([])
    });
    beforeEach(async () => {
      jasmine.useRealClock();
      spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
      pool = new lib_models_workdirContextPool({
        window,
        workspace: atom.workspace
      });
      loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
      await loginModel.setToken(lib_models_endpoint.getEndpoint('github.com').getLoginAccount(), 'good-token');
      atomGithubRepo = pool.add(await spec_helpers.cloneRepository()).getRepository();
      await atomGithubRepo.getLoadPromise();
      await atomGithubRepo.addRemote('upstream', 'git@github.com:atom/github.git');
      atomAtomRepo = pool.add(await spec_helpers.cloneRepository()).getRepository();
      await atomAtomRepo.getLoadPromise();
      await atomAtomRepo.addRemote('upstream', 'https://github.com/atom/atom.git');
      github = spec_githubFakes.fakeGithub({
        issueishDetailContainerQuery: vars => ({
          data: {
            repository: {
              __typename: 'Repository',
              id: 'repo',
              name: vars.repoName,
              owner: {
                login: vars.repoOwner
              },
              issueish: (vars.repoName === 'prs' ? pullRequest : issue)(String(vars.repoOwner), String(vars.repoName), Number(vars.issueishNumber))
            }
          }
        })
      });
      branchReads = [];
      let getBranches = lib_models_repository.prototype.getBranches;
      spyOn(lib_models_repository.prototype, 'getBranches').andCallFake(function () {
        branchReads.push(this);
        return getBranches.call(this);
      });
    });
    afterEach(() => pool.clear());
    function render(item) {
      let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_items_issueishDetailItemView, {
        item: item,
        workdirContextPool: pool,
        loginModel: loginModel
      }));
      return result;
    }
    let open = overrides => {
      let item = build({
        host: 'github.com',
        ...overrides
      });
      return {
        item,
        ...render(item)
      };
    };
    /** The issueish the container most recently asked GitHub for. */
    let lastQueried = () => {
      let requests = github.requestsFor('issueishDetailContainerQuery');
      let {
        variables
      } = requests[requests.length - 1] ?? {
        variables: {}
      };
      return [variables.repoOwner, variables.repoName, variables.issueishNumber];
    };
    let waitForQuery = (owner, repo, number) => spec_helpers.waitForCondition(() => JSON.stringify(lastQueried()) === JSON.stringify([owner, repo, number]), `a query for ${owner}/${repo}#${number}`);
    let waitForRepository = repository => spec_helpers.waitForCondition(() => branchReads[branchReads.length - 1] === repository, 'the repository');
    /** Switches by running "open link in this tab" on a link to `url`. */
    async function switchTo(container, url) {
      await spec_helpers.waitForCondition(() => !!container.querySelector('.issue-link'), 'an issue link');
      let link = container.querySelector('.issue-link');
      link.dataset.url = url;
      atom.commands.dispatch(link, lib_packageConfig.commandName('open-link-in-this-tab'));
    }
    it('automatically switches when opened with an empty workdir', async () => {
      let {
        item
      } = open({
        owner: 'atom',
        repo: 'atom',
        number: 500,
        workdir: null
      });
      spec_helpers.assert.strictEqual(item.getWorkingDirectory(), '');
      await waitForRepository(atomAtomRepo);
    });
    it('switches to a different issueish', async () => {
      let {
        container
      } = open({
        owner: 'me',
        repo: 'original',
        number: 1
      });
      await waitForQuery('me', 'original', 1);
      await switchTo(container, 'https://github.com/you/switched/issues/2');
      await waitForQuery('you', 'switched', 2);
    });
    it('changes the active repository when its issueish changes', async () => {
      let {
        container
      } = open({
        owner: 'me',
        repo: 'original',
        number: 1
      });
      await waitForQuery('me', 'original', 1);
      await switchTo(container, 'https://github.com/atom/github/issues/2');
      await waitForQuery('atom', 'github', 2);
      await waitForRepository(atomGithubRepo);
      await switchTo(container, 'https://github.com/atom/atom/issues/100');
      await waitForQuery('atom', 'atom', 100);
      await waitForRepository(atomAtomRepo);
    });
    it('reverts to an absent repository when no matching repository is found', async () => {
      let {
        container
      } = open({
        owner: 'atom',
        repo: 'atom',
        number: 5,
        workdir: atomAtomRepo.getWorkingDirectoryPath()
      });
      await waitForRepository(atomAtomRepo);
      await switchTo(container, 'https://github.com/another/repo/issues/100');
      await waitForQuery('another', 'repo', 100);
      await spec_helpers.waitForCondition(() => branchReads[branchReads.length - 1]?.isAbsent(), 'an absent repository');
    });
    it('aborts a repository swap when pre-empted', async () => {
      let {
        container
      } = open({
        owner: 'another',
        repo: 'repo',
        number: 5
      });
      await waitForQuery('another', 'repo', 5);
      // Hold the first lookup until the second has finished.
      let getMatchingContext = pool.getMatchingContext.bind(pool);
      let release0 = () => {};
      let held = new Promise(resolve => release0 = resolve);
      spyOn(pool, 'getMatchingContext').andCallFake(async (host, owner, repo) => {
        if (repo === 'github') await held;
        return getMatchingContext(host, owner, repo);
      });
      await switchTo(container, 'https://github.com/atom/github/issues/100');
      await switchTo(container, 'https://github.com/atom/atom/issues/200');
      await waitForQuery('atom', 'atom', 200);
      release0();
      await new Promise(resolve => setTimeout(resolve, 200));
      spec_helpers.assert.deepEqual(lastQueried(), ['atom', 'atom', 200]);
      await waitForRepository(atomAtomRepo);
    });
    it('reverts to an absent repository when multiple potential repositories are found', async () => {
      let repo = pool.add(await spec_helpers.cloneRepository()).getRepository();
      await repo.getLoadPromise();
      await repo.addRemote('upstream', 'https://github.com/atom/atom.git');
      let {
        container
      } = open({
        owner: 'me',
        repo: 'original',
        number: 1
      });
      await waitForQuery('me', 'original', 1);
      await switchTo(container, 'https://github.com/atom/atom/issues/100');
      await waitForQuery('atom', 'atom', 100);
      await spec_helpers.waitForCondition(() => branchReads[branchReads.length - 1]?.isAbsent(), 'an absent repository');
    });
    it('preserves the current repository when switching if possible, even if others match', async () => {
      let repo = pool.add(await spec_helpers.cloneRepository()).getRepository();
      await repo.getLoadPromise();
      await repo.addRemote('upstream', 'https://github.com/atom/atom.git');
      let {
        container
      } = open({
        owner: 'atom',
        repo: 'atom',
        number: 1,
        workdir: repo.getWorkingDirectoryPath()
      });
      await waitForRepository(repo);
      await switchTo(container, 'https://github.com/atom/atom/issues/100');
      await waitForQuery('atom', 'atom', 100);
      await new Promise(resolve => setTimeout(resolve, 200));
      spec_helpers.assert.strictEqual(branchReads[branchReads.length - 1], repo);
    });
    it('keeps its original URI after switching', async () => {
      let {
        item,
        container
      } = open({
        owner: 'me',
        repo: 'original',
        number: 1337
      });
      let uri = item.getURI();
      await switchTo(container, 'https://github.com/you/switched/issues/2');
      await waitForQuery('you', 'switched', 2);
      spec_helpers.assert.strictEqual(item.getURI(), uri);
      spec_helpers.assert.strictEqual(item.serialize().uri, uri);
    });
    it('reports the issueish title to the item', async () => {
      let {
        item
      } = open({
        owner: 'user',
        repo: 'repo',
        number: 1
      });
      await spec_helpers.waitForCondition(() => item.getTitle() === 'Issue: user/repo#1 — an issue', 'the title');
    });
    describe('tab navigation', () => {
      it("opens the files tab if it isn't already opened", async () => {
        let {
          item,
          container
        } = open({
          owner: 'dolphin',
          repo: 'prs',
          number: 1337
        });
        await spec_helpers.waitForCondition(() => !!container.querySelector('.github-tab'), 'the tabs');
        item.openFilesTab({
          changedFilePath: 'dir/file',
          changedFilePosition: 100
        });
        await spec_helpers.waitForCondition(() => item.selectedTab === lib_items_issueishDetailItem.SubTab.FILES, 'the files tab');
        let selected = container.querySelector('.github-tab[aria-selected="true"]');
        spec_helpers.assert.match(selected.textContent, /Files/);
      });
      it('changes tabs when another is selected', async () => {
        let {
          item,
          container
        } = open({
          owner: 'dolphin',
          repo: 'prs',
          number: 1337
        });
        await spec_helpers.waitForCondition(() => !!container.querySelector('.github-tab'), 'the tabs');
        item.openFilesTab({
          changedFilePath: 'anotherfile',
          changedFilePosition: 420
        });
        await spec_helpers.waitForCondition(() => item.selectedTab === lib_items_issueishDetailItem.SubTab.FILES, 'the files tab');
        index.fireEvent.click(container.querySelectorAll('.github-tab')[lib_items_issueishDetailItem.SubTab.BUILD_STATUS]);
        await spec_helpers.waitForCondition(() => item.selectedTab === lib_items_issueishDetailItem.SubTab.BUILD_STATUS, 'the build status tab');
      });
    });
  });
});
