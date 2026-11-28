import { fireEvent } from '@solidjs/testing-library';

import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import PullRequestCommitsView from '../../lib/views/pr-commits-view';

import { fakeGithub } from '../github-fakes';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';
import { page } from '../review-fakes';

// Port change: the view loads its own commits by URL (a fake GitHub answers),
// and "Load more" fetches the next page instead of calling Relay's loadMore.

describe('PullRequestCommitsView', () => {
  let commit = (i: number) => ({
    commit: {
      id: `commit${i}`,
      committer: { avatarUrl: '', name: 'someone', date: '2026-01-01T00:00:00Z' },
      messageHeadline: `commit ${i}`,
      messageBody: '',
      shortSha: `sha${i}`,
      sha: `sha${i}`,
      url: ''
    }
  });
  /** Answers with `pages[n]` for the nth request. */
  function answer(pages: Array<{ nodes: number[]; hasNextPage: boolean }>) {
    let github = fakeGithub({
      prCommitsViewQuery: (vars) => {
        let index = vars.commitCursor ? Number(String(vars.commitCursor).replace('end', '')) : 0;
        let { nodes, hasNextPage } = pages[index];
        return {
          data: {
            resource: {
              __typename: 'PullRequest',
              url: 'https://github.com/a/b/pull/1',
              commits: page(nodes.map(commit), { hasNextPage, endCursor: hasNextPage ? `end${index + 1}` : null })
            }
          }
        };
      }
    });
    return github;
  }

  function build() {
    let { container } = renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <PullRequestCommitsView pullRequest={{ url: 'https://github.com/a/b/pull/1' }} onBranch={false} openCommit={() => {}} />
      </GithubClientProvider>
    ));
    let commits = () => container.querySelectorAll('.github-PrCommitView-container').length;
    let loadMore = () => container.querySelector<HTMLButtonElement>('.github-PrCommitsView-load-more-button');
    return { commits, loadMore };
  }

  beforeEach(() => {
    jasmine.useRealClock();
  });

  it('renders commits', async () => {
    answer([{ nodes: [0, 1], hasNextPage: false }]);
    let { commits } = build();
    await waitForCondition(() => commits() === 2, 'two commits');
  });

  describe('load more button', () => {
    it('is not rendered if there are no more commits', async () => {
      answer([{ nodes: [0, 1], hasNextPage: false }]);
      let { commits, loadMore } = build();
      await waitForCondition(() => commits() === 2, 'two commits');
      assert.isNull(loadMore());
    });

    it('is rendered if there are more commits', async () => {
      answer([{ nodes: [0, 1], hasNextPage: true }, { nodes: [2], hasNextPage: false }]);
      let { commits, loadMore } = build();
      await waitForCondition(() => commits() === 2, 'two commits');
      assert.isNotNull(loadMore());
      assert.strictEqual(loadMore()!.textContent, 'Load more');
    });

    it('loads the next page when load more button is clicked', async () => {
      let github = answer([{ nodes: [0, 1], hasNextPage: true }, { nodes: [2], hasNextPage: false }]);
      let { commits, loadMore } = build();
      await waitForCondition(() => !!loadMore(), 'the button');
      assert.lengthOf(github.requestsFor('prCommitsViewQuery'), 1);

      fireEvent.click(loadMore()!);
      await waitForCondition(() => commits() === 3, 'three commits');
      assert.strictEqual(github.requestsFor('prCommitsViewQuery')[1].variables.commitCursor, 'end1');
      assert.isNull(loadMore());
    });
  });
});
