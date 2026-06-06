import { Emitter } from 'atom';
import { createSignal, onMount } from 'solid-js';
import { JSX } from 'solid-js/jsx-runtime';
import { Diff, MergeConflictDiff } from 'what-the-diff';
import { parse as parseDiff } from 'what-the-diff';

import { Endpoint } from '../models/endpoint';
import { buildMultiFilePatch } from '../models/patch/builder';
import { BuildFilePatchOptions } from '../models/patch/builder';
import { filter as filterDiff } from '../models/patch/filter';
import MultiFilePatch from '../models/patch/multi-file-patch';

import { toNativePathSep } from '../helpers';
import { Nullable } from '../types/util';

interface FetchPullRequestPatchOptions {
  owner: string;
  repo: string;
  number: number;
  endpoint: Endpoint;
  token: string | null;
  largeDiffThreshold: number;
}

class FetchPatchError extends Error {
  name = 'FetchPatchError';
  originalError?: unknown;
  static is(item: any): item is FetchPatchError {
    return item instanceof FetchPatchError;
  }
  constructor(message: string, originalError?: unknown) {
    super(message);
    this.originalError = originalError;
  }
}
type CursorBundle = Nullable<{
  url: string;
  patch: MultiFilePatch;
  etag: string;
}>;

export class PullRequestPatchFetcher {
  owner: string;
  repo: string;
  number: number;
  endpoint: Endpoint;
  token: string | null;
  largeDiffThreshold: number;

  lastCursor: CursorBundle = { url: null, patch: null, etag: null };

  multiFilePatch: MultiFilePatch | null = null;
  error: FetchPatchError | null = null;

  result: MultiFilePatch | FetchPatchError | null = null;

  abortController = new AbortController();
  emitter = new Emitter();

  constructor({
    owner,
    repo,
    number,
    endpoint,
    token,
    largeDiffThreshold
  }: FetchPullRequestPatchOptions) {
    this.owner = owner;
    this.repo = repo;
    this.number = number;
    this.endpoint = endpoint;
    this.token = token;
    this.largeDiffThreshold = largeDiffThreshold;
  }

  setResult(result: MultiFilePatch | null) {
    let didChange = this.multiFilePatch !== result;
    this.multiFilePatch = result;
    if (didChange) {
      this.emitter.emit('did-update-patch', this.multiFilePatch);
    }
  }

  setNewToken(newToken: string | null) {
    this.token = newToken;
  }

  onDidChangeResult(callback: (patch: MultiFilePatch) => unknown) {
    return this.emitter.on('did-update-patch', callback);
  }

  setError(error: FetchPatchError | null) {
    let didChange = this.error !== error;
    this.error = error;
    if (didChange) {
      this.emitter.emit('did-emit-error', error);
    }
  }

  onDidEmitError(callback: (error: FetchPatchError) => unknown) {
    return this.emitter.on('did-emit-error', callback);
  }

