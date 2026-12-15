'use strict';

var atom$1 = require('atom');
var index = require('../../index5.js');
var index$1 = require('../../index3.js');
var lib_items_gitTabItem = require('../../lib/items/git-tab-item.js');
var lib_items_gitTabItemContext = require('../../lib/items/git-tab-item-context.js');
var lib_focusableGroup = require('../../lib/focusable-group.js');
var lib_models_branch = require('../../lib/models/branch.js');
var lib_models_commit = require('../../lib/models/commit.js');
var lib_models_conflicts_resolutionProgress = require('../../lib/models/conflicts/resolution-progress.js');
var lib_views_commitView = require('../../lib/views/commit-view.js');
var lib_views_gitTabView = require('../../lib/views/git-tab-view.js');
var lib_views_recentCommitsView = require('../../lib/views/recent-commits-view.js');
var lib_views_stagingView = require('../../lib/views/staging-view.js');
var spec_builder_commit = require('../builder/commit.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../event-kit.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../index2.js');
require('../../lib/atom/atom-text-editor.js');
require('../../helpers.js');
require('../../index.js');
require('fs');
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
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/models/author.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/tooltip.js');
require('../../lib/atom/ui/select.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/co-author-form.js');
require('../../moment.js');
require('../../lib/emoji.js');
require('../../lib/views/time-ago.js');
require('@electron/remote');
require('../../lib/models/composite-list-selection.js');
require('../../lib/models/list-selection.js');
require('../../console.js');
require('../../lib/views/file-patch-list-item-view.js');
require('../../lib/views/merge-conflict-list-item-view.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/controllers/commit-controller.js');
require('../../lib/hooks/use-is-active-pane-item.js');
require('../../lib/items/commit-preview-item.js');
require('../../lib/controllers/git-tab-header-controller.js');
require('../../lib/views/git-tab-header-view.js');
require('../../lib/atom/octicon.js');
require('../../lib/controllers/recent-commits-controller.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/views/git-identity-view.js');
require('../builder/patch.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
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
require('../../lib/models/branch-set.js');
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

// Port changes: the original's focus methods (getFocus, setFocus,
// advanceFocus, retreatFocus) are gone. Each stop now registers itself with
// the `FocusableGroup` that `GitTabItem` owns, and the rules for where focus
// goes from each stop are covered by the CommitView spec's focus suite (which
// renders the same three components in one group). These cases cover what
// GitTabView itself wires up: the focus commands on its root, recording the
// last focus, and blurring. The imperative focusAndSelect* methods moved to
// `GitTabItem`, so those cases call it. Dropped: the "refs unavailable"
// no-op cases (React refs).
describe('GitTabView', () => {
  let repository;
  beforeEach(async () => {
    jasmine.useRealClock();
    repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository());
  });
  function build(overrides = {}) {
    let noop = () => {};
    let [props, setProps] = index$1.createStore({
      repository,
      isLoading: false,
      editingIdentity: false,
      usernameBuffer: new atom$1.TextBuffer(),
      emailBuffer: new atom$1.TextBuffer(),
      lastCommit: new lib_models_commit.default({
        sha: '1234abcd',
        messageSubject: 'last commit'
      }),
      currentBranch: lib_models_branch.NULL_BRANCH,
      recentCommits: [spec_builder_commit.commitBuilder().sha('1234abcd').messageSubject('last commit').build()],
      unstagedChanges: [],
      stagedChanges: [],
      mergeConflicts: [],
      workingDirectoryPath: repository.getWorkingDirectoryPath(),
      mentionableUsers: [],
      selectedCoAuthors: [],
      updateSelectedCoAuthors: noop,
      resolutionProgress: new lib_models_conflicts_resolutionProgress(),
      toggleIdentityEditor: noop,
      setLocalIdentity: noop,
      setGlobalIdentity: noop,
      closeIdentityEditor: noop,
      openInitializeDialog: noop,
      abortMerge: noop,
      trustRepository: noop,
      commit: noop,
      undoLastCommit: noop,
      prepareToCommit: async () => true,
      resolveAsOurs: noop,
      resolveAsTheirs: noop,
      undoLastDiscard: noop,
      attemptStageAllOperation: noop,
      attemptFileStageOperation: async () => {},
      discardWorkDirChangesForPaths: async () => {},
      openFiles: async () => [],
      changeWorkingDirectory: async () => {},
      contextLocked: false,
      setContextLock: noop,
      onDidChangeWorkDirs: () => new atom$1.Disposable(),
      getCurrentWorkDirs: () => [repository.getWorkingDirectoryPath()],
      checkout: noop,
      ...overrides
    });
    let item = new lib_items_gitTabItem();
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_items_gitTabItemContext.Provider, {
      value: item,
      get children() {
        return solid.createComponent(lib_focusableGroup.FocusableGroupContext.Provider, {
          get value() {
            return item.focusGroup;
          },
          get children() {
            return solid.createComponent(lib_views_gitTabView, props);
          }
        });
      }
    }));
    let find = selector => result.container.querySelector(selector);
    let stopSelectors = {
      [lib_views_stagingView.STAGING]: '.github-StagingView',
      [lib_views_commitView.COMMIT_PREVIEW_BUTTON]: '.github-CommitView-commitPreview',
      [lib_views_commitView.COMMIT_EDITOR]: '.github-CommitView-editor',
      [lib_views_recentCommitsView.RECENT_COMMIT]: '.github-RecentCommits'
    };
    let focusedStop = () => {
      for (let [id, selector] of Object.entries(stopSelectors)) {
        if (find(selector)?.contains(document.activeElement)) return id;
      }
      return null;
    };
    let dispatchOnFocus = command => atom.commands.dispatch(document.activeElement, command);
    return {
      ...result,
      item,
      props,
      setProps,
      find,
      focusedStop,
      dispatchOnFocus
    };
  }
  describe('moving focus', () => {
    it('moves forward through the stops on core:focus-next', async () => {
      let view = build();
      await view.item.focusGroup.focus(lib_views_stagingView.STAGING);
      spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_stagingView.STAGING);
      // Nothing is staged, so the preview button is disabled and skipped.
      view.dispatchOnFocus('core:focus-next');
      await spec_helpers.waitForCondition(() => view.focusedStop() === lib_views_commitView.COMMIT_EDITOR, 'editor');
    });
    it('moves backward through the stops on core:focus-previous', async () => {
      let view = build();
      await view.item.focusGroup.focus(lib_views_recentCommitsView.RECENT_COMMIT);
      // The commit button is disabled (no message, nothing staged).
      view.dispatchOnFocus('core:focus-previous');
      await spec_helpers.waitForCondition(() => view.focusedStop() === lib_views_commitView.COMMIT_EDITOR, 'editor');
    });
    it('keeps focus in the recent commits view at the end', async () => {
      let view = build();
      await view.item.focusGroup.focus(lib_views_recentCommitsView.RECENT_COMMIT);
      view.dispatchOnFocus('core:focus-next');
      await new Promise(resolve => setTimeout(resolve, 50));
      spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_recentCommitsView.RECENT_COMMIT);
    });
    it('lets the command propagate when focus is not on a stop', () => {
      let view = build();
      let hardwrap = view.find('.github-CommitView-hardwrap');
      let target = hardwrap ?? view.find('.github-Project-lock');
      target.setAttribute('tabindex', '-1');
      target.focus();
      let propagated = jasmine.createSpy('propagated');
      let sub = atom.commands.add('body', 'core:focus-next', propagated);
      atom.commands.dispatch(target, 'core:focus-next');
      spec_helpers.assert.isTrue(propagated.wasCalled);
      sub.dispose();
    });
    it('remembers the last stop that had focus', async () => {
      let view = build();
      await view.item.focusGroup.focus(lib_views_commitView.COMMIT_EDITOR);
      spec_helpers.assert.strictEqual(view.item.focusGroup.lastFocusedId, lib_views_commitView.COMMIT_EDITOR);
      // Focus elsewhere in the tab doesn't change it.
      view.find('.github-Project-lock').focus();
      spec_helpers.assert.strictEqual(view.item.focusGroup.lastFocusedId, lib_views_commitView.COMMIT_EDITOR);
      await view.item.restoreFocus();
      spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_commitView.COMMIT_EDITOR);
    });
  });
  it('blurs by focusing the workspace center', async () => {
    let editor = await atom.workspace.open(__filename);
    atom.workspace.getLeftDock().activate();
    spec_helpers.assert.notStrictEqual(atom.workspace.getActivePaneItem(), editor);
    let view = build();
    atom.commands.dispatch(view.find('.github-Git'), 'tool-panel:unfocus');
    spec_helpers.assert.strictEqual(atom.workspace.getActivePaneItem(), editor);
  });
  // pulsar-edit/github#28
  it('explains an unsafe repository and offers to trust it', () => {
    spyOn(repository, 'isUnsafe').andReturn(true);
    spyOn(repository, 'getUnsafePath').andReturn('/some/repo');
    spyOn(repository, 'getUnsafeRisk').andReturn({
      summary: 'is risky for reasons.',
      detail: ''
    });
    let trustRepository = jasmine.createSpy('trustRepository');
    let {
      find
    } = build({
      trustRepository
    });
    let panel = find('.unsafe-repository');
    spec_helpers.assert.isNotNull(panel, 'unsafe-repository panel');
    spec_helpers.assert.include(panel.textContent ?? '', '/some/repo is risky for reasons.');
    spec_helpers.assert.isNull(find('.no-repository'), 'Create Repository panel');
    spec_helpers.assert.isNull(find('.github-StagingView'), 'staging view');
    index.fireEvent.click(panel.querySelector('button'));
    spec_helpers.assert.strictEqual(trustRepository.callCount, 1);
  });
  it('renders the identity panel when requested', () => {
    let usernameBuffer = new atom$1.TextBuffer({
      text: 'the user'
    });
    let emailBuffer = new atom$1.TextBuffer({
      text: 'the@email'
    });
    let view = build({
      editingIdentity: true,
      usernameBuffer,
      emailBuffer
    });
    spec_helpers.assert.isNotNull(view.find('.github-GitIdentity'));
    let editors = Array.from(view.container.querySelectorAll('.github-GitIdentity atom-text-editor')).map(el => el.getModel().getText());
    spec_helpers.assert.deepEqual(editors, ['the user', 'the@email']);
    // Nothing but the panel (and the header).
    spec_helpers.assert.isNull(view.find('.github-StagingView'));
    spec_helpers.assert.notInclude(view.find('.github-Git').textContent ?? '', 'git identity view');
  });
  describe('selecting staging items through the GitTabItem', () => {
    let unstagedChanges = [{
      filePath: 'aaa.txt',
      status: 'modified'
    }];
    function selectedPath(view) {
      return view.find('.github-StagingView-list .is-selected .github-FilePatchListView-path')?.textContent;
    }
    it('selects a staging item without focusing', async () => {
      let view = build({
        unstagedChanges
      });
      let other = view.find('.github-Project-lock');
      other.focus();
      spec_helpers.assert.isTrue(view.item.quietlySelectItem('aaa.txt', 'unstaged'));
      await spec_helpers.waitForCondition(() => selectedPath(view) === 'aaa.txt', 'item selected');
      spec_helpers.assert.strictEqual(document.activeElement, other);
    });
    it('selects a staging item and focuses itself', async () => {
      let view = build({
        unstagedChanges
      });
      spec_helpers.assert.isTrue(await view.item.focusAndSelectStagingItem('aaa.txt', 'unstaged'));
      await spec_helpers.waitForCondition(() => selectedPath(view) === 'aaa.txt', 'item selected');
      spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_stagingView.STAGING);
    });
  });
  it('detects when it has focus', async () => {
    let view = build();
    await view.item.focusGroup.focus(lib_views_commitView.COMMIT_EDITOR);
    spec_helpers.assert.isTrue(view.item.focusGroup.owns(document.activeElement));
    document.activeElement.blur();
    spec_helpers.assert.isFalse(view.item.focusGroup.owns(document.activeElement));
  });
  it('imperatively focuses the commit preview button', async () => {
    let view = build({
      stagedChanges: [{
        filePath: 'a.txt',
        status: 'modified'
      }]
    });
    spec_helpers.assert.isTrue(await view.item.focusAndSelectCommitPreviewButton());
    spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_commitView.COMMIT_PREVIEW_BUTTON);
  });
  it('imperatively focuses the recent commits view', async () => {
    let view = build();
    spec_helpers.assert.isTrue(await view.item.focusAndSelectRecentCommit());
    spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_recentCommitsView.RECENT_COMMIT);
  });
  it('calls changeWorkingDirectory when a project is selected', async () => {
    let changeWorkingDirectory = jasmine.createSpy('changeWorkingDirectory').andReturn(Promise.resolve());
    let view = build({
      changeWorkingDirectory,
      getCurrentWorkDirs: () => [repository.getWorkingDirectoryPath(), '/some-path']
    });
    let select = view.find('.github-Project-path');
    await spec_helpers.waitForCondition(() => select.options.length === 2, 'options render');
    select.value = '/some-path';
    index.fireEvent.change(select);
    spec_helpers.assert.isTrue(spec_helpers.calledWith(changeWorkingDirectory, '/some-path'));
  });
});
