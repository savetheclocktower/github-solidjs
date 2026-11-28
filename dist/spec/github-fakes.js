'use strict';

/** A user and one page of their organizations, as the fragment returns them. */
function buildUser(orgs, {
  id = 'user0',
  login = 'me',
  avatarUrl = 'https://avatars.example/me',
  hasNextPage = false,
  endCursor = null
} = {}) {
  return {
    id,
    login,
    avatarUrl,
    organizations: {
      pageInfo: {
        hasNextPage,
        endCursor
      },
      edges: orgs.map(org => ({
        cursor: org.id,
        node: {
          id: org.id,
          login: org.login ?? org.id,
          avatarUrl: org.avatarUrl ?? `https://avatars.example/${org.id}`,
          viewerCanCreateRepositories: org.viewerCanCreateRepositories ?? true
        }
      }))
    }
  };
}
/**
 * A GitHub client that answers the view's own query with `pages`, keyed by
 * the organization cursor it asks for (`null` for the first page).
 */
function fakeClient(pages) {
  let query = jasmine.createSpy('query').andCallFake(async (_doc, vars) => ({
    data: {
      node: pages.get(vars.organizationCursor ?? null)
    }
  }));
  return {
    query
  };
}

exports.buildUser = buildUser;
exports.fakeClient = fakeClient;
