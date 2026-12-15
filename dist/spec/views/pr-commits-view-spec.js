'use strict';

var index = require('../../index5.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_views_prCommitsView = require('../../lib/views/pr-commits-view.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var spec_reviewFakes = require('../review-fakes.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../graphql.web.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../lib/atom-environment.js');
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
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../index3.js');
require('../../lib/graphql/index.js');
require('../../lib/queries/keys.js');
require('../../lib/views/pr-commit-view.js');
require('../../moment.js');
require('../../lib/emoji.js');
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

// Port change: the view loads its own commits by URL (a fake GitHub answers),
// and "Load more" fetches the next page instead of calling Relay's loadMore.
describe('PullRequestCommitsView', () => {
  let commit = i => ({
    commit: {
      id: `commit${i}`,
      committer: {
        avatarUrl: '',
        name: 'someone',
        date: '2026-01-01T00:00:00Z'
      },
      messageHeadline: `commit ${i}`,
      messageBody: '',
      shortSha: `sha${i}`,
      sha: `sha${i}`,
      url: ''
    }
  });
  /** Answers with `pages[n]` for the nth request. */
  function answer(pages) {
    let github = spec_githubFakes.fakeGithub({
      prCommitsViewQuery: vars => {
        let index = vars.commitCursor ? Number(String(vars.commitCursor).replace('end', '')) : 0;
        let {
          nodes,
          hasNextPage
        } = pages[index];
        return {
          data: {
            resource: {
              __typename: 'PullRequest',
              url: 'https://github.com/a/b/pull/1',
              commits: spec_reviewFakes.page(nodes.map(commit), {
                hasNextPage,
                endCursor: hasNextPage ? `end${index + 1}` : null
              })
            }
          }
        };
      }
    });
    return github;
  }
  function build() {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(lib_views_prCommitsView.default, {
          pullRequest: {
            url: 'https://github.com/a/b/pull/1'
          },
          onBranch: false,
          openCommit: () => {}
        });
      }
    }));
    let commits = () => container.querySelectorAll('.github-PrCommitView-container').length;
    let loadMore = () => container.querySelector('.github-PrCommitsView-load-more-button');
    return {
      commits,
      loadMore
    };
  }
  beforeEach(() => {
    jasmine.useRealClock();
  });
  it('renders commits', async () => {
    answer([{
      nodes: [0, 1],
      hasNextPage: false
    }]);
    let {
      commits
    } = build();
    await spec_helpers.waitForCondition(() => commits() === 2, 'two commits');
  });
  describe('load more button', () => {
    it('is not rendered if there are no more commits', async () => {
      answer([{
        nodes: [0, 1],
        hasNextPage: false
      }]);
      let {
        commits,
        loadMore
      } = build();
      await spec_helpers.waitForCondition(() => commits() === 2, 'two commits');
      spec_helpers.assert.isNull(loadMore());
    });
    it('is rendered if there are more commits', async () => {
      answer([{
        nodes: [0, 1],
        hasNextPage: true
      }, {
        nodes: [2],
        hasNextPage: false
      }]);
      let {
        commits,
        loadMore
      } = build();
      await spec_helpers.waitForCondition(() => commits() === 2, 'two commits');
      spec_helpers.assert.isNotNull(loadMore());
      spec_helpers.assert.strictEqual(loadMore().textContent, 'Load more');
    });
    it('loads the next page when load more button is clicked', async () => {
      let github = answer([{
        nodes: [0, 1],
        hasNextPage: true
      }, {
        nodes: [2],
        hasNextPage: false
      }]);
      let {
        commits,
        loadMore
      } = build();
      await spec_helpers.waitForCondition(() => !!loadMore(), 'the button');
      spec_helpers.assert.lengthOf(github.requestsFor('prCommitsViewQuery'), 1);
      index.fireEvent.click(loadMore());
      await spec_helpers.waitForCondition(() => commits() === 3, 'three commits');
      spec_helpers.assert.strictEqual(github.requestsFor('prCommitsViewQuery')[1].variables.commitCursor, 'end1');
      spec_helpers.assert.isNull(loadMore());
    });
  });
});
