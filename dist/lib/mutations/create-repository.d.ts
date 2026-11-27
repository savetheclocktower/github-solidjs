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
