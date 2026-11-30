import { useReviewSummaries } from '../../lib/accumulators/review-summaries-accumulator';
import { PAGE_SIZE } from '../../lib/helpers';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';

import { fakeGithub } from '../github-fakes';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';
import { PR, review, reviewsResponse } from '../review-fakes';

// Port changes: the original passed a Relay fragment's reviews to the
// `Accumulator` component and sorted them in its render prop.
// `useReviewSummaries` is a hook over a paged query now, so these run it
// against a fake GitHub.

describe('useReviewSummaries', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });

  function render() {
    let result!: ReturnType<typeof useReviewSummaries>;
    renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        {(() => {
          result = useReviewSummaries(() => PR.id);
          return null;
        })()}
      </GithubClientProvider>
    ));
    return result;
  }

  const ids = (result: ReturnType<typeof useReviewSummaries>) => result.summaries().map((r) => r.id);

  it("fetches the pull request's reviews", async () => {
    let github = fakeGithub({
      reviewSummariesAccumulatorRefetchQuery: () => reviewsResponse([review('r0'), review('r1'), review('r3')])
    });
    let result = render();
    assert.isTrue(result.loading());

    await waitForCondition(() => !result.loading(), 'the reviews to load');
    assert.deepEqual(ids(result), ['r0', 'r1', 'r3']);
    assert.isNull(result.error());
    assert.deepEqual(github.requestsFor('reviewSummariesAccumulatorRefetchQuery')[0].variables, {
      prId: PR.id,
      reviewCount: PAGE_SIZE
    });
  });

  it('sorts reviews oldest first', async () => {
    fakeGithub({
      reviewSummariesAccumulatorRefetchQuery: () =>
        reviewsResponse([
          review('jan1', '2019-01-01T10:00:00Z'),
          review('jan5', '2019-01-05T10:00:00Z'),
          review('jan2', '2019-01-02T10:00:00Z')
        ])
    });
    let result = render();

    await waitForCondition(() => !result.loading(), 'the reviews to load');
    assert.deepEqual(ids(result), ['jan1', 'jan2', 'jan5']);
  });

  it('accumulates and sorts reviews across pages, following the cursor', async () => {
    let github = fakeGithub({
      reviewSummariesAccumulatorRefetchQuery: (vars) =>
        vars.reviewCursor === 'end0'
          ? reviewsResponse([review('jan2', '2019-01-02T10:00:00Z')])
          : reviewsResponse(
              [review('jan1', '2019-01-01T10:00:00Z'), review('jan5', '2019-01-05T10:00:00Z')],
              { hasNextPage: true, endCursor: 'end0' }
            )
    });
    let result = render();

    await waitForCondition(() => ids(result).length === 2, 'the first page');
    assert.isTrue(result.loading(), 'still loading while another page remains');

    await waitForCondition(() => !result.loading(), 'the second page');
    assert.deepEqual(ids(result), ['jan1', 'jan2', 'jan5']);
    let requests = github.requestsFor('reviewSummariesAccumulatorRefetchQuery');
    assert.lengthOf(requests, 2);
    assert.deepEqual(requests[1].variables, { prId: PR.id, reviewCount: PAGE_SIZE, reviewCursor: 'end0' });
  });

  it('reports an error from the query', async () => {
    spyOn(console, 'error');
    fakeGithub({
      reviewSummariesAccumulatorRefetchQuery: () => ({ errors: [{ message: 'oh no' }] })
    });
    let result = render();

    await waitForCondition(() => result.error() !== null, 'the error');
    assert.include(String(result.error()!.message), 'oh no');
    assert.deepEqual(result.summaries(), []);
  });

  it('finds no reviews on a node that is not a pull request', async () => {
    fakeGithub({
      reviewSummariesAccumulatorRefetchQuery: () => ({ data: { pullRequest: { __typename: 'Issue' } } })
    });
    let result = render();

    await waitForCondition(() => !result.loading(), 'the query to finish');
    assert.deepEqual(result.summaries(), []);
    assert.isNull(result.error());
  });
});
