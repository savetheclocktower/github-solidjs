import { Client } from '@urql/core';
import { GraphQLEnum } from '../graphql/index';
export type RepositoryVisibility = GraphQLEnum<'RepositoryVisibility'>;
/**
 * Creates a repository on GitHub, owned by the user or organization
 * `ownerID`. Returns its clone URLs.
 */
export default function createRepositoryMutation(client: Client, { name, ownerID, visibility }: {
    name: string;
    ownerID: string;
    visibility: RepositoryVisibility;
}): Promise<{
    sshUrl: string;
    url: string;
}>;
/**
 * Creates a SHA-256 repository on GitHub through the REST API. Returns its
 * clone URLs, like `createRepositoryMutation`.
 *
 * TEMPORARY: GitHub's GraphQL API can't choose a repository's hash algorithm,
 * so SHA-256 repositories (in public preview since 2026-12-03) can only be
 * created through REST. Move this back to the mutation once
 * `CreateRepositoryInput` gains the option.
 */
export declare function createSha256RepositoryViaRest(client: Client, token: string, { name, ownerID, visibility }: {
    name: string;
    ownerID: string;
    visibility: RepositoryVisibility;
}): Promise<{
    sshUrl: string;
    url: string;
}>;
