'use strict';

var lib_containers_aggregatedReviewsContainer = require('../../lib/containers/aggregated-reviews-container.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_reviewFakes = require('../review-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../index3.js');
require('../../lib/accumulators/review-comments-accumulator.js');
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
require('../../helpers.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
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
require('../../lib/shared/keytar-strategy.js');
require('child_process');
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
require('../../lib/accumulators/review-summaries-accumulator.js');
require('../../moment.js');
require('../../lib/accumulators/review-threads-accumulator.js');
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

// Port changes: the original's render-prop accumulators are now one hook,
// `useAggregatedReviews`, built on three paged queries (reviews, threads, and
// each thread's comments). These run it against a fake GitHub that serves
// those queries, instead of calling each accumulator's render prop by hand.
describe('AggregatedReviewsContainer', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });
  function render() {
    let reviews;
    spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return (() => {
          reviews = lib_containers_aggregatedReviewsContainer.useAggregatedReviews(() => spec_reviewFakes.PR);
          return null;
        })();
      }
    }));
    return reviews;
  }
  it('reports errors from review summaries or review threads', async () => {
    spec_githubFakes.fakeGithub({
      reviewSummariesAccumulatorRefetchQuery: () => ({
        errors: [{
          message: 'everything is on fire'
        }]
      }),
      reviewThreadsAccumulatorQuery: () => ({
        errors: [{
          message: 'tripped over a power cord'
        }]
      })
    });
    let reviews = render();
    await spec_helpers.waitForCondition(() => reviews.errors().length === 2, 'both errors');
    let messages = reviews.errors().map(e => e.message).join(' ');
    spec_helpers.assert.include(messages, 'everything is on fire');
    spec_helpers.assert.include(messages, 'tripped over a power cord');
  });
  it('collects review summaries across pages, oldest first', async () => {
    spec_githubFakes.fakeGithub({
      reviewSummariesAccumulatorRefetchQuery: vars => vars.reviewCursor ? spec_reviewFakes.reviewsResponse([spec_reviewFakes.review('r3', '2019-01-04T00:00:00Z'), spec_reviewFakes.review('r4', '2019-01-02T00:00:00Z')]) : spec_reviewFakes.reviewsResponse([spec_reviewFakes.review('r0', '2019-01-05T00:00:00Z'), spec_reviewFakes.review('r1', '2019-01-01T00:00:00Z'), spec_reviewFakes.review('r2', '2019-01-03T00:00:00Z')], {
        hasNextPage: true,
        endCursor: 'c2'
      }),
      reviewThreadsAccumulatorQuery: () => spec_reviewFakes.threadsResponse([])
    });
    let reviews = render();
    spec_helpers.assert.isTrue(reviews.loading());
    await spec_helpers.waitForCondition(() => reviews.summaries().length === 5, 'every page');
    spec_helpers.assert.deepEqual(reviews.summaries().map(r => r.id), ['r1', 'r4', 'r2', 'r3', 'r0']);
    await spec_helpers.waitForCondition(() => !reviews.loading(), 'done loading');
    spec_helpers.assert.lengthOf(reviews.errors(), 0);
  });
  it('collects and aggregates review threads and comments', async () => {
    let comments = {
      t0: ['10', '11'],
      t1: ['20'],
      t2: ['30', '31', '32']
    };
    spec_githubFakes.fakeGithub({
      reviewSummariesAccumulatorRefetchQuery: () => spec_reviewFakes.reviewsResponse([]),
      reviewThreadsAccumulatorQuery: () => spec_reviewFakes.threadsResponse([spec_reviewFakes.thread('t0'), spec_reviewFakes.thread('t1'), spec_reviewFakes.thread('t2')]),
      reviewCommentsAccumulatorQuery: vars => spec_reviewFakes.commentsResponse(vars.id, comments[vars.id].map(id => spec_reviewFakes.comment(id)))
    });
    let reviews = render();
    await spec_helpers.waitForCondition(() => !reviews.loading() && reviews.commentThreads().length === 3, 'threads and comments');
    spec_helpers.assert.deepEqual(reviews.commentThreads().map(({
      thread,
      comments
    }) => [thread.id, comments.map(c => c.id)]), [['t0', ['10', '11']], ['t1', ['20']], ['t2', ['30', '31', '32']]]);
  });
  it('refetches everything on refetch', async () => {
    let github = spec_githubFakes.fakeGithub({
      reviewSummariesAccumulatorRefetchQuery: () => spec_reviewFakes.reviewsResponse([]),
      reviewThreadsAccumulatorQuery: () => spec_reviewFakes.threadsResponse([spec_reviewFakes.thread('t0')]),
      reviewCommentsAccumulatorQuery: vars => spec_reviewFakes.commentsResponse(vars.id, [])
    });
    let reviews = render();
    await spec_helpers.waitForCondition(() => !reviews.loading(), 'first load');
    let counts = () => ['reviewSummariesAccumulatorRefetchQuery', 'reviewThreadsAccumulatorQuery', 'reviewCommentsAccumulatorQuery'].map(name => github.requestsFor(name).length);
    let before = counts();
    await reviews.refetch();
    await spec_helpers.waitForCondition(() => counts().every((n, i) => n > before[i]), 'every query again');
  });
  it('reports an error encountered during refetch', async () => {
    let fail = false;
    spec_githubFakes.fakeGithub({
      reviewSummariesAccumulatorRefetchQuery: () => fail ? {
        errors: [{
          message: 'kerpow'
        }]
      } : spec_reviewFakes.reviewsResponse([]),
      reviewThreadsAccumulatorQuery: () => spec_reviewFakes.threadsResponse([])
    });
    let reviews = render();
    await spec_helpers.waitForCondition(() => !reviews.loading(), 'first load');
    spec_helpers.assert.lengthOf(reviews.errors(), 0);
    fail = true;
    await reviews.refetch();
    await spec_helpers.waitForCondition(() => reviews.errors().length === 1, 'the error');
    spec_helpers.assert.include(reviews.errors()[0].message, 'kerpow');
  });
});
