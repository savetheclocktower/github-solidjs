import { InfiniteData, UseInfiniteQueryResult } from '@tanstack/solid-query';
import { Disposable } from 'atom';
import { Accessor } from 'solid-js';
import { JSX } from 'solid-js/jsx-runtime';
import { QueryError } from '../views/query-error-view';
/**
 * Flattens an infinite query's pages into one list, and keeps fetching the next
 * page — `waitTimeMs` after the previous one arrives — until there are no
 * more. (GitHub paginates everything, but we want to show all of it.)
 *
 * The list updates in place as pages arrive or are refetched; nothing that
 * reads it is rebuilt.
 */
export declare function useAccumulatedPages<QR, T>(query: UseInfiniteQueryResult<InfiniteData<QR>, unknown>, locator: (page: QR) => T[], waitTimeMs: number): Accessor<T[]>;
interface AccumulatorProps<
/** The type of the item we're accumulating. */
T = unknown, 
/** The type of each page of query result data. */
QR = unknown, 
/** The base type of any error that may occur. */
E extends QueryError = QueryError> {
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
export default function Accumulator<T = unknown, QR = unknown, E extends QueryError = QueryError>(props: AccumulatorProps<T, QR, E>): JSX.Element;
export {};
