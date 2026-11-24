import { CombinedError } from '@urql/core';
export type GraphQLError = CombinedError['graphQLErrors'][number];
export declare function useReportQueryError(): (friendlyMessage: string, err: unknown) => void;
/**
 * The base class for any errors encountered during GraphQL requests.
 */
export declare class QueryError extends Error {
    static is(error: any): error is QueryError;
    static fromCombinedError(err: CombinedError): QueryError;
    name: string;
    /** The request never got a GraphQL response (offline, DNS/HTTP failure). */
    readonly networkError?: Error;
    /** Errors the API reported in its response. */
    graphQLErrors: GraphQLError[];
    /** HTTP status (when we make it to a response). */
    readonly status?: number;
    constructor(message: string, options?: {
        cause?: unknown;
        networkError?: Error;
        graphQLErrors?: GraphQLError[];
        status?: number;
    });
    addErrors(...errors: GraphQLError[]): number;
    get isOffline(): boolean;
}
/** The API returned neither data nor an error. */
export declare class UnknownQueryError extends QueryError {
    name: string;
}
interface QueryErrorViewProps {
    /** Usually a `QueryError`, but any error renders (e.g. a keytar failure). */
    error: Error;
    login(validToken: string): unknown;
    retry?(): unknown;
    logout?(): unknown;
}
export default function QueryErrorView(props: QueryErrorViewProps): import("solid-js").JSX.Element;
export {};
