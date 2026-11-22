import { InfiniteData, UseInfiniteQueryResult } from '@tanstack/solid-query';
import { Disposable } from 'atom';
import { JSX } from 'solid-js/jsx-runtime';
import { QueryError } from '../views/query-error-view';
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
