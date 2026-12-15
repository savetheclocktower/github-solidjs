'use strict';

var index = require('../../index5.js');
var moment = require('../../moment.js');
var lib_views_prCommitView = require('../../lib/views/pr-commit-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/emoji.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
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

describe('PullRequestCommitView', () => {
  let defaults = {
    committer: {
      avatarUrl: 'https://avatars3.githubusercontent.com/u/3781742',
      name: 'Margaret Hamilton',
      date: '2018-05-16T21:54:24.500Z'
    },
    messageHeadline: 'This one weird trick for getting to the moon will blow your mind 🚀',
    messageBody: '',
    shortSha: 'bad1dea',
    sha: 'bad1deaea3d816383721478fc631b5edd0c2b370',
    url: 'https://github.com/atom/github/pull/1684/commits/bad1deaea3d816383721478fc631b5edd0c2b370'
  };
  function build(item = {}, props = {}) {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_prCommitView.default, {
      get item() {
        return {
          ...defaults,
          ...item
        };
      },
      get onBranch() {
        return props.onBranch ?? true;
      },
      get openCommit() {
        return props.openCommit ?? (() => {});
      }
    }));
    return selector => container.querySelector(selector);
  }
  it('renders the commit view for commits without message body', () => {
    let find = build();
    spec_helpers.assert.strictEqual(find('.github-PrCommitView-title').textContent, defaults.messageHeadline);
    spec_helpers.assert.include(find('.github-PrCommitView-avatar').outerHTML, defaults.committer.avatarUrl);
    let humanized = moment.moment(defaults.committer.date).fromNow();
    spec_helpers.assert.strictEqual(find('.github-PrCommitView-metaText').textContent, `${defaults.committer.name} committed ${humanized}`);
    spec_helpers.assert.include(find('a').outerHTML, defaults.url);
    spec_helpers.assert.isNull(find('.github-PrCommitView-moreButton'));
    spec_helpers.assert.isNull(find('.github-PrCommitView-moreText'));
  });
  it('renders the toggle button for commits with message body', () => {
    let find = build({
      messageBody: 'spoiler alert, you will believe what happens next'
    });
    spec_helpers.assert.strictEqual(find('.github-PrCommitView-moreButton').textContent, 'show more...');
  });
  it('toggles the commit message body when button is clicked', () => {
    let find = build({
      messageBody: 'stuff and things'
    });
    spec_helpers.assert.isNull(find('.github-PrCommitView-moreText'));
    index.fireEvent.click(find('.github-PrCommitView-moreButton'));
    spec_helpers.assert.strictEqual(find('.github-PrCommitView-moreText').textContent, 'stuff and things');
    spec_helpers.assert.strictEqual(find('.github-PrCommitView-moreButton').textContent, 'hide more...');
    index.fireEvent.click(find('.github-PrCommitView-moreButton'));
    spec_helpers.assert.isNull(find('.github-PrCommitView-moreText'));
    spec_helpers.assert.strictEqual(find('.github-PrCommitView-moreButton').textContent, 'show more...');
  });
  describe('if PR is checked out', () => {
    it('shows message headlines as clickable', () => {
      spec_helpers.assert.strictEqual(build()('.github-PrCommitView-messageHeadline').tagName, 'BUTTON');
    });
    it('opens a commit with the full sha when title is clicked', () => {
      let openCommit = jasmine.createSpy('openCommit');
      let find = build({
        sha: 'longsha123'
      }, {
        openCommit
      });
      index.fireEvent.click(find('button.github-PrCommitView-messageHeadline'));
      spec_helpers.assert.deepEqual(openCommit.mostRecentCall.args[0], {
        sha: 'longsha123'
      });
    });
  });
  it('does not show message headlines as clickable if PR is not checked out', () => {
    spec_helpers.assert.strictEqual(build({}, {
      onBranch: false
    })('.github-PrCommitView-messageHeadline').tagName, 'SPAN');
  });
});
