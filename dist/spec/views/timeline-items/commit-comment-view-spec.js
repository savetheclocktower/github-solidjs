'use strict';

var lib_helpers = require('../../../helpers.js');
var lib_views_timelineItems_commitCommentView = require('../../../lib/views/timeline-items/commit-comment-view.js');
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

describe('CommitCommentView', () => {
  let item = (overrides = {}) => ({
    author: {
      login: 'me',
      avatarUrl: 'https://avatars2.githubusercontent.com/u/1?v=2'
    },
    commit: {
      oid: '0000ffffaaaa'
    },
    bodyHTML: '<p>text here</p>',
    createdAt: '2018-06-28T15:04:05Z',
    path: null,
    position: null,
    ...overrides
  });
  function build(overrides = {}, isReply = false) {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_timelineItems_commitCommentView.default, {
      get item() {
        return item(overrides);
      },
      isReply: isReply,
      switchToIssueish: async () => {}
    }));
    let find = selector => container.querySelector(selector);
    return {
      container,
      find,
      header: () => find('.comment-message-header').textContent
    };
  }
  it('renders comment data', () => {
    let {
      find,
      header
    } = build();
    spec_helpers.assert.isTrue(find('.icon-comment').classList.contains('pre-timeline-item-icon'));
    let avatar = find('img.author-avatar');
    spec_helpers.assert.strictEqual(avatar.getAttribute('src'), 'https://avatars2.githubusercontent.com/u/1?v=2');
    spec_helpers.assert.strictEqual(avatar.getAttribute('title'), 'me');
    spec_helpers.assert.match(header(), /^me commented/);
    spec_helpers.assert.match(header(), /in 0000fff/);
    spec_helpers.assert.strictEqual(find('.timeago').textContent, spec_views_timelineItems_timelineFakes.timeAgoText('2018-06-28T15:04:05Z'));
    spec_helpers.assert.include(find('.github-DotComMarkdownHtml').innerHTML, '<p>text here</p>');
  });
  it('shows ghost user when author is null', () => {
    let {
      find,
      header
    } = build({
      author: null
    });
    spec_helpers.assert.match(header(), new RegExp(`^${lib_helpers.GHOST_USER.login}`));
    spec_helpers.assert.strictEqual(find('.author-avatar').getAttribute('src'), lib_helpers.GHOST_USER.avatarUrl);
    spec_helpers.assert.strictEqual(find('.author-avatar').getAttribute('alt'), lib_helpers.GHOST_USER.login);
  });
  it('renders a reply comment', () => {
    let {
      find,
      header
    } = build({
      createdAt: '2018-06-29T15:04:05Z'
    }, true);
    spec_helpers.assert.isNull(find('.pre-timeline-item-icon'));
    spec_helpers.assert.match(header(), /^me replied/);
    spec_helpers.assert.strictEqual(find('.timeago').textContent, spec_views_timelineItems_timelineFakes.timeAgoText('2018-06-29T15:04:05Z'));
  });
  it('renders a path when available', () => {
    spec_helpers.assert.match(build({
      path: 'aaa/bbb/ccc.txt'
    }).header(), /on aaa\/bbb\/ccc.txt/);
  });
});
