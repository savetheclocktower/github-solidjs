import path from 'path';
import { createSignal } from 'solid-js';

import {
  FetchedPatch,
  FetchPatchError,
  fetchPullRequestPatch,
  PullRequestPatchFetcher,
  usePullRequestPatch
} from '../../lib/containers/pr-patch-container';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import { getEndpoint } from '../../lib/models/endpoint';
import MultiFilePatch from '../../lib/models/patch/multi-file-patch';

import {
  rawAdditionDiff,
  rawDeletionDiff,
  rawDiff,
  rawDiffWithPathPrefix
} from '../fixtures/diffs/raw-diff';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the original was a render-prop component that fetched in
// `componentDidMount` and on a `refetch` prop. The port splits it into a pure
// `fetchPullRequestPatch`, a stateful `PullRequestPatchFetcher`, and a
// TanStack Query hook, `usePullRequestPatch`; the original's tests are spread
// across those. Its "does not setState after unmount" test has no
// counterpart: TanStack Query owns the result now, and cancels through the
// `signal` (covered below).

const TARGET = {
  owner: 'smashwilson',
  repo: 'pushbot',
  number: 12,
  endpoint: getEndpoint('github.com')
};
const URL = 'https://api.github.com/repos/smashwilson/pushbot/pulls/12';

type FakeResponse = {
  body?: string | null;
  status?: number;
  statusText?: string;
  etag?: string;
};

// Replaces `window.fetch`, answering each call with the next response in
// `responses` (the last one repeats).
function fakeFetch(...responses: FakeResponse[]) {
  let calls = 0;
  return spyOn(window, 'fetch').andCallFake((async () => {
    let r = responses[Math.min(calls++, responses.length - 1)];
    let headers: Record<string, string> = { 'Content-Type': 'text/plain' };
    if (r.etag) headers.ETag = r.etag;
    return new Response(r.body ?? null, {
      status: r.status ?? 200,
      statusText: r.statusText ?? 'OK',
      headers
    });
  }) as never);
}

function headersOf(fetch: jasmine.Spy, call = fetch.mostRecentCall) {
  return (call.args[1] as RequestInit).headers as Record<string, string>;
}

async function rejectionOf(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (err) {
    return err as Error;
  }
  throw new Error('Expected the promise to reject');
}

