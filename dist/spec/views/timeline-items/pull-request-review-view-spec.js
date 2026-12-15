'use strict';

var index = require('../../../index5.js');
var lib_views_timelineItems_pullRequestReviewView = require('../../../lib/views/timeline-items/pull-request-review-view.js');
var spec_helpers = require('../../helpers.js');
var spec_render = require('../../render.js');
var solid = require('../../../solid.js');
require('../../../_commonjsHelpers.js');
require('../../../web.js');
require('../../../lib/graphql/index.js');
require('../../../graphql.web.js');
require('../../../helpers.js');
require('atom');
require('../../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../../lib/items/changed-file-item.js');
require('../../../lib/atom/uri-pattern.js');
require('url');
require('../../../lib/package-config.js');
require('../../../package-json.js');
require('../../../lib/items/file-patch-pane-item.js');
require('../../../lib/atom/base-pane-item.js');
require('../../../event-kit.js');
require('../../../lib/models/author.js');
require('../../../lib/models/review-state.js');
require('../../../lib/views/github-dotcom-markdown.js');
require('../../../index2.js');
require('../../../lib/atom/commands.js');
require('../../../lib/atom-environment.js');
require('../../../lib/items/issueish-tooltip-item.js');
require('../../../index3.js');
require('../../../lib/containers/issueish-tooltip-container.js');
require('../../../lib/atom/octicon.js');
require('../../../use-github-client.js');
require('../../../console.js');
require('../../../lib/views/query-error-view.js');
require('../../../lib/views/error-view.js');
require('../../../lib/views/github-login-view.js');
require('../../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../../lib/views/offline-view.js');
require('../../../lib/queries/keys.js');
require('../../../lib/items/user-mention-tooltip-item.js');
require('../../../lib/views/issueish-link.js');
require('../../../lib/items/issueish-detail-item.js');
require('../../../lib/views/time-ago.js');
require('../../../moment.js');
require('../../../lib/solid-setup.js');
require('@electron/remote');
require('../../../dedent.js');
require('electron');
require('../../../lib/get-repo-pipeline-manager.js');
require('../../../lib/action-pipeline.js');
require('../../../composite-git-strategy.js');
require('../../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('dugite');
require('what-the-diff');
require('../../../lib/git-prompt-server.js');
require('net');
require('../../../lib/git-temp-dir.js');
require('../../../lib/git-worker.js');
require('../../../lib/models/command-config.js');
require('crypto');
require('../../../lib/models/patch/file.js');
require('../../../lib/models/branch-set.js');
require('../../../lib/models/branch.js');
require('../../../lib/models/commit.js');
require('../../../lib/models/patch/builder.js');
require('../../../lib/models/patch/file-patch.js');
require('../../../lib/models/patch/patch.js');
require('../../../lib/models/patch/hunk.js');
require('../../../lib/models/patch/region.js');
require('../../../lib/models/patch/multi-file-patch.js');
require('../../../lib/models/patch/patch-buffer.js');
require('../../../lib/models/operation-states.js');
require('../../../lib/models/remote-set.js');
require('../../../lib/models/remote.js');
require('../../../lib/models/endpoint.js');
require('../../../lib/models/repository-states/cache/keys.js');
require('../../../lib/views/git-timings-view.js');
require('../../../lib/models/file-system-change-observer.js');
require('../../../lib/models/event-logger.js');
require('../../../lib/models/repository.js');
require('../../../index4.js');
require('../../../lib/models/repository-states/absent.js');
require('../../../lib/models/repository-states/absent-guess.js');
require('../../../lib/models/repository-states/loading.js');
require('../../../lib/models/repository-states/loading-guess.js');
require('../../../lib/models/repository-states/cloning.js');
require('../../../lib/models/repository-states/destroyed.js');
require('../../../lib/models/repository-states/empty.js');
require('../../../lib/models/repository-states/initializing.js');
require('../../../lib/models/repository-states/present.js');
require('../../../discard-history.js');
require('../../../lib/models/discard-history-stores.js');
require('../../../lib/models/workspace-change-observer.js');
require('../../../lib/models/repository-states/too-large.js');
require('../../../lib/models/repository-states/untrusted-config.js');
require('../../../lib/models/repository-states/untrusted.js');
require('../../../lib/models/repository-states/untrusted-owner.js');
require('../../utils.js');

// No original spec: this timeline item is new in the port.
describe('PullRequestReviewView', () => {
  let build = (overrides = {}, openReviews = () => {}) => {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_timelineItems_pullRequestReviewView.default, {
      get item() {
        return {
          author: {
            login: 'reviewer',
            avatarUrl: 'https://avatars.com/u/3'
          },
          state: 'APPROVED',
          bodyHTML: '<p>Looks good</p>',
          submittedAt: '2026-01-01T00:00:00Z',
          comments: {
            totalCount: 0,
            nodes: []
          },
          ...overrides
        };
      },
      openReviews: openReviews,
      switchToIssueish: async () => {}
    }));
    let find = selector => container.querySelector(selector);
    return {
      find,
      header: () => find('.comment-message-header').textContent
    };
  };
  it('describes the review decision', () => {
    spec_helpers.assert.match(build({
      state: 'APPROVED'
    }).header(), /^reviewer approved these changes/);
    spec_helpers.assert.match(build({
      state: 'CHANGES_REQUESTED'
    }).header(), /^reviewer requested changes/);
    spec_helpers.assert.match(build({
      state: 'COMMENTED'
    }).header(), /^reviewer commented/);
    spec_helpers.assert.match(build({
      state: 'DISMISSED'
    }).header(), /^reviewer reviewed/);
  });
  it('shows the review summary', () => {
    spec_helpers.assert.include(build().find('.github-DotComMarkdownHtml').innerHTML, '<p>Looks good</p>');
  });
  it('shows the only comment of a review without a summary', () => {
    let {
      find,
      header
    } = build({
      state: 'COMMENTED',
      bodyHTML: '',
      comments: {
        totalCount: 1,
        nodes: [{
          path: 'lib/file.js',
          bodyHTML: '<p>Nit</p>'
        }]
      }
    });
    spec_helpers.assert.match(header(), /commented on lib\/file.js/);
    spec_helpers.assert.include(find('.github-DotComMarkdownHtml').innerHTML, '<p>Nit</p>');
  });
  it('links its comment count to the Reviews tab', () => {
    let openReviews = jasmine.createSpy('openReviews');
    let {
      find,
      header
    } = build({
      comments: {
        totalCount: 3,
        nodes: []
      }
    }, openReviews);
    spec_helpers.assert.match(header(), /3 comments/);
    index.fireEvent.click(find('.comment-message-header a'));
    spec_helpers.assert.isTrue(openReviews.wasCalled);
  });
  it('omits the comment count when there are no comments', () => {
    spec_helpers.assert.isNull(build().find('.comment-message-header a'));
  });
});
