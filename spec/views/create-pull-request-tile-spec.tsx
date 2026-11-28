import { ComponentProps } from 'solid-js';

import Branch, { NULL_BRANCH } from '../../lib/models/branch';
import BranchSet from '../../lib/models/branch-set';
import Remote from '../../lib/models/remote';
import CreatePullRequestTile from '../../lib/views/create-pull-request-tile';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof CreatePullRequestTile>;

// Port change: the in-progress label uses an ellipsis character ("Pushing…")
// where the original used three periods.

describe('CreatePullRequestTile', () => {
  function build(overrides: Partial<Props> = {}) {
    let props: Props = {
      repository: { defaultBranchRef: { prefix: 'refs/heads', name: 'master' } },
      remote: new Remote('origin', 'git@github.com:atom/github.git'),
      branches: new BranchSet([new Branch('feature', NULL_BRANCH, NULL_BRANCH, true)] as never),
      aheadCount: 0,
      pushInProgress: false,
      onCreatePr: () => {},
      ...overrides
    };
    let { container } = renderWithPulsar(() => <CreatePullRequestTile {...props} />);
    return {
      firstStrong: () => container.querySelector('.github-CreatePullRequestTile-message strong')?.textContent,
      button: () => container.querySelector<HTMLButtonElement>('.github-CreatePullRequestTile-createPr')!
    };
  }

  let branchSet = (...branches: Branch[]) => new BranchSet(branches as never);

  describe('static messages', () => {
    it('reports a repository that is no longer found', () => {
      assert.strictEqual(build({ repository: null }).firstStrong(), 'Repository not found');
    });

    it('reports a detached HEAD', () => {
      assert.strictEqual(build({ branches: branchSet(new Branch('other')) }).firstStrong(), 'any branch');
    });

    it('reports when the remote repository has no default branch', () => {
      assert.strictEqual(build({ repository: { defaultBranchRef: null } }).firstStrong(), 'empty');
    });

    it('reports when you are still on the default ref', () => {
      // HEAD's *push* target decides whether you're on the default ref.
      let branches = branchSet(
        new Branch(
          'current',
          NULL_BRANCH,
          Branch.createRemoteTracking('refs/remotes/origin/current', 'origin', 'refs/heads/whatever'),
          true
        )
      );
      let repository = { defaultBranchRef: { prefix: 'refs/heads/', name: 'whatever' } };
      assert.strictEqual(build({ branches, repository }).firstStrong(), 'default branch');
    });

    it('reports when HEAD has not moved from the default ref', () => {
      let branches = branchSet(
        new Branch(
          'current',
          NULL_BRANCH,
          Branch.createRemoteTracking('refs/remotes/origin/current', 'origin', 'refs/heads/whatever'),
          true,
          { sha: '1234' }
        ),
        new Branch(
          'pushes-to-main',
          NULL_BRANCH,
          Branch.createRemoteTracking('refs/remotes/origin/main', 'origin', 'refs/heads/main'),
          false,
          { sha: '1234' }
        ),
        new Branch(
          'pushes-to-main-2',
          NULL_BRANCH,
          Branch.createRemoteTracking('refs/remotes/origin/main', 'origin', 'refs/heads/main'),
          false,
          { sha: '5678' }
        )
      );
      let repository = { defaultBranchRef: { prefix: 'refs/heads/', name: 'main' } };
      assert.strictEqual(build({ branches, repository }).firstStrong(), 'has not moved');
    });
  });

  describe('pushing or publishing a branch', () => {
    let repository = { defaultBranchRef: { prefix: 'refs/heads/', name: 'master' } };
    let tracking = () => Branch.createRemoteTracking('refs/remotes/origin/current', 'origin', 'refs/heads/current');
    let tracked = () => branchSet(new Branch('current', tracking(), tracking(), true));

    it('disables the button while a push is in progress', () => {
      let { button } = build({ repository, branches: tracked(), pushInProgress: true });
      assert.strictEqual(button().textContent, 'Pushing…');
      assert.isTrue(button().disabled);
    });

    it('prompts to publish with no upstream', () => {
      let { button } = build({ repository, branches: branchSet(new Branch('current', NULL_BRANCH, NULL_BRANCH, true)) });
      assert.strictEqual(button().textContent, 'Publish + open new pull request');
      assert.isFalse(button().disabled);
    });

    it('prompts to publish with an upstream on a different remote', () => {
      let onDifferentRemote = Branch.createRemoteTracking('refs/remotes/upstream/current', 'upstream', 'refs/heads/current');
      let h = build({ repository, branches: branchSet(new Branch('current', NULL_BRANCH, onDifferentRemote, true)) });
      assert.strictEqual(h.firstStrong(), 'configured');
      assert.strictEqual(h.button().textContent, 'Publish + open new pull request');
      assert.isFalse(h.button().disabled);
    });

    it('prompts to push when the local ref is ahead', () => {
      let { button } = build({ repository, branches: tracked(), aheadCount: 10 });
      assert.strictEqual(button().textContent, 'Push + open new pull request');
      assert.isFalse(button().disabled);
    });

    it('falls back to prompting to open the PR', () => {
      let { button } = build({ repository, branches: tracked() });
      assert.strictEqual(button().textContent, 'Open new pull request');
      assert.isFalse(button().disabled);
    });
  });
});
