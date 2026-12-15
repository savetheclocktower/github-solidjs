'use strict';

var index = require('../../index5.js');
var lib_containers_commitDetailContainer = require('../../lib/containers/commit-detail-container.js');
var lib_models_repository = require('../../lib/models/repository.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../index4.js');
require('../../lib/controllers/commit-detail-controller.js');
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
require('../../lib/views/loading-view.js');
require('../../lib/action-pipeline.js');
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
require('../../lib/models/event-logger.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/models/file-system-change-observer.js');
require('../utils.js');
require('../../index3.js');

// Port changes: "forces update when filepatch changes render status" spied on
// React's `forceUpdate`; here, collapsing a file patch must change what the
// rendered view shows.
const VALID_SHA = '18920c900bfa6e4844853e7e246607a31c3e2e8c';
describe('CommitDetailContainer', () => {
  let repository;
  let workdirPath;
  spec_helpers.sizeDiffViews();
  beforeEach(async () => {
    jasmine.useRealClock();
    workdirPath = await spec_helpers.cloneRepository('multiple-commits');
    repository = await spec_helpers.buildRepository(workdirPath);
  });
  function build(overrides = {}) {
    let editor;
    let props = {
      repository,
      sha: VALID_SHA,
      workingDirectory: workdirPath,
      itemType: 'CommitDetailItem',
      workdirContextPool: null,
      destroy: () => {},
      surfaceCommit: () => {},
      ...overrides,
      refEditor: e => editor = e
    };
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_containers_commitDetailContainer, props));
    Object.assign(result.container.style, {
      height: '800px',
      width: '800px',
      display: 'flex'
    });
    let find = selector => result.container.querySelector(selector);
    return {
      ...result,
      find,
      editor: () => editor
    };
  }
  it('renders a loading spinner while the repository is loading', async () => {
    // `buildRepository` waits for loading to finish; this one hasn't yet.
    let loading = new lib_models_repository(workdirPath);
    try {
      spec_helpers.assert.isTrue(loading.isLoading());
      let {
        find
      } = build({
        repository: loading
      });
      spec_helpers.assert.isNotNull(find('.github-Loader'));
    } finally {
      await loading.getLoadPromise();
      loading.destroy();
    }
  });
  it('renders a loading spinner while the commit is being loaded', async () => {
    await repository.getLoadPromise();
    let commitPromise = repository.getCommit(VALID_SHA);
    let resolveCommit;
    spyOn(repository, 'getCommit').andReturn(new Promise(resolve => resolveCommit = resolve));
    let {
      find
    } = build();
    spec_helpers.assert.isNotNull(find('.github-Loader'));
    resolveCommit(commitPromise);
    await spec_helpers.waitForCondition(() => !find('.github-Loader'), 'the loading spinner to go away');
  });
  it('renders the commit once it is loaded', async () => {
    await repository.getLoadPromise();
    let commit = await repository.getCommit(VALID_SHA);
    let {
      find
    } = build();
    await spec_helpers.waitForCondition(() => !!find('.github-CommitDetailView'), 'the commit detail view');
    spec_helpers.assert.strictEqual(find('.github-CommitDetailView-title').textContent, commit.getMessageSubject());
    spec_helpers.assert.include(find('.github-CommitDetailView-sha').textContent, commit.getSha().slice(0, 8));
  });
  it('re-renders when a file patch changes render status', async () => {
    await repository.getLoadPromise();
    let {
      editor
    } = build();
    await spec_helpers.waitForCondition(() => !!editor(), 'the patch editor');
    let collapseButton = () => editor().getElement().querySelector('.github-FilePatchView-collapseButton');
    await spec_helpers.waitForCondition(() => !!collapseButton(), 'a collapse button');
    let textBefore = editor().getText();
    index.fireEvent.click(collapseButton());
    await spec_helpers.waitForCondition(() => editor().getText() !== textBefore, 'the diff to collapse');
  });
});
