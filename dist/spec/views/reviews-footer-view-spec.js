'use strict';

var index = require('../../index5.js');
var lib_views_reviewsFooterView = require('../../lib/views/reviews-footer-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('atom');
require('../../dedent.js');
require('electron');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../event-kit.js');
require('../../helpers.js');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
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
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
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
require('../../index3.js');
require('../../lib/atom-environment.js');

// Port changes: dropped "records an event when review is started from footer"
// (the port has no telemetry). Added: the "Start a new review" link goes to
// the pull request. (It isn't clicked, so no browser opens.)
describe('ReviewsFooterView', () => {
  function build(overrides = {}) {
    let props = {
      commentsResolved: 3,
      totalComments: 4,
      pullRequestURL: 'https://github.com/atom/github/pull/1',
      openReviews: () => {},
      ...overrides
    };
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_reviewsFooterView, props));
    let find = selector => result.container.querySelector(selector);
    return {
      ...result,
      find
    };
  }
  it('renders the resolved and total comment counts', () => {
    let {
      find
    } = build({
      commentsResolved: 4,
      totalComments: 7
    });
    spec_helpers.assert.strictEqual(find('.github-ReviewsFooterView-commentsResolved').textContent, '4');
    spec_helpers.assert.strictEqual(find('.github-ReviewsFooterView-totalComments').textContent, '7');
    let progress = find('.github-ReviewsFooterView-progessBar');
    spec_helpers.assert.strictEqual(progress.value, 4);
    spec_helpers.assert.strictEqual(progress.max, 7);
  });
  it('triggers openReviews on button click', () => {
    let openReviews = jasmine.createSpy('openReviews');
    let {
      find
    } = build({
      openReviews
    });
    index.fireEvent.click(find('.github-ReviewsFooterView-openReviewsButton'));
    spec_helpers.assert.isTrue(openReviews.wasCalled);
  });
  it('links "Start a new review" to the pull request', () => {
    let {
      find
    } = build({
      pullRequestURL: 'https://github.com/owner/repo/pull/12'
    });
    spec_helpers.assert.strictEqual(find('.github-ReviewsFooterView-reviewChangesButton').getAttribute('href'), 'https://github.com/owner/repo/pull/12');
  });
});
