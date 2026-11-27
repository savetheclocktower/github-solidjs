import { Client } from '@urql/core';

import { graphql, GraphQLEnum, ResultOf, VariablesOf } from '../graphql/index';
import { gqlMutation } from '../hooks/use-github-client';

const MUTATION = graphql(`
  mutation createRepositoryMutation($input: CreateRepositoryInput!) {
    createRepository(input: $input) {
      repository {
        sshUrl
        url
      }
    }
  }
`);

type MutationParams = VariablesOf<typeof MUTATION>;
type MutationResult = ResultOf<typeof MUTATION>;

export type RepositoryVisibility = GraphQLEnum<'RepositoryVisibility'>;

/**
 * Creates a repository on GitHub, owned by the user or organization
 * `ownerID`. Returns its clone URLs.
 */
export default async function createRepositoryMutation(
  client: Client,
  {
    name,
    ownerID,
    visibility
  }: { name: string; ownerID: string; visibility: RepositoryVisibility }
) {
  const result = await gqlMutation<MutationResult, MutationParams>(
    client,
    MUTATION,
    { input: { name, ownerId: ownerID, visibility } }
  );
  const repository = result.createRepository?.repository;
  if (!repository) {
    throw new Error('GitHub did not return the new repository');
  }
  return repository;
}
