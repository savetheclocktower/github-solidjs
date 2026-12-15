'use strict';

var http = require('http');
var lib_models_repositoryStates_state = require('../../composite-git-strategy.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_issueishFakes = require('../issueish-fakes.js');
var spec_reviewFakes = require('../review-fakes.js');
var spec_integration_helpers = require('./helpers.js');
require('os');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../package-json.js');
require('../../lib/models/author.js');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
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
require('../../web.js');
require('../../solid.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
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

// Port changes: GitHub is faked at `fetch` (answering each GraphQL operation
// by name) instead of through Relay's network layer, and the git server is a
// plain `http` server instead of `hock`. Elements are found in the DOM.
describe('integration: check out a pull request', () => {
  let context;
  let git;
  let server;
  let github;
  spec_helpers.useSpecTimeout(30000);
  let repository = {
    __typename: 'Repository',
    id: 'repository0',
    name: 'repo',
    owner: {
      login: 'owner'
    }
  };
  let searchResult = number => ({
    ...spec_issueishFakes.pullRequestResult({
      number,
      states: null
    }),
    url: `https://github.com/owner/repo/pull/${number}`,
    repository
  });
  let pullRequest = {
    __typename: 'PullRequest',
    id: 'pr1',
    url: 'https://github.com/owner/repo/pull/1',
    isCrossRepository: false,
    changedFiles: 0,
    state: 'OPEN',
    number: 1,
    title: 'Pull Request 1',
    bodyHTML: '',
    baseRefName: 'master',
    headRefName: 'pr-head',
    countedCommits: {
      totalCount: 1
    },
    author: {
      login: 'author0',
      avatarUrl: '',
      url: 'https://github.com/author0'
    },
    commits: spec_reviewFakes.page([]),
    recentCommits: {
      edges: []
    },
    headRepository: {
      name: 'repo',
      url: 'https://github.com/owner/repo',
      sshUrl: 'git@github.com:owner/repo.git',
      owner: {
        login: 'owner'
      }
    },
    reactionGroups: [],
    viewerCanReact: false,
    reviews: spec_reviewFakes.page([]),
    reviewThreads: spec_reviewFakes.page([])
  };
  beforeEach(async () => {
    github = spec_githubFakes.fakeGithub({
      githubTabHeaderContainerQuery: () => ({
        data: {
          viewer: {
            name: 'Me',
            email: 'me@example.com',
            avatarUrl: '',
            login: 'me'
          }
        }
      }),
      remoteContainerQuery: () => ({
        data: {
          repository: {
            id: 'repository0',
            defaultBranchRef: {
              prefix: 'refs/heads/',
              name: 'master'
            }
          }
        }
      }),
      currentPullRequestContainerQuery: () => ({
        data: {
          repository: {
            ref: {
              associatedPullRequests: {
                totalCount: 0,
                nodes: []
              }
            }
          }
        }
      }),
      issueishSearchContainerQuery: () => ({
        data: {
          search: {
            issueCount: 10,
            nodes: [0, 1, 2].map(searchResult)
          }
        }
      }),
      issueishDetailContainerQuery: () => ({
        data: {
          repository: {
            ...repository,
            issueish: pullRequest
          }
        }
      })
    });
    context = await spec_integration_helpers.setup({
      initialRoots: ['three-files'],
      initConfigDir: spec_integration_helpers.markNotFirstRun
    });
    await context.loginModel.setToken('https://api.github.com', 'good-token');
    git = new lib_models_repositoryStates_state.GitShellOutStrategy(context.projectDirs[0]);
    await git.exec(['remote', 'add', 'dotcom', 'https://github.com/owner/repo.git']);
    // Advertises one ref, `pr-head`, at a commit the fixture already has, so a
    // fetch needs no pack. Only the first advertisement succeeds.
    let advertisement = '001e# service=git-upload-pack\n' + '0000' + '005b66d11860af6d28eb38349ef83de475597cb0e8b4 HEAD\0multi_ack symref=HEAD:refs/heads/pr-head\n' + '004066d11860af6d28eb38349ef83de475597cb0e8b4 refs/heads/pr-head\n' + '0000';
    let advertised = false;
    server = http.createServer((req, res) => {
      if (req.method === 'GET' && req.url === '/owner/repo.git/info/refs?service=git-upload-pack' && !advertised) {
        advertised = true;
        res.writeHead(200, {
          'Content-Type': 'application/x-git-upload-pack-advertisement'
        });
        res.end(advertisement);
      } else {
        res.writeHead(400);
        res.end();
      }
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    let {
      address,
      port
    } = server.address();
    // The full repository URL, so that this rule is the longest match and wins
    // over any `insteadOf` for github.com in the user's global git config.
    await git.setConfig(`url.http://${address}:${port}/owner/repo.git.insteadOf`, 'https://github.com/owner/repo.git');
  });
  afterEach(async () => {
    await spec_integration_helpers.teardown(context);
    await new Promise(resolve => server.close(resolve));
  });
  afterEach(function () {
    if (this.results().failedCount > 0) console.error('GraphQL requests:', github.requests.map(r => r.name).join(', '));
  });
  it('opens a pane item for a pull request by clicking on an entry in the GitHub tab', async () => {
    await atom.commands.dispatch(context.workspaceElement, lib_packageConfig.commandName('toggle-github-tab'));
    try {
      await spec_helpers.waitForCondition(() => document.querySelector('.github-IssueishList-item'), 'the pull request list', 10000);
    } catch (e) {
      throw new Error(`${e}; requests: ${JSON.stringify(github.requests.map(r => [r.name, r.variables]))}`);
    }
    let prOne = Array.from(document.querySelectorAll('.github-Accordion-listItem')).find(li => li.querySelector('.github-IssueishList-item--number')?.textContent === '#1');
    prOne.click();
    await spec_helpers.waitForCondition(() => atom.workspace.getActivePaneItem()?.getTitle?.().includes('PR: owner/repo#1 — Pull Request 1'), 'the pull request pane item');
    spec_helpers.assert.strictEqual(document.querySelector('.github-IssueishDetailView-title')?.textContent, 'Pull Request 1');
    document.querySelector('.github-IssueishDetailView-checkoutButton').click();
    await spec_helpers.waitForCondition(async () => {
      let branches = await git.getBranches();
      return branches.find(b => b.head)?.name === 'pr-1/owner/pr-head';
    }, 'the pull request branch to be checked out');
    await spec_helpers.waitForCondition(() => document.querySelector('.github-IssueishDetailView-checkoutButton--current'), 'the checkout button to show the current branch');
  });
});
