import { Token } from '../models/github-login-model';
type WithStrippedNullValues<T> = {
    [K in keyof T as T[K] extends null ? never : K]: T[K] extends null ? never : T[K];
};
type WithNonNullValuesCoercedToStrings<T> = {
    [K in keyof T]: T[K] extends null ? T[K] : string;
};
export declare function asQueryParameters<T>(record: T): WithStrippedNullValues<WithNonNullValuesCoercedToStrings<T>>;
export declare function getGraphQLClient(newToken?: Token | null): import("@octokit/graphql/types").graphql;
export type QueryParameterizable<T> = {
    [K in keyof T]: null extends T[K] ? string | undefined : undefined extends T[K] ? string | undefined : string;
};
export declare function stringifyAndStrip<T extends Record<string, any>>(obj: T): QueryParameterizable<T>;
export {};
