import http from 'http';
import { AddressInfo } from 'net';

import GitShellOutStrategy from '../../lib/git-shell-out-strategy';
import { commandName } from '../../lib/package-config';

import { fakeGithub } from '../github-fakes';
import { assert, useSpecTimeout, waitForCondition } from '../helpers';
import { pullRequestResult } from '../issueish-fakes';
import { page } from '../review-fakes';
import { IntegrationContext, markNotFirstRun, setup, teardown } from './helpers';

// Port changes: GitHub is faked at `fetch` (answering each GraphQL operation
// by name) instead of through Relay's network layer, and the git server is a
// plain `http` server instead of `hock`. Elements are found in the DOM.

describe('integration: check out a pull request', () => {
  let context: IntegrationContext;
  let git: GitShellOutStrategy;
  let server: http.Server;
  let github: ReturnType<typeof fakeGithub>;

  useSpecTimeout(30000);

  let repository = { __typename: 'Repository', id: 'repository0', name: 'repo', owner: { login: 'owner' } };
  let searchResult = (number: number) => ({
    ...pullRequestResult({ number, states: null }),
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
    countedCommits: { totalCount: 1 },
    author: { login: 'author0', avatarUrl: '', url: 'https://github.com/author0' },
    commits: page([]),
    recentCommits: { edges: [] },
    headRepository: {
      name: 'repo',
      url: 'https://github.com/owner/repo',
      sshUrl: 'git@github.com:owner/repo.git',
      owner: { login: 'owner' }
    },
    reactionGroups: [],
    viewerCanReact: false,
    reviews: page([]),
    reviewThreads: page([])
  };

  beforeEach(async () => {
    github = fakeGithub({
      githubTabHeaderContainerQuery: () => ({
        data: { viewer: { name: 'Me', email: 'me@example.com', avatarUrl: '', login: 'me' } }
      }),
      remoteContainerQuery: () => ({
        data: { repository: { id: 'repository0', defaultBranchRef: { prefix: 'refs/heads/', name: 'master' } } }
      }),
      currentPullRequestContainerQuery: () => ({
        data: { repository: { ref: { associatedPullRequests: { totalCount: 0, nodes: [] } } } }
      }),
      issueishSearchContainerQuery: () => ({
        data: { search: { issueCount: 10, nodes: [0, 1, 2].map(searchResult) } }
      }),
      issueishDetailContainerQuery: () => ({ data: { repository: { ...repository, issueish: pullRequest } } })
    });

    context = await setup({ initialRoots: ['three-files'], initConfigDir: markNotFirstRun });
    await context.loginModel.setToken('https://api.github.com', 'good-token');

    git = new GitShellOutStrategy(context.projectDirs[0]);
    await git.exec(['remote', 'add', 'dotcom', 'https://github.com/owner/repo.git']);

    // Advertises one ref, `pr-head`, at a commit the fixture already has, so a
    // fetch needs no pack. Only the first advertisement succeeds.
    let advertisement =
      '001e# service=git-upload-pack\n' +
      '0000' +
      '005b66d11860af6d28eb38349ef83de475597cb0e8b4 HEAD\0multi_ack symref=HEAD:refs/heads/pr-head\n' +
      '004066d11860af6d28eb38349ef83de475597cb0e8b4 refs/heads/pr-head\n' +
      '0000';
    let advertised = false;
    server = http.createServer((req, res) => {
      if (req.method === 'GET' && req.url === '/owner/repo.git/info/refs?service=git-upload-pack' && !advertised) {
        advertised = true;
        res.writeHead(200, { 'Content-Type': 'application/x-git-upload-pack-advertisement' });
        res.end(advertisement);
      } else {
        res.writeHead(400);
        res.end();
      }
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    let { address, port } = server.address() as AddressInfo;
    // The full repository URL, so that this rule is the longest match and wins
    // over any `insteadOf` for github.com in the user's global git config.
    await git.setConfig(`url.http://${address}:${port}/owner/repo.git.insteadOf`, 'https://github.com/owner/repo.git');
  });

  afterEach(async () => {
    await teardown(context);
    await new Promise((resolve) => server.close(resolve));
  });

  afterEach(function (this: { results(): { failedCount: number } }) {
    if (this.results().failedCount > 0) console.error('GraphQL requests:', github.requests.map((r) => r.name).join(', '));
  });

  it('opens a pane item for a pull request by clicking on an entry in the GitHub tab', async () => {
    await atom.commands.dispatch(context.workspaceElement, commandName('toggle-github-tab'));
    try {
      await waitForCondition(() => document.querySelector('.github-IssueishList-item'), 'the pull request list', 10000);
    } catch (e) {
      throw new Error(`${e}; requests: ${JSON.stringify(github.requests.map((r) => [r.name, r.variables]))}`);
    }

    let prOne = Array.from(document.querySelectorAll<HTMLElement>('.github-Accordion-listItem')).find(
      (li) => li.querySelector('.github-IssueishList-item--number')?.textContent === '#1'
    );
    prOne!.click();

    await waitForCondition(
      () => (atom.workspace.getActivePaneItem() as { getTitle?(): string } | undefined)?.getTitle?.().includes('PR: owner/repo#1 — Pull Request 1'),
      'the pull request pane item'
    );
    assert.strictEqual(document.querySelector('.github-IssueishDetailView-title')?.textContent, 'Pull Request 1');

    document.querySelector<HTMLElement>('.github-IssueishDetailView-checkoutButton')!.click();

    await waitForCondition(async () => {
      let branches = await git.getBranches();
      return branches.find((b) => b.head)?.name === 'pr-1/owner/pr-head';
    }, 'the pull request branch to be checked out');

    await waitForCondition(
      () => document.querySelector('.github-IssueishDetailView-checkoutButton--current'),
      'the checkout button to show the current branch'
    );
  });
});
