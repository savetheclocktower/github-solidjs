'use strict';

var lib_helpers = require('../../../helpers.js');
var lib_views_timelineItems_issueCommentView = require('../../../lib/views/timeline-items/issue-comment-view.js');
var spec_helpers = require('../../helpers.js');
var spec_render = require('../../render.js');
var spec_views_timelineItems_timelineFakes = require('./timeline-fakes.js');
var solid = require('../../../solid.js');
require('atom');
require('../../../index.js');
require('../../../_commonjsHelpers.js');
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
require('../../../web.js');
require('../../../lib/atom/octicon.js');
require('../../../index2.js');
require('../../../lib/graphql/index.js');
require('../../../graphql.web.js');
require('../../../lib/views/github-dotcom-markdown.js');
require('../../../lib/atom/commands.js');
require('../../../lib/atom-environment.js');
require('../../../lib/items/issueish-tooltip-item.js');
require('../../../index3.js');
require('../../../lib/containers/issueish-tooltip-container.js');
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
require('../../../index5.js');

describe('IssueCommentView', () => {
  let build = (author = {
    login: 'author',
    avatarUrl: 'https://avatars.com/u/1'
  }) => {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_timelineItems_issueCommentView.default, {
      item: {
        author,
        bodyHTML: '<p>body</p>',
        createdAt: '2018-07-02T09:00:00Z',
        url: 'https://github.com/a/b/issues/1#c'
      },
      switchToIssueish: async () => {}
    }));
    return selector => container.querySelector(selector);
  };
  it('renders the comment data', () => {
    let find = build();
    spec_helpers.assert.strictEqual(find('img.author-avatar').getAttribute('src'), 'https://avatars.com/u/1');
    spec_helpers.assert.strictEqual(find('img.author-avatar').getAttribute('title'), 'author');
    spec_helpers.assert.match(find('.comment-message-header').textContent, /^author commented/);
    spec_helpers.assert.strictEqual(find('.timeago').textContent, spec_views_timelineItems_timelineFakes.timeAgoText('2018-07-02T09:00:00Z'));
    spec_helpers.assert.include(find('.github-DotComMarkdownHtml').innerHTML, '<p>body</p>');
  });
  it('renders ghost author info when no author is provided', () => {
    let find = build(null);
    spec_helpers.assert.strictEqual(find('img.author-avatar').getAttribute('src'), lib_helpers.GHOST_USER.avatarUrl);
    spec_helpers.assert.match(find('.comment-message-header').textContent, new RegExp(`^${lib_helpers.GHOST_USER.login} commented`));
  });
});
