import { Client } from '@urql/core';

import { graphql, GraphQLEnum, ResultOf, VariablesOf } from '../graphql/index';
import { gqlMutation, gqlQuery } from '../hooks/use-github-client';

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

const OWNER_QUERY = graphql(`
  query createRepositoryOwnerQuery($id: ID!) {
    node(id: $id) {
      __typename
      ... on Organization {
        login
      }
    }
  }
`);

/**
 * Creates a SHA-256 repository on GitHub through the REST API. Returns its
 * clone URLs, like `createRepositoryMutation`.
 *
 * TEMPORARY: GitHub's GraphQL API can't choose a repository's hash algorithm,
 * so SHA-256 repositories (in public preview since 2026-12-03) can only be
 * created through REST. Move this back to the mutation once
 * `CreateRepositoryInput` gains the option.
 */
export async function createSha256RepositoryViaRest(
  client: Client,
  token: string,
  {
    name,
    ownerID,
    visibility
  }: { name: string; ownerID: string; visibility: RepositoryVisibility }
) {
  // REST names the owner by login, and has separate endpoints for the
  // viewer's own repositories and an organization's.
  const { node } = await gqlQuery(client, OWNER_QUERY, { id: ownerID });
  const url =
    node?.__typename === 'Organization'
      ? `https://api.github.com/orgs/${encodeURIComponent(node.login)}/repos`
      : 'https://api.github.com/user/repos';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `bearer ${token}`,
      'Content-Type': 'application/json',
      'X-GitHub-Api-Version': '2022-11-28'
    },
    body: JSON.stringify({
      name,
      // The dialog offers only PUBLIC and PRIVATE.
      private: visibility === 'PRIVATE',
      hash_algorithm: 'sha256'
    })
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = body?.message ? `: ${body.message}` : '';
    throw new Error(
      `GitHub could not create the repository (${response.status})${detail}`
    );
  }
  // Same shape as the mutation's result. `html_url` matches GraphQL's `url`.
  return { sshUrl: body.ssh_url as string, url: body.html_url as string };
}
