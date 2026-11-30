import { useReviewThreads } from '../../lib/accumulators/review-threads-accumulator';
import { PAGE_SIZE } from '../../lib/helpers';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';

import { fakeGithub } from '../github-fakes';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';
import { PR, thread, threadsResponse } from '../review-fakes';

// Port changes: the original rendered a `ReviewCommentsAccumulator` per thread
// and combined their results. That combining is `useAggregatedReviews`'s job
// now (see its spec); `useReviewThreads` only pages through the threads, so
// these run it against a fake GitHub.

describe('useReviewThreads', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });

  function render() {
    let result!: ReturnType<typeof useReviewThreads>;
    renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        {(() => {
          result = useReviewThreads(
            () => PR.id,
            () => PR.url
          );
          return null;
        })()}
      </GithubClientProvider>
    ));
    return result;
  }

  const ids = (result: ReturnType<typeof useReviewThreads>) => result.threads().map((t) => t.id);

  it('fetches the review threads of the URL', async () => {
    let github = fakeGithub({
      reviewThreadsAccumulatorQuery: () => threadsResponse([thread('t0'), thread('t1')])
    });
    let result = render();
    assert.isTrue(result.loading());

    await waitForCondition(() => !result.loading(), 'the threads to load');
    assert.deepEqual(ids(result), ['t0', 't1']);
    assert.isNull(result.error());
    assert.deepEqual(github.requestsFor('reviewThreadsAccumulatorQuery')[0].variables, {
      url: PR.url,
      threadCount: PAGE_SIZE,
      commentCount: PAGE_SIZE
    });
  });

  it('accumulates threads across pages, following the cursor', async () => {
    let github = fakeGithub({
      reviewThreadsAccumulatorQuery: (vars) =>
        vars.threadCursor === 'end0'
          ? threadsResponse([thread('t2')])
          : threadsResponse([thread('t0'), thread('t1')], { hasNextPage: true, endCursor: 'end0' })
    });
    let result = render();

    await waitForCondition(() => ids(result).length === 2, 'the first page');
    assert.isTrue(result.loading(), 'still loading while another page remains');

    await waitForCondition(() => !result.loading(), 'the second page');
    assert.deepEqual(ids(result), ['t0', 't1', 't2']);
    let requests = github.requestsFor('reviewThreadsAccumulatorQuery');
    assert.lengthOf(requests, 2);
    assert.strictEqual(requests[1].variables.threadCursor, 'end0');
    assert.strictEqual(requests[1].variables.url, PR.url);
  });

  it('reports an error from the query', async () => {
    spyOn(console, 'error');
    fakeGithub({
      reviewThreadsAccumulatorQuery: () => ({ errors: [{ message: 'oh no' }] })
    });
    let result = render();

    await waitForCondition(() => result.error() !== null, 'the error');
    assert.include(String(result.error()!.message), 'oh no');
    assert.deepEqual(result.threads(), []);
  });

  it('finds no threads on a resource that is not a pull request', async () => {
    fakeGithub({
      reviewThreadsAccumulatorQuery: () => ({ data: { resource: { __typename: 'Issue' } } })
    });
    let result = render();

    await waitForCondition(() => !result.loading(), 'the query to finish');
    assert.deepEqual(result.threads(), []);
    assert.isNull(result.error());
  });

  it('skips null edges and nodes', async () => {
    fakeGithub({
      reviewThreadsAccumulatorQuery: () => {
        let response = threadsResponse([thread('t0'), null as never, thread('t2')]);
        (response.data.resource.reviewThreads.edges as unknown[]).push(null);
        return response;
      }
    });
    let result = render();

    await waitForCondition(() => !result.loading(), 'the threads to load');
    assert.deepEqual(ids(result), ['t0', 't2']);
  });
});
