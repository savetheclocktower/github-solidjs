import { useQuery, useQueryClient } from '@tanstack/solid-query';
import { Accessor, createEffect, on } from 'solid-js';
import { Diff, MergeConflictDiff, parse as parseDiff } from 'what-the-diff';

import { Endpoint } from '../models/endpoint';
import {
  BuildFilePatchOptions,
  buildMultiFilePatch
} from '../models/patch/builder';
import { filter as filterDiff } from '../models/patch/filter';
import MultiFilePatch from '../models/patch/multi-file-patch';

import { toNativePathSep } from '../helpers';
import { useGithubClientToken } from '../hooks/use-github-client';

/** Which pull request's diff to fetch. */
export interface PullRequestPatchTarget {
  owner: string;
  repo: string;
  number: number;
  endpoint: Endpoint;
}

/** A failure to fetch or parse a pull request's diff. */
export class FetchPatchError extends Error {
  name = 'FetchPatchError';

  /**
   * The HTTP status, if the server responded. The global query `retry` policy
   * reads this to skip retrying 401s and 404s.
   */
  status?: number;
  originalError?: unknown;

  static is(item: unknown): item is FetchPatchError {
    return item instanceof FetchPatchError;
  }

  constructor(
    message: string,
    { status, cause }: { status?: number; cause?: unknown } = {}
  ) {
    super(message);
    this.status = status;
    this.originalError = cause;
  }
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

function patchUrl({ endpoint, owner, repo, number }: PullRequestPatchTarget) {
  return endpoint.getRestURI('repos', owner, repo, 'pulls', String(number));
}

function buildPatch(
  rawDiff: string,
  largeDiffThreshold?: number
): MultiFilePatch {
  const { filtered, removed } = filterDiff(rawDiff);
  const diffs = parseDiff(filtered).map((diff) => {
    // Diffs from the API use git's default `a/` and `b/` prefixes and
    // *nix-style path separators — e.g., `a/dir/file1.js`.
    //
    // See https://git-scm.com/docs/git-diff#_generating_patch_text_with_p
    return {
      ...diff,
      newPath: diff.newPath
        ? toNativePathSep(diff.newPath.replace(/^[ab]\//, ''))
        : diff.newPath,
      oldPath: diff.oldPath
        ? toNativePathSep(diff.oldPath.replace(/^[ab]\//, ''))
        : diff.oldPath
    };
  }) as Exclude<Diff, MergeConflictDiff>[];

  const options: Partial<BuildFilePatchOptions> = {
    preserveOriginal: true,
    removed
  };
  if (largeDiffThreshold) options.largeDiffThreshold = largeDiffThreshold;
  return buildMultiFilePatch(diffs, options);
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
export async function fetchPullRequestPatch(
  target: PullRequestPatchTarget,
  { token, largeDiffThreshold, previous, signal }: FetchPatchOptions
): Promise<FetchedPatch> {
  const url = patchUrl(target);

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3.diff',
    Authorization: `bearer ${token}`
  };
  // Only ask "has it changed?" when we have the answer for "no."
  const cached = previous?.url === url && previous.etag ? previous : null;
  if (cached) headers['If-None-Match'] = cached.etag!;

  let response: Response;
  try {
    response = await fetch(url, { headers, signal });
  } catch (err) {
    // Let cancellation propagate as-is, so callers can tell it apart.
    if (signal?.aborted) throw err;
    throw new FetchPatchError(
      `Network error encountered fetching the patch: ${(err as Error).message}.`,
      { cause: err }
    );
  }

  if (response.status === 304 && cached) return cached;

  if (!response.ok) {
    throw new FetchPatchError(
      `Unable to fetch the diff for this pull request: ${response.statusText}.`,
      { status: response.status }
    );
  }

  let patch: MultiFilePatch;
  try {
    patch = buildPatch(await response.text(), largeDiffThreshold);
  } catch (err) {
    // `response.text()` rejects if we're cancelled mid-download.
    if (signal?.aborted) throw err;
    console.error(err);
    throw new FetchPatchError(
      'Unable to parse the diff for this pull request.',
      { cause: err }
    );
  }

  return { url, etag: response.headers.get('ETag'), patch };
}

/**
 * A stateful wrapper around {@link fetchPullRequestPatch} that remembers its
 * last result, for callers that manage fetching themselves (e.g.,
 * `ReviewsContainer` with `createResource`). Prefer
 * {@link usePullRequestPatch} in components.
 */
export class PullRequestPatchFetcher {
  owner: string;
  repo: string;
  number: number;
  endpoint: Endpoint;
  token: string | null;
  largeDiffThreshold?: number;

  private last: FetchedPatch | null = null;

  constructor(
    options: PullRequestPatchTarget & {
      token: string | null;
      largeDiffThreshold?: number;
    }
  ) {
    this.owner = options.owner;
    this.repo = options.repo;
    this.number = options.number;
    this.endpoint = options.endpoint;
    this.token = options.token;
    this.largeDiffThreshold = options.largeDiffThreshold;
  }

  setNewToken(newToken: string | null) {
    this.token = newToken;
  }

  async fetch(signal?: AbortSignal): Promise<MultiFilePatch> {
    this.last = await fetchPullRequestPatch(this, {
      token: this.token,
      largeDiffThreshold: this.largeDiffThreshold,
      previous: this.last,
      signal
    });
    return this.last.patch;
  }
}

// TODO: Move into `KEYS` (`lib/queries/keys.ts`).
const pullRequestPatchKey = ({
  endpoint,
  owner,
  repo,
  number
}: PullRequestPatchTarget) =>
  ['pull-request', 'patch', endpoint.getHost(), owner, repo, number] as const;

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
export function usePullRequestPatch(
  target: Accessor<PullRequestPatchTarget>,
  options: { largeDiffThreshold?: number } = {}
) {
  const token = useGithubClientToken();
  const queryClient = useQueryClient();

  const query = useQuery(() => {
    // Snapshot the target so each cache entry's `queryFn` always fetches its
    // own pull request, even when refetched after the view has moved on.
    const t = target();
    const queryKey = pullRequestPatchKey(t);
    return {
      queryKey,
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        fetchPullRequestPatch(t, {
          token: token(),
          largeDiffThreshold: options.largeDiffThreshold,
          previous: queryClient.getQueryData<FetchedPatch>(queryKey),
          signal
        }),
      select: (fetched: FetchedPatch) => fetched.patch,
      enabled: token() !== null
    };
  });

  // The token isn't part of the key, so a new one (e.g., after logging in
  // again following a 401) wouldn't otherwise trigger a fetch.
  //
  // Not `{ defer: true }`: a deferred `on` doesn't record the input it skips,
  // so the first real change would see `previous` as `undefined`.
  createEffect(
    on(token, (current, previous) => {
      // The initial run has nothing to nudge.
      if (previous === undefined) return;
      // `null` → token is handled by `enabled` flipping to true, which
      // fetches on its own; only a token *replacement* needs a nudge.
      if (current !== null && previous !== null) void query.refetch();
    })
  );

  return query;
}
