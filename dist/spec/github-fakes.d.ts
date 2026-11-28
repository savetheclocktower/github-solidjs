import { RepositoryHomeSelectionUser } from '../lib/views/repository-home-selection-view';
export type Org = {
    id: string;
    login?: string;
    avatarUrl?: string;
    viewerCanCreateRepositories?: boolean;
};
/** A user and one page of their organizations, as the fragment returns them. */
export declare function buildUser(orgs: Org[], { id, login, avatarUrl, hasNextPage, endCursor }?: {
    id?: string | undefined;
    login?: string | undefined;
    avatarUrl?: string | undefined;
    hasNextPage?: boolean | undefined;
    endCursor?: string | null | undefined;
}): RepositoryHomeSelectionUser;
/**
 * A GitHub client that answers the view's own query with `pages`, keyed by
 * the organization cursor it asks for (`null` for the first page).
 */
export declare function fakeClient(pages: Map<string | null, RepositoryHomeSelectionUser>): import("@urql/core").Client & {
    query: jasmine.Spy;
};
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
export declare function fakeGithub(handlers?: Record<string, (variables: any) => object | Promise<object>>, options?: {
    /** Answers requests that aren't GraphQL (e.g., the REST API's diffs). */
    rest?(url: string, init?: RequestInit): Response | Promise<Response>;
}): {
    fetch: jasmine.Spy;
    handlers: Record<string, (variables: any) => object | Promise<object>>;
    requests: FakeGithubRequest[];
    /** URLs of the non-GraphQL requests received. */
    restRequests: string[];
    /** Requests for the operation `name`. */
    requestsFor: (name: string) => FakeGithubRequest[];
};