describe('PullRequestPatchContainer', () => {
  describe('fetchPullRequestPatch', () => {
    function fetchPatch(options: Partial<Parameters<typeof fetchPullRequestPatch>[1]> = {}) {
      return fetchPullRequestPatch(TARGET, { token: 'swordfish', ...options });
    }

    function onlyFilePatch(fetched: FetchedPatch) {
      let filePatches = fetched.patch.getFilePatches();
      assert.strictEqual(filePatches.length, 1);
      return filePatches[0];
    }

    it('builds the correct request', async () => {
      let fetch = fakeFetch({ body: rawDiff });
      await fetchPatch();
      assert.strictEqual(fetch.mostRecentCall.args[0], URL);
      assert.deepEqual(headersOf(fetch), {
        Accept: 'application/vnd.github.v3.diff',
        Authorization: 'bearer swordfish'
      });
    });

    it('parses the diff into a MultiFilePatch', async () => {
      fakeFetch({ body: rawDiff, etag: '12345' });
      let fetched = await fetchPatch();
      assert.isTrue(fetched.patch instanceof MultiFilePatch);
      assert.strictEqual(fetched.url, URL);
      assert.strictEqual(fetched.etag, '12345');

      let fp = onlyFilePatch(fetched);
      assert.strictEqual(fp.getOldFile().getPath(), 'file.txt');
      assert.strictEqual(fp.getNewFile().getPath(), 'file.txt');
      let hunks = fp.getHunks();
      assert.strictEqual(hunks.length, 1);
      assert.strictEqual(hunks[0].getSectionHeading(), 'class Thing {');
    });

    it('removes a/ and b/ prefixes and uses native path separators', async () => {
      fakeFetch({ body: rawDiffWithPathPrefix });
      let fp = onlyFilePatch(await fetchPatch());
      assert.strictEqual(fp.getOldFile().getPath(), path.join('bad/path.txt'));
      assert.strictEqual(fp.getNewFile().getPath(), path.join('bad/path.txt'));
    });

    it('removes the a/ prefix on the old file of a deletion', async () => {
      fakeFetch({ body: rawDeletionDiff });
      let fp = onlyFilePatch(await fetchPatch());
      assert.strictEqual(fp.getOldFile().getPath(), 'deleted');
      assert.isFalse(fp.getNewFile().isPresent());
    });

    it('removes the b/ prefix on the new file of an addition', async () => {
      fakeFetch({ body: rawAdditionDiff });
      let fp = onlyFilePatch(await fetchPatch());
      assert.isFalse(fp.getOldFile().isPresent());
      assert.strictEqual(fp.getNewFile().getPath(), 'added');
    });

    it('respects a custom largeDiffThreshold', async () => {
      fakeFetch({ body: rawDiff });
      let fp = onlyFilePatch(await fetchPatch({ largeDiffThreshold: 1 }));
      assert.isFalse(fp.getRenderStatus().isVisible());
    });

    describe('errors', () => {
      it('reports a network failure', async () => {
        let cause = new Error('kerPOW');
        spyOn(window, 'fetch').andReturn(Promise.reject(cause) as never);
        let err = await rejectionOf(fetchPatch());
        assert.isTrue(FetchPatchError.is(err));
        assert.strictEqual(err.message, 'Network error encountered fetching the patch: kerPOW.');
        assert.strictEqual((err as FetchPatchError).originalError, cause);
      });

      it('reports a non-OK response, with its status', async () => {
        fakeFetch({ body: 'ouch', status: 404, statusText: 'Not found' });
        let err = await rejectionOf(fetchPatch());
        assert.isTrue(FetchPatchError.is(err));
        assert.strictEqual(err.message, 'Unable to fetch the diff for this pull request: Not found.');
        assert.strictEqual((err as FetchPatchError).status, 404);
      });

      it('reports a diff that cannot be parsed', async () => {
        let consoleError = spyOn(console, 'error');
        fakeFetch({ body: 'bad diff no treat for you' });
        let err = await rejectionOf(fetchPatch());
        assert.isTrue(FetchPatchError.is(err));
        assert.strictEqual(err.message, 'Unable to parse the diff for this pull request.');
        assert.isTrue(consoleError.wasCalled);
      });

      it('lets cancellation propagate as-is', async () => {
        let controller = new AbortController();
        let abort = new DOMException('Aborted', 'AbortError');
        spyOn(window, 'fetch').andCallFake((() => {
          controller.abort();
          return Promise.reject(abort);
        }) as never);
        let err = await rejectionOf(fetchPatch({ signal: controller.signal }));
        assert.strictEqual(err, abort);
      });
    });

    describe('conditional requests', () => {
      it('sends If-None-Match for the same URL, and returns the previous result on a 304', async () => {
        let fetch = fakeFetch({ body: rawDiff, etag: '12345' }, { status: 304 });
        let first = await fetchPatch();
        let second = await fetchPatch({ previous: first });

        assert.strictEqual(headersOf(fetch)['If-None-Match'], '12345');
        assert.strictEqual(second, first);
      });

      it('makes an unconditional request when the previous result had no ETag', async () => {
        let fetch = fakeFetch({ body: rawDiff });
        let first = await fetchPatch();
        await fetchPatch({ previous: first });
        assert.isUndefined(headersOf(fetch)['If-None-Match']);
      });

      it('makes an unconditional request when the previous result was for another URL', async () => {
        let fetch = fakeFetch({ body: rawDiff, etag: '12345' });
        let first = await fetchPatch();
        await fetchPullRequestPatch(
          { ...TARGET, number: 13 },
          { token: 'swordfish', previous: first }
        );
        assert.isUndefined(headersOf(fetch)['If-None-Match']);
      });

      it('reparses when the diff has changed', async () => {
        fakeFetch({ body: rawDiff, etag: '12345' }, { body: rawAdditionDiff, etag: '67890' });
        let first = await fetchPatch();
        let second = await fetchPatch({ previous: first });
        assert.notStrictEqual(second.patch, first.patch);
        assert.strictEqual(second.etag, '67890');
        assert.strictEqual(onlyFilePatch(second).getNewFile().getPath(), 'added');
      });
    });
  });

  describe('PullRequestPatchFetcher', () => {
    it('remembers its last result, so an unchanged diff keeps its identity', async () => {
      let fetch = fakeFetch({ body: rawDiff, etag: '12345' }, { status: 304 });
      let fetcher = new PullRequestPatchFetcher({ ...TARGET, token: 'swordfish' });

      let first = await fetcher.fetch();
      let second = await fetcher.fetch();
      assert.strictEqual(headersOf(fetch)['If-None-Match'], '12345');
      assert.strictEqual(second, first);
    });

    it('uses a new token once one is set', async () => {
      let fetch = fakeFetch({ body: rawDiff });
      let fetcher = new PullRequestPatchFetcher({ ...TARGET, token: 'swordfish' });
      fetcher.setNewToken('marlin');
      await fetcher.fetch();
      assert.strictEqual(headersOf(fetch).Authorization, 'bearer marlin');
    });
  });

  describe('usePullRequestPatch', () => {
    function build(initialToken: string | null) {
      let [token, setToken] = createSignal(initialToken);
      let query!: ReturnType<typeof usePullRequestPatch>;
      function Probe() {
        query = usePullRequestPatch(() => TARGET);
        return null;
      }
      renderWithPulsar(() => (
        <GithubClientProvider token={token()}>
          <Probe />
        </GithubClientProvider>
      ));
      return { query: () => query, setToken };
    }

    it('does not fetch without a token', async () => {
      let fetch = fakeFetch({ body: rawDiff });
      let { query } = build(null);
      await new Promise((resolve) => setTimeout(resolve, 50));
      assert.isFalse(fetch.wasCalled);
      assert.isTrue(query().isPending);
      assert.isFalse(query().isLoading);
    });

    it('fetches and parses the patch', async () => {
      fakeFetch({ body: rawDiff });
      let { query } = build('swordfish');
      await waitForCondition(() => query().isSuccess, 'the patch to load');
      assert.isTrue(query().data instanceof MultiFilePatch);
    });

    it('keeps the same patch when a refetch finds the diff unchanged', async () => {
      let fetch = fakeFetch({ body: rawDiff, etag: '12345' }, { status: 304 });
      let { query } = build('swordfish');
      await waitForCondition(() => query().isSuccess, 'the patch to load');
      let first = query().data;

      await query().refetch();
      assert.strictEqual(fetch.callCount, 2);
      assert.strictEqual(headersOf(fetch)['If-None-Match'], '12345');
      assert.strictEqual(query().data, first);
    });

    it('fetches once a token arrives', async () => {
      let fetch = fakeFetch({ body: rawDiff });
      let { query, setToken } = build(null);
      setToken('swordfish');
      await waitForCondition(() => query().isSuccess, 'the patch to load');
      assert.strictEqual(fetch.callCount, 1);
      assert.strictEqual(headersOf(fetch).Authorization, 'bearer swordfish');
    });

    it('refetches with a replacement token', async () => {
      let fetch = fakeFetch({ body: rawDiff });
      let { query, setToken } = build('swordfish');
      await waitForCondition(() => query().isSuccess, 'the patch to load');

      setToken('marlin');
      await waitForCondition(() => fetch.callCount === 2, 'a second fetch');
      assert.strictEqual(headersOf(fetch).Authorization, 'bearer marlin');
    });
  });
});
