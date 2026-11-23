import { AnyVariables, type Client, DocumentInput } from '@urql/core';
import { Accessor, JSX, Resource } from 'solid-js';
import { Token } from '../models/github-login-model';
type GraphQLClient = Client;
type GithubClientContextValue = {
    client: Accessor<GraphQLClient>;
    token: Accessor<string | null>;
};
export declare const GithubClientContext: import("solid-js").Context<GithubClientContextValue>;
interface GithubClientProviderProps {
    /** Null while there's no usable token; queries that need one stay disabled. */
    token: string | null;
    children: JSX.Element;
}
/**
 * Makes a GraphQL request.
 */
export declare function gqlQuery<QR, QP extends AnyVariables = AnyVariables>(client: Client, query: DocumentInput<QR, QP>, variables?: QP): Promise<NonNullable<QR>>;
export declare function gqlMutation<QR, QP extends AnyVariables = AnyVariables>(client: Client, mutation: DocumentInput<QR, QP>, variables?: QP): Promise<NonNullable<QR>>;
export declare function GithubClientProvider(props: GithubClientProviderProps): JSX.Element;
export declare function useGithubClientWithToken(token: Accessor<Token> | Resource<Token>): Accessor<Client>;
export declare function useGithubClientToken(): Accessor<string | null>;
export declare function useGithubClient(): Accessor<Client>;
export {};
