'use strict';

var lib_accumulators_reviewCommentsAccumulator = require('../../lib/accumulators/review-comments-accumulator.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var spec_reviewFakes = require('../review-fakes.js');
var solid = require('../../solid.js');
require('../../index3.js');
require('../../lib/controllers/emoji-reactions-controller.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/mutations/add-reaction.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../web.js');
require('../../lib/atom-environment.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('fs');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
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
require('../../lib/views/offline-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/mutations/remove-reaction.js');
require('../../lib/views/emoji-reactions-view.js');
require('../../lib/atom/tooltip.js');
require('../../lib/controllers/reaction-picker-controller.js');
require('../../lib/views/reaction-picker-view.js');
require('../../lib/queries/keys.js');
require('../../lib/accumulators/accumulator.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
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

// Port changes: the original passed a Relay fragment's comments to the
// `Accumulator` component and its render prop. `useReviewComments` is a hook
// over a paged query now, so these run it against a fake GitHub.
describe('useReviewComments', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });
  function render(threadId = 't0') {
    let result;
    spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return (() => {
          result = lib_accumulators_reviewCommentsAccumulator.useReviewComments(() => spec_reviewFakes.PR.id, threadId);
          return null;
        })();
      }
    }));
    return result;
  }
  const ids = result => result.comments().map(c => c.id);
  it("fetches the thread's comments", async () => {
    let github = spec_githubFakes.fakeGithub({
      reviewCommentsAccumulatorQuery: () => spec_reviewFakes.commentsResponse('t0', [spec_reviewFakes.comment('c10'), spec_reviewFakes.comment('c20'), spec_reviewFakes.comment('c30')])
    });
    let result = render();
    spec_helpers.assert.isTrue(result.loading());
    await spec_helpers.waitForCondition(() => !result.loading(), 'the comments to load');
    spec_helpers.assert.deepEqual(ids(result), ['c10', 'c20', 'c30']);
    spec_helpers.assert.isNull(result.error());
    spec_helpers.assert.deepEqual(github.requestsFor('reviewCommentsAccumulatorQuery')[0].variables, {
      id: 't0',
      commentCount: lib_helpers.PAGE_SIZE
    });
  });
  it('accumulates comments across pages, following the cursor', async () => {
    let github = spec_githubFakes.fakeGithub({
      reviewCommentsAccumulatorQuery: vars => ({
        data: {
          node: {
            ...spec_reviewFakes.thread('t0'),
            comments: vars.commentCursor === 'end0' ? spec_reviewFakes.page([spec_reviewFakes.comment('c2')]) : spec_reviewFakes.page([spec_reviewFakes.comment('c0'), spec_reviewFakes.comment('c1')], {
              hasNextPage: true,
              endCursor: 'end0'
            })
          }
        }
      })
    });
    let result = render();
    await spec_helpers.waitForCondition(() => ids(result).length === 2, 'the first page');
    spec_helpers.assert.isTrue(result.loading(), 'still loading while another page remains');
    await spec_helpers.waitForCondition(() => !result.loading(), 'the second page');
    spec_helpers.assert.deepEqual(ids(result), ['c0', 'c1', 'c2']);
    let requests = github.requestsFor('reviewCommentsAccumulatorQuery');
    spec_helpers.assert.lengthOf(requests, 2);
    spec_helpers.assert.deepEqual(requests[1].variables, {
      id: 't0',
      commentCount: lib_helpers.PAGE_SIZE,
      commentCursor: 'end0'
    });
  });
  it('reports an error from the query', async () => {
    spyOn(console, 'error');
    spec_githubFakes.fakeGithub({
      reviewCommentsAccumulatorQuery: () => ({
        errors: [{
          message: 'oh no'
        }]
      })
    });
    let result = render();
    await spec_helpers.waitForCondition(() => result.error() !== null, 'the error');
    spec_helpers.assert.include(String(result.error().message), 'oh no');
    spec_helpers.assert.deepEqual(result.comments(), []);
  });
  it('finds no comments on a node that is not a review thread', async () => {
    spec_githubFakes.fakeGithub({
      reviewCommentsAccumulatorQuery: () => ({
        data: {
          node: {
            __typename: 'Issue'
          }
        }
      })
    });
    let result = render();
    await spec_helpers.waitForCondition(() => !result.loading(), 'the query to finish');
    spec_helpers.assert.deepEqual(result.comments(), []);
    spec_helpers.assert.isNull(result.error());
  });
});
