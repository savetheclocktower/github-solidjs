import { InfiniteData, UseInfiniteQueryResult } from '@tanstack/solid-query';
import { Disposable } from 'atom';
import {
  Accessor,
  createEffect,
  createMemo,
  on,
  onCleanup,
  onMount
} from 'solid-js';
import { JSX } from 'solid-js/jsx-runtime';

import Console from '../utils/console';
import Timer from '../utils/timer';
import { QueryError } from '../views/query-error-view';

const DEBUG = true;
const CONSOLE = new Console('[Accumulator]', { enabled: DEBUG });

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
  // pagination by itself.
  createEffect(() => {
    if (!query.hasNextPage || query.isFetching) return;
    const timer = setTimeout(() => void query.fetchNextPage(), waitTimeMs);
    onCleanup(() => clearTimeout(timer));
  });

  return createMemo(() =>
    query.data ? query.data.pages.flatMap((page) => locator(page)) : []
  );
}

interface AccumulatorProps<
  /** The type of the item we're accumulating. */
  T = unknown,
  /** The type of each page of query result data. */
  QR = unknown,
  /** The base type of any error that may occur. */
  E extends QueryError = QueryError
> {
  query: UseInfiniteQueryResult<InfiniteData<QR>, E>;
  /**
   * Builds a flat list of items given a single page of data from an infinite
   * query.
   */
  locator: (page: QR) => T[];
  /** How long to wait after */
  waitTimeMs: number;

  children(error: E, results: T[], loading: boolean): JSX.Element;
  onDidRefetch(callback: () => unknown): Disposable;
  debugName?: string;
}

export default function Accumulator<
  T = unknown,
  QR = unknown,
  E extends QueryError = QueryError
>(props: AccumulatorProps<T, QR, E>) {
  let refetchSub = new Disposable();
  let debugName = () => props.debugName ?? '[unknown]';
  CONSOLE.log(debugName(), 'Props:', { ...props });

  const fetchNextPage = async () => {
    await props.query.fetchNextPage();
    attemptToLoadMoreTimer.schedule();
  };

  onCleanup(() => attemptToLoadMoreTimer.unschedule());

  const attemptToLoadMore = () => {
    if (!props.query.hasNextPage || props.query.isFetchingNextPage) {
      return;
    }

    fetchNextPage();
  };

  let attemptToLoadMoreTimer = new Timer(attemptToLoadMore, props.waitTimeMs);

  createEffect(
    on(
      () => props.waitTimeMs,
      (newValue) => {
        let wasPending = attemptToLoadMoreTimer.isPending;
        attemptToLoadMoreTimer?.unschedule();
        attemptToLoadMoreTimer = new Timer(attemptToLoadMore, newValue);
        if (wasPending) {
          attemptToLoadMoreTimer.schedule();
        }
      }
    )
  );

  const resultBatch = createMemo<T[]>(() => {
    let results: T[] = [];
    CONSOLE.log(
      debugName(),
      'building result batch… isSuccess?',
      props.query.isSuccess
    );
    if (!props.query.isSuccess) return results;
    for (let page of props.query.data.pages) {
      let pageResults = props.locator(page);
      results.push(...pageResults);
    }
    CONSOLE.log(debugName(), 'has result batch:', results);
    return results;
  });

  onMount(() => {
    refetchSub?.dispose();
    refetchSub = props.onDidRefetch(attemptToLoadMore);
  });

  onCleanup(() => {
    refetchSub?.dispose();
  });

  let renderedChildren = createMemo(() => {
    return props.children(
      props.query.error as E,
      resultBatch(),
      props.query.hasNextPage
    );
  });

  // Return the memo's *accessor* so later pages reach the children; returning
  // `renderedChildren()` would only ever show the first (empty) render.
  return <>{renderedChildren()}</>;
}
