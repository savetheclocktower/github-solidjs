'use strict';

var index = require('../../../index5.js');
var lib_views_timelineItems_commitView = require('../../../lib/views/timeline-items/commit-view.js');
var spec_helpers = require('../../helpers.js');
var spec_render = require('../../render.js');
var solid = require('../../../solid.js');
require('../../../_commonjsHelpers.js');
require('../../../web.js');
require('../../../lib/atom/octicon.js');
require('../../../index2.js');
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
require('../../../lib/solid-setup.js');
require('@electron/remote');
require('../../../dedent.js');
require('electron');
require('../../../lib/get-repo-pipeline-manager.js');
require('../../../lib/action-pipeline.js');
require('../../../composite-git-strategy.js');
require('../../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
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
require('../../../console.js');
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
require('../../../index3.js');
require('../../../lib/atom-environment.js');

describe('CommitView', () => {
  function build(commit = {}, props = {}) {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_timelineItems_commitView.default, {
      get commit() {
        return {
          author: {
            name: 'author_name',
            avatarUrl: 'URL1',
            user: {
              login: 'author_login'
            }
          },
          committer: {
            name: 'committer_name',
            email: 'committer@example.com',
            avatarUrl: 'URL2',
            user: {
              login: 'committer_login'
            }
          },
          authoredByCommitter: false,
          sha: 'e6c80aa37dc6f7a5e5491e0ed6e00ec2c812b1a5',
          message: 'commit message',
          messageHeadlineHTML: '<h1>html</h1>',
          commitUrl: 'https://github.com/aaa/bbb/commit/123abc',
          ...commit
        };
      },
      get onBranch() {
        return props.onBranch ?? false;
      },
      get openCommit() {
        return props.openCommit ?? (() => {});
      }
    }));
    let avatars = () => Array.from(container.querySelectorAll('img.author-avatar'));
    return {
      container,
      avatars,
      titles: () => avatars().map(img => img.title)
    };
  }
  it('prefers displaying usernames from `user.login`', () => {
    spec_helpers.assert.deepEqual(build().titles(), ['author_login', 'committer_login']);
  });
  it('displays the names if there are no usernames', () => {
    let {
      titles
    } = build({
      author: {
        name: 'author_name',
        avatarUrl: '',
        user: null
      },
      committer: {
        name: 'committer_name',
        avatarUrl: '',
        user: null
      }
    });
    spec_helpers.assert.deepEqual(titles(), ['author_name', 'committer_name']);
  });
  it('ignores committer when it is authored by the same person', () => {
    let {
      titles
    } = build({
      author: {
        name: 'author_name',
        avatarUrl: '',
        user: {
          login: 'author_login'
        }
      },
      committer: {
        name: 'author_name',
        avatarUrl: '',
        user: null
      },
      authoredByCommitter: true
    });
    spec_helpers.assert.deepEqual(titles(), ['author_login']);
  });
  it('ignores the committer when it is authored by GitHub', () => {
    spec_helpers.assert.deepEqual(build({
      committer: {
        name: 'GitHub',
        avatarUrl: '',
        user: null
      }
    }).titles(), ['author_login']);
  });
  it('ignores the committer when it uses the GitHub no-reply address', () => {
    spec_helpers.assert.deepEqual(build({
      committer: {
        name: 'Someone',
        email: 'noreply@github.com',
        avatarUrl: '',
        user: null
      }
    }).titles(), ['author_login']);
  });
  it('renders avatar URLs', () => {
    spec_helpers.assert.deepEqual(build().avatars().map(img => img.getAttribute('src')), ['URL1', 'URL2']);
  });
  it('shows the full commit message as tooltip', () => {
    let {
      container
    } = build({
      message: 'full message'
    });
    spec_helpers.assert.strictEqual(container.querySelector('.commit-message-headline span').getAttribute('title'), 'full message');
  });
  it('renders commit message headline', () => {
    let {
      container
    } = build({
      messageHeadlineHTML: '<h1>inner HTML</h1>'
    });
    spec_helpers.assert.include(container.querySelector('.commit-message-headline').innerHTML, '<h1>inner HTML</h1>');
  });
  it('renders commit sha', () => {
    spec_helpers.assert.strictEqual(build().container.querySelector('.commit-sha').textContent, 'e6c80aa3');
  });
  it('opens a CommitDetailItem on click when the commit is on a branch', () => {
    let openCommit = jasmine.createSpy('openCommit');
    let {
      container
    } = build({}, {
      openCommit,
      onBranch: true
    });
    index.fireEvent.click(container.querySelector('.commit-message-headline button'));
    spec_helpers.assert.deepEqual(openCommit.mostRecentCall.args[0], {
      sha: 'e6c80aa37dc6f7a5e5491e0ed6e00ec2c812b1a5'
    });
  });
  it('renders the message headline as a span when the commit is not on a branch', () => {
    let {
      container
    } = build({}, {
      onBranch: false
    });
    spec_helpers.assert.isNotNull(container.querySelector('.commit-message-headline span'));
    spec_helpers.assert.isNull(container.querySelector('.commit-message-headline button'));
  });
});
