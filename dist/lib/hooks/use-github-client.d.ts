import { AnyVariables, type Client, DocumentInput } from '@urql/core';
import { Accessor, JSX, Resource } from 'solid-js';
import { Token } from '../models/github-login-model';
type GraphQLClient = Client;
type GithubClientContextValue = {
    client: Accessor<GraphQLClient>;
    token: Accessor<string | null>;
};
export declare const GithubClientContext: import("solid-js").Context<GithubClientContextValue>;
/**
 * Makes a client for the github.com API that authenticates with `token`. For
 * code outside a component (e.g., a dialog's accept handler); components use
 * the client from `GithubClientContext`.
 */
export declare function createGithubClient(token: string): Client;
interface GithubClientProviderProps {
    /** Null while there's no usable token; queries that need one stay disabled. */
    token: string | null;
    children: JSX.Element;
}
/**
 * Makes a GraphQL request.
 */
export declare function gqlQuery<QR, QP extends AnyVariables = AnyVariables>(client: Client, query: DocumentInput<QR, QP>, variables?: QP): Promise<NonNullable<QR>>;
/**
 * Executes a GraphQL mutation.
 */
export declare function gqlMutation<QR, QP extends AnyVariables = AnyVariables>(client: Client, mutation: DocumentInput<QR, QP>, variables?: QP): Promise<NonNullable<QR>>;
export declare function GithubClientProvider(props: GithubClientProviderProps): JSX.Element;
/**
 * Returns a new instance of {@link Client} ready to query the GitHub API.
 */
export declare function useGithubClientWithToken(token: Accessor<Token> | Resource<Token>): Accessor<Client>;
/**
 * Returns the contextual token for querying the GitHub API.
 */
export declare function useGithubClientToken(): Accessor<string | null>;
/**
 * Returns a contextual instance of {@link Client} for querying the GitHub API.
 */
export declare function useGithubClient(): Accessor<Client>;
export {};