  #aborted() {
    return this.abortController.signal.aborted;
  }

  #getDiffUrl() {
    return this.endpoint.getRestURI(
      'repos',
      this.owner,
      this.repo,
      'pulls',
      String(this.number)
    );
  }

  async fetch(last: CursorBundle = this.lastCursor) {
    let url = this.#getDiffUrl();
    this.abortController = new AbortController();

    let response: Response;
    try {
      const headers: RequestInit['headers'] = {
        Accept: 'application/vnd.github.v3.diff',
        Authorization: `bearer ${this.token}`
      };

      if (url === last.url && last.etag !== null) {
        headers['If-None-Match'] = last.etag;
      }

      response = await fetch(url, { headers });
    } catch (err: any) {
      throw new FetchPatchError(
        `Network error encountered fetching the patch: ${err.message}.`,
        err
      );
    }

    if (response.status === 304) {
      // Not modified.
      if (this.#aborted()) return null;

      this.setResult(last.patch);
      this.setError(null);
      this.lastCursor = last;

      return this.multiFilePatch;
    }

    if (!response.ok) {
      throw new FetchPatchError(
        `Unable to fetch the diff for this pull request: ${response.statusText}.`
      );
    }

    try {
      let etag = response.headers.get('ETag');
      let rawDiff = await response.text();
      if (this.#aborted()) return null;

      let multiFilePatch = this.#buildPatch(rawDiff);

      this.multiFilePatch = multiFilePatch;
      this.error = null;
      this.lastCursor = { url, patch: multiFilePatch, etag: etag ?? '' };
    } catch (err) {
      throw new FetchPatchError(
        'Unable to parse the diff for this pull request.',
        err
      );
    }
    return this.multiFilePatch;
  }

  #buildPatch(rawDiff: string): MultiFilePatch {
    const { filtered, removed } = filterDiff(rawDiff);
    const diffs = parseDiff(filtered).map((diff) => {
      // diff coming from API will have the defaul git diff prefixes a/ and b/ and use *nix-style / path separators.
      // e.g. a/dir/file1.js and b/dir/file2.js
      // see https://git-scm.com/docs/git-diff#_generating_patches_with_p
      return {
        ...diff,
        newPath: diff.newPath
          ? toNativePathSep(diff.newPath.replace(/^[a|b]\//, ''))
          : diff.newPath,
        oldPath: diff.oldPath
          ? toNativePathSep(diff.oldPath.replace(/^[a|b]\//, ''))
          : diff.oldPath
      };
    }) as Exclude<Diff, MergeConflictDiff>[];
    let options: Partial<BuildFilePatchOptions> = {
      preserveOriginal: true,
      removed
    };
    if (this.largeDiffThreshold) {
      options.largeDiffThreshold = this.largeDiffThreshold;
    }
    const mfp = buildMultiFilePatch(diffs, options);
    return mfp;
  }
}

interface PullRequestPatchContainerProps {
  // PR properties
  owner: string;
  repo: string;
  number: number;

  // Connection properties
  endpoint: Endpoint;
  token: string;

  // Fetching and parsing
  refetch?: boolean;
  largeDiffThreshold?: number;

  // Render prop
  children(error: string | null, patch: MultiFilePatch | null): JSX.Element;
}

export default function PullRequestPatchContainer(
  props: PullRequestPatchContainerProps
) {
  const [multiFilePatch, setMultiFilePatch] =
    createSignal<MultiFilePatch | null>(null);
  const [lastCursor, setLastCursor] = createSignal<CursorBundle | null>(null);
  const [error, setError] = createSignal<string | null>(null);

  let mounted = false;
  onMount(() => {
    mounted = true;
  });

  const getDiffUrl = () => {
    return props.endpoint.getRestURI(
      'repos',
      props.owner,
      props.repo,
      'pulls',
      String(props.number)
    );
  };

  const buildPatch = (rawDiff: string) => {
    let { filtered, removed } = filterDiff(rawDiff);
    let diffs = parseDiff(filtered).map((diff) => {
      // Diff coming from the API will have the default git diff prefixes `a/`
      // and `b/` and will use *nix-style / path separators — e.g.,
      // `a/dir/file1.js` and `b/dir/file2.js`.
      //
      // See https://git-scm.com/docs/git-diff#generate_patch_text_with_p
      return {
        ...diff,
        newPath: diff.newPath
          ? toNativePathSep(diff.newPath.replace(/^[a|b]\//, ''))
          : diff.newPath,
        oldPath: diff.oldPath
          ? toNativePathSep(diff.oldPath.replace(/^[a|b]\//, ''))
          : diff.oldPath
      };
    }) as Exclude<Diff, MergeConflictDiff>[];

    let options: Partial<BuildFilePatchOptions> = {
      preserveOriginal: true,
      removed
    };
    if (props.largeDiffThreshold) {
      options.largeDiffThreshold = props.largeDiffThreshold;
    }
    let mfp = buildMultiFilePatch(diffs, options);
    return mfp;
  };

  const fetchDiff = async (last: CursorBundle) => {
    let url = getDiffUrl();
    let response: Response;
    try {
      const headers: RequestInit['headers'] = {
        Accept: 'application/vnd.github.v3.diff',
        Authorization: `bearer ${props.token}`
      };

      if (url === last.url && last.etag !== null) {
        headers['If-None-Match'] = last.etag;
      }

      response = await fetch(url, { headers });
    } catch (err: any) {
      return reportDiffError(
        `Network error encountered fetching the patch: ${err.message}.`,
        err
      );
    }

    if (response.status === 304) {
      // Not modified.
      if (!mounted) return null;

      setMultiFilePatch(last.patch);
      setError(null);
      setLastCursor(last);
    }

    if (!response.ok) {
      return reportDiffError(
        `Unable to fetch the diff for this pull request: ${response.statusText}.`
      );
    }

    try {
      let etag = response.headers.get('ETag');
      let rawDiff = await response.text();
      if (!mounted) return null;

      let multiFilePatch = buildPatch(rawDiff);

      setMultiFilePatch(multiFilePatch);
      setError(null);
      setLastCursor({ url, patch: multiFilePatch, etag: etag ?? '' });
    } catch (err) {
      return reportDiffError(
        'Unable to parse the diff for this pull request.',
        err
      );
    }
  };

  const reportDiffError = (message: string, error?: unknown) => {
    if (!mounted) return null;
    if (error) console.error(error);
    setError(message);
  };

  return props.children(error(), multiFilePatch());
}
