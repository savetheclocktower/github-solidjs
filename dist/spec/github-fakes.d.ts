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
