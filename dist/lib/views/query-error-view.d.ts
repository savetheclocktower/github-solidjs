export declare class QueryError extends Error {
    static is(error: any): error is QueryError;
    name: string;
    errors?: Array<{
        message: string;
    }>;
    response?: {
        status: number;
    };
    responseText?: string;
    constructor(message: string, errors?: Array<{
        message: string;
    }>);
    addErrors(...errors: Array<{
        message: string;
    }>): number;
}
export declare class UnknownQueryError extends QueryError {
    name: string;
    constructor(error: unknown);
}
interface QueryErrorViewProps {
    error: QueryError;
    login(validToken: string): unknown;
    retry?(): unknown;
    logout?(): unknown;
}
export default function QueryErrorView(props: QueryErrorViewProps): import("solid-js").JSX.Element;
export {};
