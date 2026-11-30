import { useReviewComments } from '../../lib/accumulators/review-comments-accumulator';
import { PAGE_SIZE } from '../../lib/helpers';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';

import { fakeGithub } from '../github-fakes';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';
import { comment, commentsResponse, page, PR, thread } from '../review-fakes';

// Port changes: the original passed a Relay fragment's comments to the
// `Accumulator` component and its render prop. `useReviewComments` is a hook
// over a paged query now, so these run it against a fake GitHub.

describe('useReviewComments', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });

  function render(threadId = 't0') {
    let result!: ReturnType<typeof useReviewComments>;
    renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        {(() => {
          result = useReviewComments(() => PR.id, threadId);
          return null;
        })()}
      </GithubClientProvider>
    ));
    return result;
  }

  const ids = (result: ReturnType<typeof useReviewComments>) => result.comments().map((c) => c.id);

  it("fetches the thread's comments", async () => {
    let github = fakeGithub({
      reviewCommentsAccumulatorQuery: () =>
        commentsResponse('t0', [comment('c10'), comment('c20'), comment('c30')])
    });
    let result = render();
    assert.isTrue(result.loading());

    await waitForCondition(() => !result.loading(), 'the comments to load');
    assert.deepEqual(ids(result), ['c10', 'c20', 'c30']);
    assert.isNull(result.error());
    assert.deepEqual(github.requestsFor('reviewCommentsAccumulatorQuery')[0].variables, {
      id: 't0',
      commentCount: PAGE_SIZE
    });
  });

  it('accumulates comments across pages, following the cursor', async () => {
    let github = fakeGithub({
      reviewCommentsAccumulatorQuery: (vars) => ({
        data: {
          node: {
            ...thread('t0'),
            comments:
              vars.commentCursor === 'end0'
                ? page([comment('c2')])
                : page([comment('c0'), comment('c1')], { hasNextPage: true, endCursor: 'end0' })
          }
        }
      })
    });
    let result = render();

    await waitForCondition(() => ids(result).length === 2, 'the first page');
    assert.isTrue(result.loading(), 'still loading while another page remains');

    await waitForCondition(() => !result.loading(), 'the second page');
    assert.deepEqual(ids(result), ['c0', 'c1', 'c2']);
    let requests = github.requestsFor('reviewCommentsAccumulatorQuery');
    assert.lengthOf(requests, 2);
    assert.deepEqual(requests[1].variables, { id: 't0', commentCount: PAGE_SIZE, commentCursor: 'end0' });
  });

  it('reports an error from the query', async () => {
    spyOn(console, 'error');
    fakeGithub({
      reviewCommentsAccumulatorQuery: () => ({ errors: [{ message: 'oh no' }] })
    });
    let result = render();

    await waitForCondition(() => result.error() !== null, 'the error');
    assert.include(String(result.error()!.message), 'oh no');
    assert.deepEqual(result.comments(), []);
  });

  it('finds no comments on a node that is not a review thread', async () => {
    fakeGithub({
      reviewCommentsAccumulatorQuery: () => ({ data: { node: { __typename: 'Issue' } } })
    });
    let result = render();

    await waitForCondition(() => !result.loading(), 'the query to finish');
    assert.deepEqual(result.comments(), []);
    assert.isNull(result.error());
  });
});
