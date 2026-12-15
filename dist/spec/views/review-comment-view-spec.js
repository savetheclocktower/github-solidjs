'use strict';

var web = require('../../web.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_helpers = require('../../helpers.js');
var lib_views_reviewCommentView = require('../../lib/views/review-comment-view.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../graphql.web.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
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
require('../../lib/controllers/emoji-reactions-controller.js');
require('../../lib/graphql/index.js');
require('../../lib/mutations/add-reaction.js');
require('../../index3.js');
require('../../lib/mutations/remove-reaction.js');
require('../../lib/views/emoji-reactions-view.js');
require('../../lib/atom/tooltip.js');
require('../../lib/controllers/reaction-picker-controller.js');
require('../../lib/views/reaction-picker-view.js');
require('../../lib/views/actionable-review-view.js');
require('@electron/remote');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/menu-context.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../lib/queries/keys.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/views/issueish-link.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/views/time-ago.js');
require('../../moment.js');
require('../../lib/solid-setup.js');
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

var _tmpl$ = /*#__PURE__*/web.template(`<div>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=renderEditedLink>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class=renderAuthorAssociation>`);
// Port changes: what the original read from ActionableReviewView's props and
// render prop is read from the rendered comment. The actions menu itself
// (what the "…" button shows) is covered by the ActionableReviewView spec;
// this view doesn't let a spec replace Electron's menu.
describe('ReviewCommentView', () => {
  beforeEach(() => {
    spec_githubFakes.fakeGithub();
  });
  function build(overrides = {}) {
    let props = {
      comment: {},
      isPosting: false,
      renderEditedLink: () => _tmpl$(),
      renderAuthorAssociation: () => _tmpl$(),
      openIssueish: async () => ({}),
      openIssueishLinkInNewTab: () => {},
      deleteComment: async () => {},
      updateComment: async () => {},
      ...overrides
    };
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(lib_views_reviewCommentView, props);
      }
    }));
    let find = selector => result.container.querySelector(selector);
    return {
      ...result,
      find
    };
  }
  let baseComment = {
    id: 'comment0',
    isMinimized: false,
    state: 'SUBMITTED',
    author: {
      login: 'me',
      url: 'https://github.com/me',
      avatarUrl: 'https://avatars.r.us/1234'
    },
    createdAt: '2019-01-01T10:00:00Z',
    url: 'https://github.com/a/b/pull/1#discussion_r1',
    bodyHTML: '<p>hi</p>',
    viewerCanUpdate: true,
    reactionGroups: []
  };
  it('renders the comment as an ActionableReviewView', () => {
    let {
      find
    } = build({
      comment: baseComment,
      isPosting: true
    });
    // ActionableReviewView renders the comment through its `render` prop.
    spec_helpers.assert.isNotNull(find('.github-Review-comment'));
    spec_helpers.assert.isNotNull(find('.github-Review-actionsMenu'));
  });
  describe('review comment data for non-edit mode', () => {
    it('renders a placeholder message for minimized comments', () => {
      let {
        find
      } = build({
        comment: {
          ...baseComment,
          isMinimized: true
        }
      });
      spec_helpers.assert.isNotNull(find('.github-Review-comment--hidden'));
    });
    it('renders review comment data for non-edit mode', () => {
      let editedFor, associationFor;
      let comment = {
        ...baseComment
      };
      let {
        find
      } = build({
        comment: comment,
        renderEditedLink: c => {
          editedFor = c;
          return _tmpl$2();
        },
        renderAuthorAssociation: c => {
          associationFor = c;
          return _tmpl$3();
        }
      });
      spec_helpers.assert.isNotNull(find('.github-Review-comment'));
      spec_helpers.assert.isNull(find('.github-Review-comment--pending'));
      spec_helpers.assert.strictEqual(find('.github-Review-avatar').getAttribute('src'), comment.author.avatarUrl);
      spec_helpers.assert.strictEqual(find('.github-Review-username').getAttribute('href'), comment.author.url);
      spec_helpers.assert.strictEqual(find('.github-Review-username').textContent, comment.author.login);
      spec_helpers.assert.isTrue(find('.github-Review-timeAgo').textContent.length > 0);
      spec_helpers.assert.isNotNull(find('.renderEditedLink'));
      spec_helpers.assert.isNotNull(find('.renderAuthorAssociation'));
      spec_helpers.assert.strictEqual(editedFor, comment);
      spec_helpers.assert.strictEqual(associationFor, comment);
      spec_helpers.assert.include(find('.github-Review-text').innerHTML, '<p>hi</p>');
    });
    it('uses a ghost user for comments with no author', () => {
      let {
        find
      } = build({
        comment: {
          ...baseComment,
          author: null
        }
      });
      spec_helpers.assert.isNotNull(find('.github-Review-comment'));
      spec_helpers.assert.strictEqual(find('.github-Review-avatar').getAttribute('src'), lib_helpers.GHOST_USER.avatarUrl);
      spec_helpers.assert.strictEqual(find('.github-Review-username').getAttribute('href'), lib_helpers.GHOST_USER.url);
      spec_helpers.assert.strictEqual(find('.github-Review-username').textContent, lib_helpers.GHOST_USER.login);
    });
    it('includes a badge to mark pending comments', () => {
      let {
        find
      } = build({
        comment: {
          ...baseComment,
          state: 'PENDING'
        }
      });
      spec_helpers.assert.isNotNull(find('.github-Review-comment--pending'));
      spec_helpers.assert.isNotNull(find('.github-Review-pendingBadge'));
    });
  });
});
