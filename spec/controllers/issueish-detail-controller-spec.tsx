import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import IssueishDetailController from '../../lib/controllers/issueish-detail-controller';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import CommitDetailItem from '../../lib/items/commit-detail-item';
import { SubTab } from '../../lib/items/issueish-detail-item';
import ReviewsItem from '../../lib/items/reviews-item';
import Branch from '../../lib/models/branch';
import BranchSet from '../../lib/models/branch-set';
import { getEndpoint } from '../../lib/models/endpoint';
import Remote from '../../lib/models/remote';
import RemoteSet from '../../lib/models/remote-set';
import Repository from '../../lib/models/repository';

import { fakeGithub } from '../github-fakes';
import { assert, buildRepository, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof IssueishDetailController>;

// Port changes: actions are driven through the rendered views (the reviews
// footer's button, a commit headline in the Commits tab) instead of calling a
// child's prop, and `workspace.open` is spied on instead of registering
// openers. Dropped: openCommit's "reports an event" (telemetry removed).

describe('IssueishDetailController', () => {
  let localRepository: Repository;
  let github: ReturnType<typeof fakeGithub>;

  beforeEach(async () => {
    jasmine.useRealClock();
    github = fakeGithub();
    localRepository = await buildRepository(await cloneRepository());
  });

  let author = { login: 'author0', avatarUrl: 'https://example.com/a.png', url: 'https://github.com/author0' };
  let issue = (overrides: object = {}) => ({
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
        committer: { avatarUrl: '', name: 'someone', date: '2026-01-01T00:00:00Z' },
        messageHeadline: 'a commit',
        messageBody: '',
        shortSha: '1234',
        sha: '1234',
        url: 'https://github.com/ownername/reponame/commit/1234'
      }
    }
  };
  let pullRequest = (overrides: object = {}) => ({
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
    countedCommits: { totalCount: 1 },
    author,
    commits: { pageInfo: { endCursor: null, hasNextPage: false }, edges: [commitEdge] },
    recentCommits: { edges: [] },
    headRepository: {
      name: 'reponame',
      url: 'https://github.com/ownername/reponame',
      sshUrl: 'git@github.com:ownername/reponame.git',
      owner: { login: 'ownername' }
    },
    reactionGroups: [],
    viewerCanReact: false,
    ...overrides
  });
  let repository = (issueish: object | null, overrides: object = {}) => ({
    __typename: 'Repository',
    id: 'repo0',
    name: 'reponame',
    owner: { login: 'ownername' },
    issueish,
    ...overrides
  });

  function build(overrides: Partial<Props> = {}) {
    let [props, setProps] = createStore<Props>({
      repository: repository(pullRequest()) as never,
      localRepository,
      branches: new BranchSet(),
      remotes: new RemoteSet(),
      isMerging: false,
      isRebasing: false,
      isAbsent: false,
      isLoading: false,
      isPresent: true,
      workdirPath: localRepository.getWorkingDirectoryPath()!,
      issueishNumber: 100,
      reviewCommentsLoading: false,
      reviewCommentsTotalCount: 0,
      reviewCommentsResolvedCount: 0,
      reviewCommentThreads: [],
      endpoint: getEndpoint('github.com'),
      onTitleChange: () => {},
      switchToIssueish: async () => {},
      destroy: () => {},
      refresh: async () => {},
      isRefreshing: false,
      itemType: 'IssueishDetailItem',
      refEditor: () => {},
      selectedTab: SubTab.OVERVIEW,
      onTabSelected: () => {},
      onOpenFilesTab: () => ({ dispose() {} }) as never,
      ...overrides
    } as Props);
    let result = renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <IssueishDetailController {...props} />
      </GithubClientProvider>
    ));
    let find = (selector: string) => result.container.querySelector<HTMLElement>(selector);
    return { ...result, setProps, find };
  }

  it('updates the pane title for a pull request on mount', () => {
    let onTitleChange = jasmine.createSpy('onTitleChange');
    build({ onTitleChange });
    assert.strictEqual(onTitleChange.mostRecentCall.args[0], 'PR: ownername/reponame#12 — the title');
  });

  it('updates the pane title for an issue on mount', () => {
    let onTitleChange = jasmine.createSpy('onTitleChange');
    build({ onTitleChange, repository: repository(issue()) as never });
    assert.strictEqual(onTitleChange.mostRecentCall.args[0], 'Issue: ownername/reponame#34 — the title');
  });

  it('updates the pane title on update', () => {
    let onTitleChange = jasmine.createSpy('onTitleChange');
    let { setProps } = build({ onTitleChange });
    assert.strictEqual(onTitleChange.mostRecentCall.args[0], 'PR: ownername/reponame#12 — the title');

    setProps({
      repository: repository(pullRequest({ number: 34 }), { name: 'different', owner: { login: 'new' } }) as never
    });
    assert.strictEqual(onTitleChange.mostRecentCall.args[0], 'PR: new/different#34 — the title');
  });

  it('leaves the title alone and renders a message if no repository was found', () => {
    let onTitleChange = jasmine.createSpy('onTitleChange');
    let { container } = build({ onTitleChange, repository: null as never, issueishNumber: 123 });
    assert.isFalse(onTitleChange.wasCalled);
    assert.match(container.textContent!, /#123 not found/);
  });

  it('leaves the title alone and renders a message if no issueish was found', () => {
    let onTitleChange = jasmine.createSpy('onTitleChange');
    let { container } = build({ onTitleChange, repository: repository(null) as never, issueishNumber: 123 });
    assert.isFalse(onTitleChange.wasCalled);
    assert.match(container.textContent!, /#123 not found/);
  });

  it('opens a CommitDetailItem in the workspace from openCommit', async () => {
    let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve({}) as never);
    // The Commits tab fetches its own commits.
    github.handlers.prCommitsViewQuery = () => ({
      data: { resource: { __typename: 'PullRequest', url: pullRequest().url, commits: pullRequest().commits } }
    });
    // The headline is a button only when the pull request is checked out.
    let upstream = Branch.createRemoteTracking('remotes/origin/feature', 'origin', 'refs/heads/feature');
    let { find } = build({
      branches: new BranchSet([new Branch('feature', upstream, upstream, true)] as never),
      remotes: new RemoteSet([new Remote('origin', 'git@github.com:ownername/reponame.git')]),
      selectedTab: SubTab.COMMITS
    });

    await waitForCondition(() => !!find('button.github-PrCommitView-messageHeadline'), 'the commit button');
    fireEvent.click(find('button.github-PrCommitView-messageHeadline')!);

    await waitForCondition(() => open.wasCalled, 'the open');
    assert.strictEqual(
      open.mostRecentCall.args[0],
      CommitDetailItem.buildURI(localRepository.getWorkingDirectoryPath()!, '1234')
    );
  });

  describe('openReviews', () => {
    let openFromFooter = async (overrides: Partial<Props>) => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve({}) as never);
      let { find } = build({ endpoint: getEndpoint('github.enterprise.horse'), issueishNumber: 100, ...overrides });
      fireEvent.click(find('.github-ReviewsFooterView-openReviewsButton')!);
      await waitForCondition(() => open.wasCalled, 'the open');
      return open.mostRecentCall.args[0];
    };

    it('opens a ReviewsItem corresponding to our pull request', async () => {
      let workdir = localRepository.getWorkingDirectoryPath()!;
      assert.strictEqual(
        await openFromFooter({ workdirPath: workdir }),
        ReviewsItem.buildURI({ host: 'github.enterprise.horse', owner: 'ownername', repo: 'reponame', number: '100', workdir })
      );
    });

    it('opens a ReviewsItem for a pull request that has no local workdir', async () => {
      assert.strictEqual(
        await openFromFooter({ workdirPath: undefined }),
        ReviewsItem.buildURI({ host: 'github.enterprise.horse', owner: 'ownername', repo: 'reponame', number: '100' })
      );
    });
  });
});
