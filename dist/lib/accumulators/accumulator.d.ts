import { InfiniteData, UseInfiniteQueryResult } from '@tanstack/solid-query';
import { Accessor } from 'solid-js';
/**
 * Flattens an infinite query's pages into one list, and keeps fetching the next
 * page — `waitTimeMs` after the previous one arrives — until there are no
 * more. (GitHub paginates everything, but we want to show all of it.)
 *
 * The list updates in place as pages arrive or are refetched; nothing that
 * reads it is rebuilt.
 */
export declare function useAccumulatedPages<QR, T>(query: UseInfiniteQueryResult<InfiniteData<QR>, unknown>, locator: (page: QR) => T[], waitTimeMs: number): Accessor<T[]>;
