import CurrentPullRequestContainer from '../../lib/containers/current-pull-request-container';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import Branch, { NULL_BRANCH } from '../../lib/models/branch';
import BranchSet from '../../lib/models/branch-set';
import Remote from '../../lib/models/remote';
import RemoteSet from '../../lib/models/remote-set';

import { fakeGithub } from '../github-fakes';
import { assert, waitForCondition } from '../helpers';
import { pullRequestResult } from '../issueish-fakes';
import { renderWithPulsar } from '../render';

// Port changes: a fake GitHub answers the query, and the list is read from
// the DOM. "Filters out pull requests opened on different repositories"
// checks which results are listed instead of calling the filter.

type Props = Parameters<typeof CurrentPullRequestContainer>[0];

describe('CurrentPullRequestContainer', () => {
  let origin = new Remote('origin', 'git@github.com:atom/github.git');
  let upstream = Branch.createRemoteTracking('refs/remotes/origin/master', 'origin', 'refs/heads/master');

  beforeEach(() => {
    jasmine.useRealClock();
  });

  function build(overrides: Partial<Props> = {}) {
    let { container } = renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <CurrentPullRequestContainer
          repository={{ id: 'repo0', defaultBranchRef: { prefix: 'refs/heads/', name: 'master' } }}
          token="good-token"
          endpoint={origin.getEndpoint()!}
          remote={origin}
          remotes={new RemoteSet([origin])}
          branches={new BranchSet([new Branch('master', upstream, upstream, true)] as never)}
          aheadCount={0}
          pushInProgress={false}
          onOpenIssueish={async () => ({})}
          onOpenReviews={async () => ({})}
          onCreatePr={() => {}}
          {...overrides}
        />
      </GithubClientProvider>
    ));
    let find = (selector: string) => container.querySelector<HTMLElement>(selector);
    let numbers = () => Array.from(container.querySelectorAll('.github-IssueishList-item--number'), (el) => el.textContent);
    return { container, find, numbers };
  }

  let response = (nodes: object[] | null) => ({
    data: { repository: nodes === null ? null : { ref: { associatedPullRequests: { totalCount: nodes.length, nodes } } } }
  });
  let pr = (number: number, repositoryId = 'repo0') => ({
    ...pullRequestResult({ number, states: null }),
    repository: { id: repositoryId, name: 'github', owner: { login: 'atom' } }
  });

  /** Checks that nothing was asked of GitHub and the list is empty, not loading. */
  async function expectNoQuery(overrides: Partial<Props>) {
    let github = fakeGithub();
    let { find, numbers } = build(overrides);
    await new Promise((resolve) => setTimeout(resolve, 200));
    assert.lengthOf(github.requestsFor('currentPullRequestContainerQuery'), 0);
    assert.isNotNull(find('.github-Accordion'), 'the list is shown');
    assert.isNull(find('.github-IssueishList-loading'));
    assert.lengthOf(numbers(), 0);
  }

  it('performs no query without a head branch', async () => {
    await expectNoQuery({ branches: new BranchSet() });
  });

  it('performs no query without an upstream remote', async () => {
    await expectNoQuery({ branches: new BranchSet([new Branch('local', NULL_BRANCH, NULL_BRANCH, true)] as never) });
  });

  it('performs no query without a valid push remote', async () => {
    let tracking = Branch.createRemoteTracking('remotes/nope/wat', 'nope', 'wat');
    await expectNoQuery({ branches: new BranchSet([new Branch('local', NULL_BRANCH, tracking, true)] as never) });
  });

  it('performs no query without a push remote on GitHub', async () => {
    let tracking = Branch.createRemoteTracking('remotes/elsewhere/wat', 'elsewhere', 'wat');
    await expectNoQuery({
      branches: new BranchSet([new Branch('local', NULL_BRANCH, tracking, true)] as never),
      remotes: new RemoteSet([new Remote('elsewhere', 'git@elsewhere.wtf:atom/github.git')])
    });
  });

  it('passes an empty result list and an isLoading prop to the controller while loading', async () => {
    let github = fakeGithub();
    (github.fetch as jasmine.Spy).andReturn(new Promise(() => {}));
    let { find, numbers } = build();
    await waitForCondition(() => !!find('.github-IssueishList-loading'), 'the loading tile');
    assert.lengthOf(numbers(), 0);
  });

  it('passes an empty result list and an error prop to the controller when errored', async () => {
    spyOn(console, 'error');
    fakeGithub({ currentPullRequestContainerQuery: () => ({ errors: [{ message: 'oh no' }] }) });
    let { find, numbers } = build();
    await waitForCondition(() => !!find('.github-QueryErrorTile'), 'the error tile');
    assert.lengthOf(numbers(), 0);
  });

  it('passes a configured pull request creation tile to the controller', async () => {
    fakeGithub({ currentPullRequestContainerQuery: () => response([]) });
    let home = new Remote('home', 'git@github.com:atom/atom.git');
    let homeUpstream = Branch.createRemoteTracking('refs/remotes/home/feature', 'home', 'refs/heads/feature');
    let { find } = build({
      remote: home,
      remotes: new RemoteSet([home]),
      branches: new BranchSet([new Branch('feature', homeUpstream, homeUpstream, true)] as never),
      aheadCount: 2
    });
    // Ahead of an upstream with no PR: the tile offers to open one.
    await waitForCondition(() => !!find('.github-CreatePullRequestTile-createPr'), 'the creation tile');
  });

  it('passes no results if the repository is not found', async () => {
    fakeGithub({ currentPullRequestContainerQuery: () => response(null) });
    let { find, numbers } = build();
    await waitForCondition(() => !!find('.github-Accordion') && !find('.github-IssueishList-loading'), 'the list');
    await new Promise((resolve) => setTimeout(resolve, 200));
    assert.isNull(find('.github-QueryErrorTile'));
    assert.lengthOf(numbers(), 0);
  });

  it('passes results to the controller', async () => {
    let github = fakeGithub({ currentPullRequestContainerQuery: () => response([pr(1), pr(2), pr(3)]) });
    let { numbers } = build();
    await waitForCondition(() => numbers().length === 3, 'three results');
    let { variables } = github.requestsFor('currentPullRequestContainerQuery')[0];
    assert.deepEqual([variables.headOwner, variables.headName, variables.headRef], ['atom', 'github', 'refs/heads/master']);
  });

  it('filters out pull requests opened on different repositories', async () => {
    fakeGithub({ currentPullRequestContainerQuery: () => response([pr(1, 'repo0'), pr(2, 'someone-else')]) });
    let { numbers } = build();
    await waitForCondition(() => numbers().length > 0, 'the results');
    await new Promise((resolve) => setTimeout(resolve, 100));
    assert.deepEqual(numbers(), ['#1']);
  });
});
