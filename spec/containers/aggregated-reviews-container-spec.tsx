import { AggregatedReviews, useAggregatedReviews } from '../../lib/containers/aggregated-reviews-container';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';

import { fakeGithub } from '../github-fakes';
import { comment, commentsResponse, PR, review, reviewsResponse, thread, threadsResponse } from '../review-fakes';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the original's render-prop accumulators are now one hook,
// `useAggregatedReviews`, built on three paged queries (reviews, threads, and
// each thread's comments). These run it against a fake GitHub that serves
// those queries, instead of calling each accumulator's render prop by hand.

describe('AggregatedReviewsContainer', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });

  function render() {
    let reviews!: AggregatedReviews;
    renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        {(() => {
          reviews = useAggregatedReviews(() => PR);
          return null;
        })()}
      </GithubClientProvider>
    ));
    return reviews;
  }

  it('reports errors from review summaries or review threads', async () => {
    fakeGithub({
      reviewSummariesAccumulatorRefetchQuery: () => ({ errors: [{ message: 'everything is on fire' }] }),
      reviewThreadsAccumulatorQuery: () => ({ errors: [{ message: 'tripped over a power cord' }] })
    });
    let reviews = render();

    await waitForCondition(() => reviews.errors().length === 2, 'both errors');
    let messages = reviews.errors().map((e) => e.message).join(' ');
    assert.include(messages, 'everything is on fire');
    assert.include(messages, 'tripped over a power cord');
  });

  it('collects review summaries across pages, oldest first', async () => {
    fakeGithub({
      reviewSummariesAccumulatorRefetchQuery: (vars) =>
        vars.reviewCursor
          ? reviewsResponse([review('r3', '2019-01-04T00:00:00Z'), review('r4', '2019-01-02T00:00:00Z')])
          : reviewsResponse(
              [review('r0', '2019-01-05T00:00:00Z'), review('r1', '2019-01-01T00:00:00Z'), review('r2', '2019-01-03T00:00:00Z')],
              { hasNextPage: true, endCursor: 'c2' }
            ),
      reviewThreadsAccumulatorQuery: () => threadsResponse([])
    });
    let reviews = render();

    assert.isTrue(reviews.loading());
    await waitForCondition(() => reviews.summaries().length === 5, 'every page');
    assert.deepEqual(
      reviews.summaries().map((r) => r.id),
      ['r1', 'r4', 'r2', 'r3', 'r0']
    );
    await waitForCondition(() => !reviews.loading(), 'done loading');
    assert.lengthOf(reviews.errors(), 0);
  });

  it('collects and aggregates review threads and comments', async () => {
    let comments: Record<string, string[]> = { t0: ['10', '11'], t1: ['20'], t2: ['30', '31', '32'] };
    fakeGithub({
      reviewSummariesAccumulatorRefetchQuery: () => reviewsResponse([]),
      reviewThreadsAccumulatorQuery: () => threadsResponse([thread('t0'), thread('t1'), thread('t2')]),
      reviewCommentsAccumulatorQuery: (vars) => commentsResponse(vars.id, comments[vars.id].map((id) => comment(id)))
    });
    let reviews = render();

    await waitForCondition(() => !reviews.loading() && reviews.commentThreads().length === 3, 'threads and comments');
    assert.deepEqual(
      reviews.commentThreads().map(({ thread, comments }) => [thread.id, comments.map((c) => c.id)]),
      [
        ['t0', ['10', '11']],
        ['t1', ['20']],
        ['t2', ['30', '31', '32']]
      ]
    );
  });

  it('refetches everything on refetch', async () => {
    let github = fakeGithub({
      reviewSummariesAccumulatorRefetchQuery: () => reviewsResponse([]),
      reviewThreadsAccumulatorQuery: () => threadsResponse([thread('t0')]),
      reviewCommentsAccumulatorQuery: (vars) => commentsResponse(vars.id, [])
    });
    let reviews = render();
    await waitForCondition(() => !reviews.loading(), 'first load');
    let counts = () =>
      ['reviewSummariesAccumulatorRefetchQuery', 'reviewThreadsAccumulatorQuery', 'reviewCommentsAccumulatorQuery'].map(
        (name) => github.requestsFor(name).length
      );
    let before = counts();

    await reviews.refetch();

    await waitForCondition(() => counts().every((n, i) => n > before[i]), 'every query again');
  });

  it('reports an error encountered during refetch', async () => {
    let fail = false;
    fakeGithub({
      reviewSummariesAccumulatorRefetchQuery: () => (fail ? { errors: [{ message: 'kerpow' }] } : reviewsResponse([])),
      reviewThreadsAccumulatorQuery: () => threadsResponse([])
    });
    let reviews = render();
    await waitForCondition(() => !reviews.loading(), 'first load');
    assert.lengthOf(reviews.errors(), 0);

    fail = true;
    await reviews.refetch();

    await waitForCondition(() => reviews.errors().length === 1, 'the error');
    assert.include(reviews.errors()[0].message, 'kerpow');
  });
});
