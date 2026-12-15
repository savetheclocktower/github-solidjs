'use strict';

var atom = require('atom');
var index = require('../../index.js');
var path = require('path');
var lib_containers_gitTabContainer = require('../../lib/containers/git-tab-container.js');
var lib_models_conflicts_resolutionProgress = require('../../lib/models/conflicts/resolution-progress.js');
var lib_models_repository = require('../../lib/models/repository.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../../index4.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/author.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/file-patch.js');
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
require('../../event-kit.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/controllers/git-tab-controller.js');
require('../../lib/atom-environment.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@electron/remote');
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
require('../../lib/models/branch-set.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../web.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/hooks/use-mentionable-users.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../use-github-client.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/shared/keytar-strategy.js');
require('../../lib/views/offline-view.js');
require('../../lib/views/git-tab-view.js');
require('../../lib/controllers/commit-controller.js');
require('../../lib/hooks/use-is-active-pane-item.js');
require('../../lib/items/commit-preview-item.js');
require('../../lib/views/commit-view.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/tooltip.js');
require('../../lib/atom/ui/select.js');
require('../../lib/focusable-group.js');
require('../../lib/views/co-author-form.js');
require('../../lib/controllers/git-tab-header-controller.js');
require('../../lib/views/git-tab-header-view.js');
require('../../lib/controllers/recent-commits-controller.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/views/recent-commits-view.js');
require('../../moment.js');
require('../../lib/emoji.js');
require('../../lib/views/time-ago.js');
require('../../lib/views/git-identity-view.js');
require('../../lib/views/staging-view.js');
require('../../lib/models/composite-list-selection.js');
require('../../lib/models/list-selection.js');
require('../../lib/items/git-tab-item-context.js');
require('../../lib/views/file-patch-list-item-view.js');
require('../../lib/views/merge-conflict-list-item-view.js');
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
require('../../index5.js');
require('../../index3.js');

// Port changes: the original read `GitTabController`'s props; these read the
// rendered Git tab. Dropped: "passes other props through" (the props are typed
// now). The GitTabController spec renders the whole tab, this container
// included, for its loading and integration cases; the controller's handling
// of `repositoryDrift` is covered there too.
describe('GitTabContainer', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });
  function build(repository) {
    let props = {
      repository,
      repositoryState: undefined,
      loginModel: undefined,
      contextLocked: false,
      resolutionProgress: new lib_models_conflicts_resolutionProgress(),
      changeWorkingDirectory: async () => {},
      setContextLock: async () => {},
      openInitializeDialog: async () => {},
      ensureGitTab: async () => false,
      openFiles: async () => [],
      discardWorkDirChangesForPaths: async () => {},
      undoLastDiscard: async () => {},
      refreshResolutionProgress: async () => {},
      currentWorkDir: repository.getWorkingDirectoryPath() ?? '',
      getCurrentWorkDirs: () => [],
      onDidChangeWorkDirs: () => new atom.Disposable()
    };
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_containers_gitTabContainer, props));
    let find = selector => result.container.querySelector(selector);
    let isLoading = () => find('.github-Git').classList.contains('is-loading');
    let commitMessages = () => Array.from(result.container.querySelectorAll('.github-RecentCommit-message')).map(e => e.textContent.trim());
    return {
      ...result,
      find,
      isLoading,
      commitMessages
    };
  }
  describe('while the repository is loading', () => {
    it('renders a loading Git tab with default data', async () => {
      let loading = new lib_models_repository(await spec_helpers.cloneRepository());
      try {
        spec_helpers.assert.isTrue(loading.isLoading());
        let {
          isLoading,
          commitMessages
        } = build(loading);
        spec_helpers.assert.isTrue(isLoading());
        spec_helpers.assert.deepEqual(commitMessages(), []);
      } finally {
        await loading.getLoadPromise();
        loading.destroy();
      }
    });
  });
  describe('when the repository data arrives', () => {
    let repository;
    beforeEach(async () => {
      repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('multiple-commits'));
    });
    it('renders it', async () => {
      let {
        isLoading,
        commitMessages
      } = build(repository);
      await spec_helpers.waitForCondition(() => !isLoading(), 'the data to load');
      let recent = await repository.getRecentCommits({
        max: 10
      });
      spec_helpers.assert.isTrue(recent.length > 0);
      spec_helpers.assert.deepEqual(commitMessages(), recent.map(c => c.getMessageSubject()));
    });
    it('refetches when the repository updates', async () => {
      let {
        isLoading,
        commitMessages
      } = build(repository);
      await spec_helpers.waitForCondition(() => !isLoading(), 'the data to load');
      let workdir = repository.getWorkingDirectoryPath();
      await index.fs.writeFile(path.join(workdir, 'new-file.txt'), 'new\n');
      await repository.stageFiles(['new-file.txt']);
      await repository.commit('A brand new commit');
      await spec_helpers.waitForCondition(() => commitMessages()[0] === 'A brand new commit', 'the new commit to show');
    });
  });
});
