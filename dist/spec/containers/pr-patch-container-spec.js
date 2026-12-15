'use strict';

var path = require('path');
var solid = require('../../solid.js');
var lib_containers_prPatchContainer = require('../../lib/containers/pr-patch-container.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_patch_multiFilePatch = require('../../lib/models/patch/multi-file-patch.js');
var rawDiff = require('../../raw-diff.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../index3.js');
require('what-the-diff');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/file-patch.js');
require('atom');
require('../../helpers.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/patch/filter.js');
require('../../graphql.web.js');
require('../../lib/views/query-error-view.js');
require('../../web.js');
require('../../lib/atom-environment.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../dedent.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('dugite');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../utils.js');
require('../../index5.js');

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
  endpoint: lib_models_endpoint.getEndpoint('github.com')
};
const URL = 'https://api.github.com/repos/smashwilson/pushbot/pulls/12';
// Replaces `window.fetch`, answering each call with the next response in
// `responses` (the last one repeats).
function fakeFetch(...responses) {
  let calls = 0;
  return spyOn(window, 'fetch').andCallFake(async () => {
    let r = responses[Math.min(calls++, responses.length - 1)];
    let headers = {
      'Content-Type': 'text/plain'
    };
    if (r.etag) headers.ETag = r.etag;
    return new Response(r.body ?? null, {
      status: r.status ?? 200,
      statusText: r.statusText ?? 'OK',
      headers
    });
  });
}
function headersOf(fetch, call = fetch.mostRecentCall) {
  return call.args[1].headers;
}
async function rejectionOf(promise) {
  try {
    await promise;
  } catch (err) {
    return err;
  }
  throw new Error('Expected the promise to reject');
}
describe('PullRequestPatchContainer', () => {
  describe('fetchPullRequestPatch', () => {
    function fetchPatch(options = {}) {
      return lib_containers_prPatchContainer.fetchPullRequestPatch(TARGET, {
        token: 'swordfish',
        ...options
      });
    }
    function onlyFilePatch(fetched) {
      let filePatches = fetched.patch.getFilePatches();
      spec_helpers.assert.strictEqual(filePatches.length, 1);
      return filePatches[0];
    }
    it('builds the correct request', async () => {
      let fetch = fakeFetch({
        body: rawDiff.rawDiff
      });
      await fetchPatch();
      spec_helpers.assert.strictEqual(fetch.mostRecentCall.args[0], URL);
      spec_helpers.assert.deepEqual(headersOf(fetch), {
        Accept: 'application/vnd.github.v3.diff',
        Authorization: 'bearer swordfish'
      });
    });
    it('parses the diff into a MultiFilePatch', async () => {
      fakeFetch({
        body: rawDiff.rawDiff,
        etag: '12345'
      });
      let fetched = await fetchPatch();
      spec_helpers.assert.isTrue(fetched.patch instanceof lib_models_patch_multiFilePatch);
      spec_helpers.assert.strictEqual(fetched.url, URL);
      spec_helpers.assert.strictEqual(fetched.etag, '12345');
      let fp = onlyFilePatch(fetched);
      spec_helpers.assert.strictEqual(fp.getOldFile().getPath(), 'file.txt');
      spec_helpers.assert.strictEqual(fp.getNewFile().getPath(), 'file.txt');
      let hunks = fp.getHunks();
      spec_helpers.assert.strictEqual(hunks.length, 1);
      spec_helpers.assert.strictEqual(hunks[0].getSectionHeading(), 'class Thing {');
    });
    it('removes a/ and b/ prefixes and uses native path separators', async () => {
      fakeFetch({
        body: rawDiff.rawDiffWithPathPrefix
      });
      let fp = onlyFilePatch(await fetchPatch());
      spec_helpers.assert.strictEqual(fp.getOldFile().getPath(), path.join('bad/path.txt'));
      spec_helpers.assert.strictEqual(fp.getNewFile().getPath(), path.join('bad/path.txt'));
    });
    it('removes the a/ prefix on the old file of a deletion', async () => {
      fakeFetch({
        body: rawDiff.rawDeletionDiff
      });
      let fp = onlyFilePatch(await fetchPatch());
      spec_helpers.assert.strictEqual(fp.getOldFile().getPath(), 'deleted');
      spec_helpers.assert.isFalse(fp.getNewFile().isPresent());
    });
    it('removes the b/ prefix on the new file of an addition', async () => {
      fakeFetch({
        body: rawDiff.rawAdditionDiff
      });
      let fp = onlyFilePatch(await fetchPatch());
      spec_helpers.assert.isFalse(fp.getOldFile().isPresent());
      spec_helpers.assert.strictEqual(fp.getNewFile().getPath(), 'added');
    });
    it('respects a custom largeDiffThreshold', async () => {
      fakeFetch({
        body: rawDiff.rawDiff
      });
      let fp = onlyFilePatch(await fetchPatch({
        largeDiffThreshold: 1
      }));
      spec_helpers.assert.isFalse(fp.getRenderStatus().isVisible());
    });
    describe('errors', () => {
      it('reports a network failure', async () => {
        let cause = new Error('kerPOW');
        spyOn(window, 'fetch').andReturn(Promise.reject(cause));
        let err = await rejectionOf(fetchPatch());
        spec_helpers.assert.isTrue(lib_containers_prPatchContainer.FetchPatchError.is(err));
        spec_helpers.assert.strictEqual(err.message, 'Network error encountered fetching the patch: kerPOW.');
        spec_helpers.assert.strictEqual(err.originalError, cause);
      });
      it('reports a non-OK response, with its status', async () => {
        fakeFetch({
          body: 'ouch',
          status: 404,
          statusText: 'Not found'
        });
        let err = await rejectionOf(fetchPatch());
        spec_helpers.assert.isTrue(lib_containers_prPatchContainer.FetchPatchError.is(err));
        spec_helpers.assert.strictEqual(err.message, 'Unable to fetch the diff for this pull request: Not found.');
        spec_helpers.assert.strictEqual(err.status, 404);
      });
      it('reports a diff that cannot be parsed', async () => {
        let consoleError = spyOn(console, 'error');
        fakeFetch({
          body: 'bad diff no treat for you'
        });
        let err = await rejectionOf(fetchPatch());
        spec_helpers.assert.isTrue(lib_containers_prPatchContainer.FetchPatchError.is(err));
        spec_helpers.assert.strictEqual(err.message, 'Unable to parse the diff for this pull request.');
        spec_helpers.assert.isTrue(consoleError.wasCalled);
      });
      it('lets cancellation propagate as-is', async () => {
        let controller = new AbortController();
        let abort = new DOMException('Aborted', 'AbortError');
        spyOn(window, 'fetch').andCallFake(() => {
          controller.abort();
          return Promise.reject(abort);
        });
        let err = await rejectionOf(fetchPatch({
          signal: controller.signal
        }));
        spec_helpers.assert.strictEqual(err, abort);
      });
    });
    describe('conditional requests', () => {
      it('sends If-None-Match for the same URL, and returns the previous result on a 304', async () => {
        let fetch = fakeFetch({
          body: rawDiff.rawDiff,
          etag: '12345'
        }, {
          status: 304
        });
        let first = await fetchPatch();
        let second = await fetchPatch({
          previous: first
        });
        spec_helpers.assert.strictEqual(headersOf(fetch)['If-None-Match'], '12345');
        spec_helpers.assert.strictEqual(second, first);
      });
      it('makes an unconditional request when the previous result had no ETag', async () => {
        let fetch = fakeFetch({
          body: rawDiff.rawDiff
        });
        let first = await fetchPatch();
        await fetchPatch({
          previous: first
        });
        spec_helpers.assert.isUndefined(headersOf(fetch)['If-None-Match']);
      });
      it('makes an unconditional request when the previous result was for another URL', async () => {
        let fetch = fakeFetch({
          body: rawDiff.rawDiff,
          etag: '12345'
        });
        let first = await fetchPatch();
        await lib_containers_prPatchContainer.fetchPullRequestPatch({
          ...TARGET,
          number: 13
        }, {
          token: 'swordfish',
          previous: first
        });
        spec_helpers.assert.isUndefined(headersOf(fetch)['If-None-Match']);
      });
      it('reparses when the diff has changed', async () => {
        fakeFetch({
          body: rawDiff.rawDiff,
          etag: '12345'
        }, {
          body: rawDiff.rawAdditionDiff,
          etag: '67890'
        });
        let first = await fetchPatch();
        let second = await fetchPatch({
          previous: first
        });
        spec_helpers.assert.notStrictEqual(second.patch, first.patch);
        spec_helpers.assert.strictEqual(second.etag, '67890');
        spec_helpers.assert.strictEqual(onlyFilePatch(second).getNewFile().getPath(), 'added');
      });
    });
  });
  describe('PullRequestPatchFetcher', () => {
    it('remembers its last result, so an unchanged diff keeps its identity', async () => {
      let fetch = fakeFetch({
        body: rawDiff.rawDiff,
        etag: '12345'
      }, {
        status: 304
      });
      let fetcher = new lib_containers_prPatchContainer.PullRequestPatchFetcher({
        ...TARGET,
        token: 'swordfish'
      });
      let first = await fetcher.fetch();
      let second = await fetcher.fetch();
      spec_helpers.assert.strictEqual(headersOf(fetch)['If-None-Match'], '12345');
      spec_helpers.assert.strictEqual(second, first);
    });
    it('uses a new token once one is set', async () => {
      let fetch = fakeFetch({
        body: rawDiff.rawDiff
      });
      let fetcher = new lib_containers_prPatchContainer.PullRequestPatchFetcher({
        ...TARGET,
        token: 'swordfish'
      });
      fetcher.setNewToken('marlin');
      await fetcher.fetch();
      spec_helpers.assert.strictEqual(headersOf(fetch).Authorization, 'bearer marlin');
    });
  });
  describe('usePullRequestPatch', () => {
    function build(initialToken) {
      let [token, setToken] = solid.createSignal(initialToken);
      let query;
      function Probe() {
        query = lib_containers_prPatchContainer.usePullRequestPatch(() => TARGET);
        return null;
      }
      spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
        get token() {
          return token();
        },
        get children() {
          return solid.createComponent(Probe, {});
        }
      }));
      return {
        query: () => query,
        setToken
      };
    }
    it('does not fetch without a token', async () => {
      let fetch = fakeFetch({
        body: rawDiff.rawDiff
      });
      let {
        query
      } = build(null);
      await new Promise(resolve => setTimeout(resolve, 50));
      spec_helpers.assert.isFalse(fetch.wasCalled);
      spec_helpers.assert.isTrue(query().isPending);
      spec_helpers.assert.isFalse(query().isLoading);
    });
    it('fetches and parses the patch', async () => {
      fakeFetch({
        body: rawDiff.rawDiff
      });
      let {
        query
      } = build('swordfish');
      await spec_helpers.waitForCondition(() => query().isSuccess, 'the patch to load');
      spec_helpers.assert.isTrue(query().data instanceof lib_models_patch_multiFilePatch);
    });
    it('keeps the same patch when a refetch finds the diff unchanged', async () => {
      let fetch = fakeFetch({
        body: rawDiff.rawDiff,
        etag: '12345'
      }, {
        status: 304
      });
      let {
        query
      } = build('swordfish');
      await spec_helpers.waitForCondition(() => query().isSuccess, 'the patch to load');
      let first = query().data;
      await query().refetch();
      spec_helpers.assert.strictEqual(fetch.callCount, 2);
      spec_helpers.assert.strictEqual(headersOf(fetch)['If-None-Match'], '12345');
      spec_helpers.assert.strictEqual(query().data, first);
    });
    it('fetches once a token arrives', async () => {
      let fetch = fakeFetch({
        body: rawDiff.rawDiff
      });
      let {
        query,
        setToken
      } = build(null);
      setToken('swordfish');
      await spec_helpers.waitForCondition(() => query().isSuccess, 'the patch to load');
      spec_helpers.assert.strictEqual(fetch.callCount, 1);
      spec_helpers.assert.strictEqual(headersOf(fetch).Authorization, 'bearer swordfish');
    });
    it('refetches with a replacement token', async () => {
      let fetch = fakeFetch({
        body: rawDiff.rawDiff
      });
      let {
        query,
        setToken
      } = build('swordfish');
      await spec_helpers.waitForCondition(() => query().isSuccess, 'the patch to load');
      setToken('marlin');
      await spec_helpers.waitForCondition(() => fetch.callCount === 2, 'a second fetch');
      spec_helpers.assert.strictEqual(headersOf(fetch).Authorization, 'bearer marlin');
    });
  });
});
