'use strict';

var index = require('../../index3.js');
var solid = require('../../solid.js');
var whatTheDiff = require('what-the-diff');
var lib_models_patch_builder = require('../models/patch/builder.js');
var lib_models_patch_filter = require('../models/patch/filter.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
require('../../console.js');
require('../models/patch/file.js');
require('../models/patch/file-patch.js');
require('atom');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('util');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../../graphql.web.js');
require('../views/query-error-view.js');
require('../../web.js');
require('../atom-environment.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
require('../atom/octicon.js');
require('../../index2.js');

/** A failure to fetch or parse a pull request's diff. */
class FetchPatchError extends Error {
  static is(item) {
    return item instanceof FetchPatchError;
  }
  constructor(message, {
    status,
    cause
  } = {}) {
    super(message);
    this.name = 'FetchPatchError';
    this.status = status;
    this.originalError = cause;
  }
}
function patchUrl({
  endpoint,
  owner,
  repo,
  number
}) {
  return endpoint.getRestURI('repos', owner, repo, 'pulls', String(number));
}
function buildPatch(rawDiff, largeDiffThreshold) {
  const {
    filtered,
    removed
  } = lib_models_patch_filter.filter(rawDiff);
  const diffs = whatTheDiff.parse(filtered).map(diff => {
    // Diffs from the API use git's default `a/` and `b/` prefixes and
    // *nix-style path separators — e.g., `a/dir/file1.js`.
    //
    // See https://git-scm.com/docs/git-diff#_generating_patch_text_with_p
    return {
      ...diff,
      newPath: diff.newPath ? lib_helpers.toNativePathSep(diff.newPath.replace(/^[ab]\//, '')) : diff.newPath,
      oldPath: diff.oldPath ? lib_helpers.toNativePathSep(diff.oldPath.replace(/^[ab]\//, '')) : diff.oldPath
    };
  });
  const options = {
    preserveOriginal: true,
    removed
  };
  if (largeDiffThreshold) options.largeDiffThreshold = largeDiffThreshold;
  return lib_models_patch_builder.buildMultiFilePatch(diffs, options);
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
async function fetchPullRequestPatch(target, {
  token,
  largeDiffThreshold,
  previous,
  signal
}) {
  const url = patchUrl(target);
  const headers = {
    Accept: 'application/vnd.github.v3.diff',
    Authorization: `bearer ${token}`
  };
  // Only ask "has it changed?" when we have the answer for "no."
  const cached = previous?.url === url && previous.etag ? previous : null;
  if (cached) headers['If-None-Match'] = cached.etag;
  let response;
  try {
    response = await fetch(url, {
      headers,
      signal
    });
  } catch (err) {
    // Let cancellation propagate as-is, so callers can tell it apart.
    if (signal?.aborted) throw err;
    throw new FetchPatchError(`Network error encountered fetching the patch: ${err.message}.`, {
      cause: err
    });
  }
  if (response.status === 304 && cached) return cached;
  if (!response.ok) {
    throw new FetchPatchError(`Unable to fetch the diff for this pull request: ${response.statusText}.`, {
      status: response.status
    });
  }
  let patch;
  try {
    patch = buildPatch(await response.text(), largeDiffThreshold);
  } catch (err) {
    // `response.text()` rejects if we're cancelled mid-download.
    if (signal?.aborted) throw err;
    console.error(err);
    throw new FetchPatchError('Unable to parse the diff for this pull request.', {
      cause: err
    });
  }
  return {
    url,
    etag: response.headers.get('ETag'),
    patch
  };
}
/**
 * A stateful wrapper around {@link fetchPullRequestPatch} that remembers its
 * last result, for callers that manage fetching themselves (e.g.,
 * `ReviewsContainer` with `createResource`). Prefer
 * {@link usePullRequestPatch} in components.
 */
class PullRequestPatchFetcher {
  constructor(options) {
    this.last = null;
    this.owner = options.owner;
    this.repo = options.repo;
    this.number = options.number;
    this.endpoint = options.endpoint;
    this.token = options.token;
    this.largeDiffThreshold = options.largeDiffThreshold;
  }
  setNewToken(newToken) {
    this.token = newToken;
  }
  async fetch(signal) {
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
}) => ['pull-request', 'patch', endpoint.getHost(), owner, repo, number];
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
function usePullRequestPatch(target, options = {}) {
  const token = lib_hooks_useGithubClient.useGithubClientToken();
  const queryClient = index.useQueryClient();
  const query = index.useQuery(() => {
    // Snapshot the target so each cache entry's `queryFn` always fetches its
    // own pull request, even when refetched after the view has moved on.
    const t = target();
    const queryKey = pullRequestPatchKey(t);
    return {
      queryKey,
      queryFn: ({
        signal
      }) => fetchPullRequestPatch(t, {
        token: token(),
        largeDiffThreshold: options.largeDiffThreshold,
        previous: queryClient.getQueryData(queryKey),
        signal
      }),
      select: fetched => fetched.patch,
      enabled: token() !== null
    };
  });
  // The token isn't part of the key, so a new one (e.g., after logging in
  // again following a 401) wouldn't otherwise trigger a fetch.
  //
  // Not `{ defer: true }`: a deferred `on` doesn't record the input it skips,
  // so the first real change would see `previous` as `undefined`.
  solid.createEffect(solid.on(token, (current, previous) => {
    // The initial run has nothing to nudge.
    if (previous === undefined) return;
    // `null` → token is handled by `enabled` flipping to true, which
    // fetches on its own; only a token *replacement* needs a nudge.
    if (current !== null && previous !== null) void query.refetch();
  }));
  return query;
}

exports.FetchPatchError = FetchPatchError;
exports.PullRequestPatchFetcher = PullRequestPatchFetcher;
exports.fetchPullRequestPatch = fetchPullRequestPatch;
exports.usePullRequestPatch = usePullRequestPatch;
