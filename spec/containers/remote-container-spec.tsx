import RemoteContainer from '../../lib/containers/remote-container';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import Branch, { NULL_BRANCH } from '../../lib/models/branch';
import BranchSet from '../../lib/models/branch-set';
import { getEndpoint } from '../../lib/models/endpoint';
import Remote from '../../lib/models/remote';
import RemoteSet from '../../lib/models/remote-set';

import { fakeGithub } from '../github-fakes';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: a fake GitHub answers the query. "Renders the controller"
// checks that the searches it renders arrive, since the repository it passes
// down isn't otherwise visible.

describe('RemoteContainer', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });

  function build() {
    let origin = new Remote('origin', 'git@github.com:atom/github.git');
    let { container } = renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <RemoteContainer
          endpoint={getEndpoint('github.com')}
          token="good-token"
          refresher={{} as never}
          pushInProgress={false}
          workingDirectory="/some/dir"
          remote={origin}
          remotes={new RemoteSet([origin])}
          branches={new BranchSet([new Branch('master', NULL_BRANCH, NULL_BRANCH, true)] as never)}
          aheadCount={0}
          handleLogin={() => {}}
          handleLogout={() => {}}
          onPushBranch={() => {}}
        />
      </GithubClientProvider>
    ));
    return { container, find: (selector: string) => container.querySelector(selector) };
  }

  it('renders a loading spinner while the GraphQL query is being performed', async () => {
    let github = fakeGithub();
    (github.fetch as jasmine.Spy).andReturn(new Promise(() => {}));
    let { find } = build();
    await waitForCondition(() => !!find('.github-Loader'), 'the spinner');
  });

  it('renders an error message if the GraphQL query fails', async () => {
    fakeGithub({ remoteContainerQuery: () => ({ errors: [{ message: 'oh no!' }] }) });
    let { container } = build();
    await waitForCondition(() => (container.textContent ?? '').includes('oh no!'), 'the error');
  });

  it('renders the controller once results have arrived', async () => {
    let github = fakeGithub({
      remoteContainerQuery: () => ({ data: { repository: { id: 'the-repo', defaultBranchRef: { prefix: 'refs/heads/', name: 'devel' } } } }),
      issueishSearchContainerQuery: () => ({ data: { search: { issueCount: 0, nodes: [] } } })
    });
    let { find } = build();
    await waitForCondition(() => !!find('.github-IssueishSearch'), 'the searches');
    assert.deepEqual(github.requestsFor('remoteContainerQuery')[0].variables, { owner: 'atom', name: 'github' });
  });
});
