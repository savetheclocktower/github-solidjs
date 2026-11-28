import { RepositoryHomeSelectionUser } from '../lib/views/repository-home-selection-view';

// Fakes for specs that render components using the GitHub client.

export type Org = {
  id: string;
  login?: string;
  avatarUrl?: string;
  viewerCanCreateRepositories?: boolean;
};

/** A user and one page of their organizations, as the fragment returns them. */
export function buildUser(
  orgs: Org[],
  {
    id = 'user0',
    login = 'me',
    avatarUrl = 'https://avatars.example/me',
    hasNextPage = false,
    endCursor = null as string | null
  } = {}
): RepositoryHomeSelectionUser {
  return {
    id,
    login,
    avatarUrl,
    organizations: {
      pageInfo: { hasNextPage, endCursor },
      edges: orgs.map((org) => ({
        cursor: org.id,
        node: {
          id: org.id,
          login: org.login ?? org.id,
          avatarUrl: org.avatarUrl ?? `https://avatars.example/${org.id}`,
          viewerCanCreateRepositories: org.viewerCanCreateRepositories ?? true
        }
      }))
    }
  } as RepositoryHomeSelectionUser;
}

/**
 * A GitHub client that answers the view's own query with `pages`, keyed by
 * the organization cursor it asks for (`null` for the first page).
 */
export function fakeClient(pages: Map<string | null, RepositoryHomeSelectionUser>) {
  let query = jasmine
    .createSpy('query')
    .andCallFake(async (_doc: unknown, vars: { organizationCursor: string | null }) => ({
      data: { node: pages.get(vars.organizationCursor ?? null) }
    }));
  return { query } as unknown as import('@urql/core').Client & { query: jasmine.Spy };
}
