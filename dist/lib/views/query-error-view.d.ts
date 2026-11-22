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
    readonly graphQLErrors: GraphQLError[];
    /** HTTP status (when we make it to a response). */
    readonly status?: number;
    errors?: Array<{
        message: string;
    }>;
    response?: {
        status: number;
    };
    responseText?: string;
    constructor(message: string, options?: {
        cause?: unknown;
        networkError?: Error;
        graphQLErrors?: GraphQLError[];
        status?: number;
    });
    addErrors(...errors: Array<{
        message: string;
    }>): number;
    get isOffline(): boolean;
}
/** The API returned neither data nor an error. */
export declare class UnknownQueryError extends QueryError {
    name: string;
}
interface QueryErrorViewProps {
    error: QueryError;
    login(validToken: string): unknown;
    retry?(): unknown;
    logout?(): unknown;
}
export default function QueryErrorView(props: QueryErrorViewProps): import("solid-js").JSX.Element;
export {};
