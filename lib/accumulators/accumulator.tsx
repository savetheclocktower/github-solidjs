import { InfiniteData, UseInfiniteQueryResult } from '@tanstack/solid-query';
import { Accessor, createEffect, createMemo, onCleanup } from 'solid-js';

/**
 * Flattens an infinite query's pages into one list, and keeps fetching the next
 * page — `waitTimeMs` after the previous one arrives — until there are no
 * more. (GitHub paginates everything, but we want to show all of it.)
 *
 * The list updates in place as pages arrive or are refetched; nothing that
 * reads it is rebuilt.
 */
export function useAccumulatedPages<QR, T>(
  query: UseInfiniteQueryResult<InfiniteData<QR>, unknown>,
  locator: (page: QR) => T[],
  waitTimeMs: number
): Accessor<T[]> {
  // Fetch the next page once the current fetch settles. Re-runs whenever the
  // query's state changes, so a refetch (e.g., after an invalidation) resumes
  // pagination by itself. After a failed page, wait for such a refetch to
  // succeed rather than retrying every `waitTimeMs` forever.
  createEffect(() => {
    if (!query.hasNextPage || query.isFetching || query.isFetchNextPageError) {
      return;
    }
    const timer = setTimeout(() => void query.fetchNextPage(), waitTimeMs);
    onCleanup(() => clearTimeout(timer));
  });

  return createMemo(() =>
    query.data ? query.data.pages.flatMap((page) => locator(page)) : []
  );
}
