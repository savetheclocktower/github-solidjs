import { useInfiniteQuery } from '@tanstack/solid-query';
import { Accessor } from 'solid-js';

import { useAccumulatedPages } from '../../lib/accumulators/accumulator';

import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the original tested the Relay-driven `Accumulator` component.
// Every accumulator now uses the `useAccumulatedPages` hook over a TanStack
// infinite query, so that's what these test; the "error reaches the render
// prop" case is the query's own business now.

type Page = { items: number[]; next: number | null };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('useAccumulatedPages', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });

  /**
   * Renders the hook over an infinite query whose pages come from `pages`
   * (an error instance makes that page fail). Records each page fetched.
   */
  function build(pages: Array<Page | Error>, waitTimeMs = 0) {
    let fetched: number[] = [];
    let results!: Accessor<number[]>;
    let query!: ReturnType<typeof useInfiniteQuery<Page>>;
    function Probe() {
      query = useInfiniteQuery(() => ({
        queryKey: ['accumulator-spec'],
        initialPageParam: 0,
        queryFn: async ({ pageParam }: { pageParam: number }) => {
          fetched.push(pageParam);
          let page = pages[pageParam];
          if (page instanceof Error) throw page;
          return page;
        },
        getNextPageParam: (last: Page) => last.next
      }));
      results = useAccumulatedPages(query, (page: Page) => page.items, waitTimeMs);
      return null;
    }
    let rendered = renderWithPulsar(() => <Probe />);
    return { ...rendered, fetched, results: () => results(), query: () => query };
  }

  it('accepts an already-complete single page of results', async () => {
    let { results, fetched, query } = build([{ items: [1, 2, 3], next: null }]);
    await waitForCondition(() => results().length > 0, 'the first page');
    assert.deepEqual(results(), [1, 2, 3]);
    await wait(20);
    assert.deepEqual(fetched, [0]);
    assert.isFalse(query().hasNextPage);
  });

  it('continues to paginate and accumulate results', async () => {
    let { results, fetched } = build([
      { items: [1, 2, 3], next: 1 },
      { items: [4, 5, 6], next: 2 },
      { items: [7, 8, 9], next: null }
    ]);
    await waitForCondition(() => results().length === 9, 'all three pages');
    assert.deepEqual(results(), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    await wait(20);
    assert.deepEqual(fetched, [0, 1, 2]);
  });

  it('waits waitTimeMs before fetching each next page', async () => {
    let { results, fetched } = build(
      [
        { items: [1], next: 1 },
        { items: [2], next: null }
      ],
      200
    );
    await waitForCondition(() => results().length === 1, 'the first page');
    await wait(50);
    assert.deepEqual(fetched, [0]);
    await waitForCondition(() => results().length === 2, 'the second page');
  });

  it('stops paginating when it is unmounted', async () => {
    let { results, fetched, unmount } = build(
      [
        { items: [1], next: 1 },
        { items: [2], next: null }
      ],
      100
    );
    await waitForCondition(() => results().length === 1, 'the first page');
    unmount();
    await wait(200);
    assert.deepEqual(fetched, [0]);
  });

  it('does not keep retrying a page that fails', async () => {
    spyOn(console, 'error');
    let { fetched, query } = build(
      [{ items: [1], next: 1 }, new Error('nope')],
      10
    );
    await waitForCondition(() => fetched.length >= 2, 'the second page to be attempted');
    await waitForCondition(() => !query().isFetching, 'the failed fetch to settle');
    await wait(200);
    assert.deepEqual(fetched, [0, 1]);
  });

  it('resumes paginating after a failed page once a refetch succeeds', async () => {
    spyOn(console, 'error');
    let pages: Array<Page | Error> = [
      { items: [1], next: 1 },
      new Error('nope'),
      { items: [3], next: null }
    ];
    let { results, fetched, query } = build(pages, 10);
    await waitForCondition(() => fetched.length >= 2, 'the second page to be attempted');
    await waitForCondition(() => !query().isFetching, 'the failed fetch to settle');

    pages[1] = { items: [2], next: 2 };
    await query().refetch();
    await waitForCondition(() => results().length === 3, 'all three pages');
    assert.deepEqual(results(), [1, 2, 3]);
  });
});
