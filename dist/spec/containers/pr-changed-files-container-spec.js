'use strict';

var index = require('../../index5.js');
var index$1 = require('../../index3.js');
var lib_containers_prChangedFilesContainer = require('../../lib/containers/pr-changed-files-container.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var rawDiff = require('../../raw-diff.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/controllers/multi-file-patch-controller.js');
require('path');
require('../../lib/atom-environment.js');
require('../../composite-git-strategy.js');
require('os');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/views/multi-file-patch-view.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/decoration.js');
require('../../marker.js');
require('../../lib/atom/gutter.js');
require('../../lib/controllers/comment-gutter-decoration-controller.js');
require('../../lib/items/reviews-item.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/file-patch-header-view.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/views/hunk-header-view.js');
require('../../keystroke.js');
require('../../lib/atom/tooltip.js');
require('../../lib/views/error-view.js');
require('../../lib/views/loading-view.js');
require('../../lib/containers/pr-patch-container.js');
require('../../lib/models/patch/filter.js');
require('../../graphql.web.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/shared/keytar-strategy.js');
require('../../lib/views/offline-view.js');
require('../../dedent.js');
require('../../lib/solid-setup.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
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
describe('PullRequestChangedFilesContainer', () => {
  let repository;
  spec_helpers.sizeDiffViews();
  beforeEach(async () => {
    jasmine.useRealClock();
    repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository());
  });
  function build(overrides = {}, token = '1234') {
    let editor;
    let [props, setProps] = index$1.createStore({
      owner: 'atom',
      repo: 'github',
      number: 1804,
      endpoint: lib_models_endpoint.getEndpoint('github.com'),
      localRepository: repository,
      reviewCommentsLoading: false,
      reviewCommentThreads: [],
      isRefreshing: false,
      itemType: 'IssueishDetailItem',
      destroy: () => {},
      onOpenFilesTab: () => ({
        dispose() {}
      }),
      ...overrides,
      refEditor: e => editor = e
    });
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: token,
      get children() {
        return solid.createComponent(lib_containers_prChangedFilesContainer, props);
      }
    }));
    Object.assign(result.container.style, {
      height: '800px',
      width: '800px',
      display: 'flex'
    });
    let find = selector => result.container.querySelector(selector);
    return {
      ...result,
      setProps,
      find,
      editor: () => editor
    };
  }
  describe('while the patch is loading', () => {
    it('renders a LoadingView', () => {
      spyOn(window, 'fetch').andReturn(new Promise(() => {}));
      let {
        find
      } = build();
      spec_helpers.assert.isNotNull(find('.github-Loader'));
    });
    it('renders a LoadingView, without fetching, while there is no token', async () => {
      let fetch = fakeFetch({
        body: rawDiff.rawDiff
      });
      let {
        find
      } = build({}, null);
      await new Promise(resolve => setTimeout(resolve, 50));
      spec_helpers.assert.isNotNull(find('.github-Loader'));
      spec_helpers.assert.isFalse(fetch.wasCalled);
    });
  });
  describe('when the patch is fetched successfully', () => {
    it('passes the patch to a MultiFilePatchController', async () => {
      fakeFetch({
        body: rawDiff.rawDiff
      });
      let {
        find,
        editor
      } = build();
      await spec_helpers.waitForCondition(() => !!editor(), 'the patch editor');
      spec_helpers.assert.include(editor().getText(), 'new line');
      spec_helpers.assert.isNull(find('.github-Loader'));
    });
    it('refetches when the detail view refreshes, keeping the view for an unchanged diff', async () => {
      let fetch = fakeFetch({
        body: rawDiff.rawDiff,
        etag: '12345'
      }, {
        status: 304
      });
      let {
        setProps,
        editor
      } = build();
      await spec_helpers.waitForCondition(() => !!editor(), 'the patch editor');
      let first = editor();
      setProps('isRefreshing', true);
      await spec_helpers.waitForCondition(() => fetch.callCount === 2, 'a refetch');
      let headers = fetch.mostRecentCall.args[1].headers;
      spec_helpers.assert.strictEqual(headers['If-None-Match'], '12345');
      // Give a (wrong) remount the chance to happen.
      await new Promise(resolve => setTimeout(resolve, 50));
      spec_helpers.assert.strictEqual(editor(), first);
    });
    it('does not refetch if it starts out refreshing', async () => {
      let fetch = fakeFetch({
        body: rawDiff.rawDiff
      });
      let {
        editor
      } = build({
        isRefreshing: true
      });
      await spec_helpers.waitForCondition(() => !!editor(), 'the patch editor');
      await new Promise(resolve => setTimeout(resolve, 50));
      spec_helpers.assert.strictEqual(fetch.callCount, 1);
    });
  });
  describe('when the patch load fails', () => {
    it('renders the message in an ErrorView', async () => {
      fakeFetch({
        body: 'ouch',
        status: 404,
        statusText: 'Not found'
      });
      let {
        find
      } = build();
      await spec_helpers.waitForCondition(() => !!find('.github-Message'), 'the error view');
      spec_helpers.assert.strictEqual(find('.github-Message-description').textContent, 'Unable to fetch the diff for this pull request: Not found.');
    });
    it('retries from the ErrorView', async () => {
      let fetch = fakeFetch({
        body: 'ouch',
        status: 500,
        statusText: 'Oops'
      }, {
        body: rawDiff.rawDiff
      });
      let {
        find,
        editor
      } = build();
      await spec_helpers.waitForCondition(() => !!find('.github-Message-button'), 'the retry button');
      index.fireEvent.click(find('.github-Message-button'));
      await spec_helpers.waitForCondition(() => !!editor(), 'the patch editor');
      spec_helpers.assert.strictEqual(fetch.callCount, 2);
      spec_helpers.assert.isNull(find('.github-Message'));
    });
  });
});
