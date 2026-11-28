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
/**
 * Replaces `window.fetch` (which urql uses) with a fake GitHub GraphQL API.
 * Each request is answered by the handler for its operation name, with the
 * JSON body the handler returns (`{data}` or `{errors}`). Operations without
 * a handler never answer, so whatever asked stays loading. Requests are
 * recorded in order. Handlers may be added or replaced later.
 */
function fakeGithub(handlers = {}, options = {}) {
  let requests = [];
  let restRequests = [];
  let fetch = spyOn(window, 'fetch').andCallFake(async (url, init) => {
    let href = String(url instanceof Request ? url.url : url);
    if (!href.endsWith('/graphql')) {
      restRequests.push(href);
      return options.rest ? options.rest(href, init) : new Promise(() => {});
    }
    let body = JSON.parse(String(init?.body ?? '{}'));
    let name = body.operationName ?? /(?:query|mutation)\s+(\w+)/.exec(String(body.query ?? ''))?.[1] ?? '';
    requests.push({
      name,
      variables: body.variables ?? {},
      headers: new Headers(init?.headers)
    });
    let handler = handlers[name];
    if (!handler) return new Promise(() => {});
    let result = await handler(body.variables ?? {});
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  });
  return {
    fetch,
    handlers,
    requests,
    /** URLs of the non-GraphQL requests received. */
    restRequests,
    /** Requests for the operation `name`. */
    requestsFor: name => requests.filter(r => r.name === name)
  };
}

exports.buildUser = buildUser;
exports.fakeClient = fakeClient;
exports.fakeGithub = fakeGithub;
