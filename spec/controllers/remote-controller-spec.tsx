import { fireEvent } from '@solidjs/testing-library';

import RemoteController from '../../lib/controllers/remote-controller';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import Branch from '../../lib/models/branch';
import BranchSet from '../../lib/models/branch-set';
import { getEndpoint } from '../../lib/models/endpoint';
import Remote from '../../lib/models/remote';
import RemoteSet from '../../lib/models/remote-set';

import { fakeGithub } from '../github-fakes';
import { assert, useSpecTimeout, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: `onCreatePr` is reached through the creation tile's button.
// Dropped: "increments a counter when onCreatePr is called" (telemetry).

describe('RemoteController', () => {
  useSpecTimeout(15000);
  let remote = new Remote('origin', 'git@github.com:atom/github');

  beforeEach(() => {
    jasmine.useRealClock();
    fakeGithub({
      currentPullRequestContainerQuery: () => ({ data: { repository: { ref: { associatedPullRequests: { totalCount: 0, nodes: [] } } } } }),
      issueishSearchContainerQuery: () => ({ data: { search: { issueCount: 0, nodes: [] } } })
    });
  });

  function build() {
    let upstream = Branch.createRemoteTracking('refs/remotes/origin/feature', 'origin', 'refs/heads/feature');
    let { container } = renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <RemoteController
          repository={{ id: 'repo0', defaultBranchRef: { prefix: 'refs/heads/', name: 'master' } }}
          endpoint={getEndpoint('github.com')}
          token="good-token"
          workingDirectory="/some/dir"
          remote={remote}
          remotes={new RemoteSet([remote])}
          branches={new BranchSet([new Branch('feature', upstream, upstream, true)] as never)}
          aheadCount={0}
          pushInProgress={false}
          onPushBranch={() => {}}
        />
      </GithubClientProvider>
    ));
    return { container, find: (selector: string) => container.querySelector<HTMLElement>(selector) };
  }

  it('handles error when onCreatePr fails', async () => {
    let openExternal = spyOn(atom, 'openExternal').andReturn(Promise.reject(new Error('oh noes')));
    let errors: unknown[] = [];
    let onError = (event: PromiseRejectionEvent) => {
      errors.push(event.reason);
      event.preventDefault();
    };
    window.addEventListener('unhandledrejection', onError);
    try {
      let { find } = build();
      await waitForCondition(() => !!find('.github-CreatePullRequestTile-createPr'), 'the button');
      fireEvent.click(find('.github-CreatePullRequestTile-createPr')!);
      await waitForCondition(() => openExternal.wasCalled, 'the open');
      assert.include(openExternal.mostRecentCall.args[0], 'https://github.com/atom/github/compare/feature');
    } finally {
      window.removeEventListener('unhandledrejection', onError);
    }
  });

  it('renders issueish searches', async () => {
    let { find } = build();
    await waitForCondition(() => !!find('.github-IssueishSearch'), 'the searches');
    let titles = Array.from(find('.github-IssueishSearch')!.querySelectorAll('.github-Accordion--leftTitle'), (el) => el.textContent);
    assert.deepEqual(titles, ['Checked out pull request', 'Open pull requests']);
  });
});
