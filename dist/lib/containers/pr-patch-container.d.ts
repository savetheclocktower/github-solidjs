import { Accessor } from 'solid-js';
import { Endpoint } from '../models/endpoint';
import MultiFilePatch from '../models/patch/multi-file-patch';
/** Which pull request's diff to fetch. */
export interface PullRequestPatchTarget {
    owner: string;
    repo: string;
    number: number;
    endpoint: Endpoint;
}
/** A failure to fetch or parse a pull request's diff. */
export declare class FetchPatchError extends Error {
    name: string;
    /**
     * The HTTP status, if the server responded. The global query `retry` policy
     * reads this to skip retrying 401s and 404s.
     */
    status?: number;
    originalError?: unknown;
    static is(item: unknown): item is FetchPatchError;
    constructor(message: string, { status, cause }?: {
        status?: number;
        cause?: unknown;
    });
}
/**
 * A fetched diff, plus what's needed to ask GitHub "has it changed?" next
 * time.
 */
export interface FetchedPatch {
    url: string;
    /** Null if the response had no ETag; the next fetch is then unconditional. */
    etag: string | null;
    patch: MultiFilePatch;
}
interface FetchPatchOptions {
    token: string | null;
    /** Diffs larger than this are deferred. Falsy means the builder default. */
    largeDiffThreshold?: number;
    /** The last result for this pull request, for a conditional request. */
    previous?: FetchedPatch | null;
    signal?: AbortSignal;
}
/**
 * Fetches a pull request's diff from GitHub's REST API and parses it into a
 * {@link MultiFilePatch}.
 *
 * If `previous` is the last result for the same URL, this makes a
 * conditional request: an unchanged diff comes back as `304 Not Modified`,
 * which doesn't count against the rate limit, and `previous` is returned
 * as-is, so the patch keeps its identity.
 */
export declare function fetchPullRequestPatch(target: PullRequestPatchTarget, { token, largeDiffThreshold, previous, signal }: FetchPatchOptions): Promise<FetchedPatch>;
/**
 * A stateful wrapper around {@link fetchPullRequestPatch} that remembers its
 * last result, for callers that manage fetching themselves (e.g.,
 * `ReviewsContainer` with `createResource`). Prefer
 * {@link usePullRequestPatch} in components.
 */
export declare class PullRequestPatchFetcher {
    owner: string;
    repo: string;
    number: number;
    endpoint: Endpoint;
    token: string | null;
    largeDiffThreshold?: number;
    private last;
    constructor(options: PullRequestPatchTarget & {
        token: string | null;
        largeDiffThreshold?: number;
    });
    setNewToken(newToken: string | null): void;
    fetch(signal?: AbortSignal): Promise<MultiFilePatch>;
}
/**
 * Fetches a pull request's diff as a {@link MultiFilePatch}. Must be used
 * under a `GithubClientProvider`, which supplies the token.
 *
 * The query's `data` is the patch. Each pull request's cache entry also
 * keeps its own ETag, so `refetch()` on an unchanged diff is a cheap `304`
 * that returns the same `MultiFilePatch` object.
 *
 * While there's no token the query is disabled: `isPending` is true but
 * `isLoading` is false. Gate rendering on `isPending`.
 */
export declare function usePullRequestPatch(target: Accessor<PullRequestPatchTarget>, options?: {
    largeDiffThreshold?: number;
}): import("@tanstack/solid-query").CreateQueryResult<MultiFilePatch, Error>;
export {};
