'use strict';

var index = require('../../index5.js');
var lib_controllers_commitDetailController = require('../../lib/controllers/commit-detail-controller.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/views/commit-detail-view.js');
require('../../moment.js');
require('../../lib/emoji.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/controllers/multi-file-patch-controller.js');
require('path');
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
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/views/multi-file-patch-view.js');
require('../../lib/atom/atom-text-editor.js');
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
require('../../lib/solid-setup.js');
require('../../dedent.js');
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
require('../../index3.js');

// Port changes: these read the rendered view instead of its props. Dropped:
// "passes unrecognized props to its CommitDetailView" (the props are typed
// now).
const VALID_SHA = '18920c900bfa6e4844853e7e246607a31c3e2e8c';
const LONG_MESSAGE = Array.from({
  length: 30
}, (_, i) => `Line ${i} of a commit message body that goes on and on and on, well past any reasonable length.`).join('\n');
describe('CommitDetailController', () => {
  let repository;
  let workdirPath;
  let commit;
  spec_helpers.sizeDiffViews();
  beforeEach(async () => {
    jasmine.useRealClock();
    workdirPath = await spec_helpers.cloneRepository('multiple-commits');
    repository = await spec_helpers.buildRepository(workdirPath);
    commit = await repository.getCommit(VALID_SHA);
  });
  function setBody(body) {
    commit.messageBody = body;
    spyOn(commit, 'getMessageBody').andReturn(body);
  }
  async function build() {
    let props = {
      repository,
      sha: VALID_SHA,
      workingDirectory: workdirPath,
      itemType: 'CommitDetailItem',
      workdirContextPool: null,
      destroy: () => {},
      surfaceCommit: () => {},
      commit,
      currentBranch: await repository.getCurrentBranch(),
      currentRemote: await repository.getRemoteForBranch('master'),
      isCommitPushed: false
    };
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_commitDetailController, props));
    let find = selector => result.container.querySelector(selector);
    let body = () => find('.github-CommitDetailView-moreText').textContent;
    let button = () => find('.github-CommitDetailView-moreButton');
    return {
      ...result,
      find,
      body,
      button
    };
  }
  it('renders a CommitDetailView for the commit', async () => {
    let {
      find
    } = await build();
    spec_helpers.assert.isNotNull(find('.github-CommitDetailView'));
    spec_helpers.assert.include(find('.github-CommitDetailView-title').textContent, commit.getMessageSubject());
    spec_helpers.assert.include(find('.github-CommitDetailView-sha').textContent, VALID_SHA);
  });
  describe('commit body collapsing', () => {
    it('is uncollapsible if the commit message is short', async () => {
      setBody('short');
      let {
        body,
        button
      } = await build();
      spec_helpers.assert.isNull(button());
      spec_helpers.assert.strictEqual(body(), 'short');
    });
    it('is collapsible and begins collapsed if the commit message is long', async () => {
      setBody(LONG_MESSAGE);
      spec_helpers.assert.isTrue(commit.isBodyLong());
      let {
        body,
        button
      } = await build();
      spec_helpers.assert.strictEqual(button().textContent, 'Show More');
      spec_helpers.assert.strictEqual(body(), commit.abbreviatedBody());
      spec_helpers.assert.notStrictEqual(body(), LONG_MESSAGE);
    });
    it('toggles collapsed state', async () => {
      setBody(LONG_MESSAGE);
      let {
        body,
        button
      } = await build();
      index.fireEvent.click(button());
      spec_helpers.assert.strictEqual(button().textContent, 'Show Less');
      spec_helpers.assert.strictEqual(body(), LONG_MESSAGE);
      index.fireEvent.click(button());
      spec_helpers.assert.strictEqual(button().textContent, 'Show More');
      spec_helpers.assert.strictEqual(body(), commit.abbreviatedBody());
    });
  });
});
