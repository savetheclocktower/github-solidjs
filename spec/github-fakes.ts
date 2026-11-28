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

/** A GraphQL request the fake GitHub received. */
export interface FakeGithubRequest {
  name: string;
  variables: Record<string, unknown>;
  headers: Headers;
}

/**
 * Replaces `window.fetch` (which urql uses) with a fake GitHub GraphQL API.
 * Each request is answered by the handler for its operation name, with the
 * JSON body the handler returns (`{data}` or `{errors}`). Operations without
 * a handler never answer, so whatever asked stays loading. Requests are
 * recorded in order. Handlers may be added or replaced later.
 */
export function fakeGithub(
  handlers: Record<string, (variables: any) => object | Promise<object>> = {},
  options: {
    /** Answers requests that aren't GraphQL (e.g., the REST API's diffs). */
    rest?(url: string, init?: RequestInit): Response | Promise<Response>;
  } = {}
) {
  let requests: FakeGithubRequest[] = [];
  let restRequests: string[] = [];
  let fetch = spyOn(window, 'fetch').andCallFake((async (url: unknown, init?: RequestInit) => {
    let href = String(url instanceof Request ? url.url : url);
    if (!href.endsWith('/graphql')) {
      restRequests.push(href);
      return options.rest ? options.rest(href, init) : new Promise(() => {});
    }
    let body = JSON.parse(String(init?.body ?? '{}'));
    let name: string =
      body.operationName ?? /(?:query|mutation)\s+(\w+)/.exec(String(body.query ?? ''))?.[1] ?? '';
    requests.push({ name, variables: body.variables ?? {}, headers: new Headers(init?.headers) });
    let handler = handlers[name];
    if (!handler) return new Promise(() => {});
    let result = await handler(body.variables ?? {});
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }) as never);
  return {
    fetch,
    handlers,
    requests,
    /** URLs of the non-GraphQL requests received. */
    restRequests,
    /** Requests for the operation `name`. */
    requestsFor: (name: string) => requests.filter((r) => r.name === name)
  };
}
