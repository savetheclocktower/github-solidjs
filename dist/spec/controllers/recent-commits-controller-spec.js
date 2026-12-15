'use strict';

var index = require('../../index3.js');
var lib_controllers_recentCommitsController = require('../../lib/controllers/recent-commits-controller.js');
var lib_focusableGroup = require('../../lib/focusable-group.js');
var lib_items_commitDetailItem = require('../../lib/items/commit-detail-item.js');
var lib_packageConfig = require('../../lib/package-config.js');
var lib_views_recentCommitsView = require('../../lib/views/recent-commits-view.js');
var spec_builder_commit = require('../builder/commit.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../web.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../moment.js');
require('../../lib/atom/commands.js');
require('../../lib/emoji.js');
require('../../helpers.js');
require('atom');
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
require('../../lib/models/author.js');
require('../../lib/views/time-ago.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../builder/patch.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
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
require('../../lib/models/branch.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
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

// Port changes: the controller's state is read from the rendered list (the
// `is-selected` row) instead of the view's props. Dropped: "passes the
// clipboard" (the view gets it from the Atom environment), "records an event"
// (telemetry removed), and "forwards focus management methods" (the view
// registers a focus stop instead). Focus cases go through a real
// `FocusableGroup`.
describe('RecentCommitsController', () => {
  let workdirPath;
  let repository;
  beforeEach(async () => {
    jasmine.useRealClock();
    workdirPath = await spec_helpers.cloneRepository('three-files');
    repository = await spec_helpers.buildRepository(workdirPath);
  });
  function build(overrides = {}) {
    let [props, setProps] = index.createStore({
      commits: [],
      isLoading: false,
      undoLastCommit: () => {},
      repository,
      ...overrides
    });
    let group = new lib_focusableGroup.FocusableGroup({
      wrap: false
    });
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_focusableGroup.FocusableGroupContext.Provider, {
      value: group,
      get children() {
        return solid.createComponent(lib_controllers_recentCommitsController, props);
      }
    }));
    let root = result.container.querySelector('.github-RecentCommits');
    let rows = () => Array.from(root.querySelectorAll('.github-RecentCommit'));
    let selectedSha = () => {
      let index = rows().findIndex(row => row.classList.contains('is-selected'));
      return index === -1 ? '' : props.commits[index].getSha();
    };
    let dispatch = command => atom.commands.dispatch(root, command);
    return {
      ...result,
      props,
      setProps,
      group,
      root,
      rows,
      selectedSha,
      dispatch
    };
  }
  function commitsWithShas(...shas) {
    return shas.map(sha => spec_builder_commit.commitBuilder().sha(sha).messageSubject(`subject ${sha}`).build());
  }
  it('passes recent commits to the RecentCommitsView', () => {
    let {
      rows
    } = build({
      commits: commitsWithShas('1', '2', '3')
    });
    spec_helpers.assert.deepEqual(rows().map(row => row.querySelector('.github-RecentCommit-message').textContent), ['subject 1', 'subject 2', 'subject 3']);
  });
  it('passes fetch progress to the RecentCommitsView', () => {
    let {
      root
    } = build({
      isLoading: true
    });
    spec_helpers.assert.strictEqual(root.querySelector('.github-RecentCommits-message').textContent, 'Recent commits');
  });
  describe('openCommit({sha, preserveFocus})', () => {
    it('opens a commit detail item', async () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve(undefined));
      let sha = 'asdf1234';
      let {
        dispatch
      } = build({
        commits: commitsWithShas(sha)
      });
      // Select it, then dive (which doesn't preserve focus).
      dispatch('core:move-down');
      dispatch(lib_packageConfig.commandName('dive'));
      await spec_helpers.waitForCondition(() => open.wasCalled, 'workspace.open');
      spec_helpers.assert.strictEqual(open.mostRecentCall.args[0], lib_items_commitDetailItem.buildURI(workdirPath, sha));
    });
    it('preserves keyboard focus within the RecentCommitsView when requested', async () => {
      let sha = 'asdf1234';
      let item = new lib_items_commitDetailItem(lib_items_commitDetailItem.buildURI(workdirPath, sha));
      let preventFocus = spyOn(item, 'preventFocus').andCallThrough();
      spyOn(atom.workspace, 'open').andReturn(Promise.resolve(item));
      let {
        rows,
        group,
        root
      } = build({
        commits: commitsWithShas(sha)
      });
      let focus = spyOn(group, 'focus').andCallThrough();
      rows()[0].click();
      await spec_helpers.waitForCondition(() => preventFocus.wasCalled, 'preventFocus');
      spec_helpers.assert.isTrue(spec_helpers.calledWith(focus, lib_views_recentCommitsView.RECENT_COMMIT));
      await spec_helpers.waitForCondition(() => document.activeElement === root, 'focus on the list');
    });
  });
  describe('commit navigation', () => {
    let h;
    beforeEach(() => {
      h = build({
        commits: commitsWithShas('1', '2', '3', '4', '5')
      });
    });
    function selectSha(sha) {
      // Get there with the keyboard, as the original set state directly.
      for (let i = 0; i < Number(sha); i++) h.dispatch('core:move-down');
      spec_helpers.assert.strictEqual(h.selectedSha(), sha);
    }
    describe('selectNextCommit', () => {
      it('selects the first commit if there is no selection', () => {
        spec_helpers.assert.strictEqual(h.selectedSha(), '');
        h.dispatch('core:move-down');
        spec_helpers.assert.strictEqual(h.selectedSha(), '1');
      });
      it('selects the next commit in sequence', () => {
        selectSha('2');
        h.dispatch('core:move-down');
        spec_helpers.assert.strictEqual(h.selectedSha(), '3');
      });
      it('remains on the last commit', () => {
        selectSha('5');
        h.dispatch('core:move-down');
        spec_helpers.assert.strictEqual(h.selectedSha(), '5');
      });
    });
    describe('selectPreviousCommit', () => {
      it('selects the first commit if there is no selection', () => {
        spec_helpers.assert.strictEqual(h.selectedSha(), '');
        h.dispatch('core:move-up');
        spec_helpers.assert.strictEqual(h.selectedSha(), '1');
      });
      it('selects the previous commit in sequence', () => {
        selectSha('3');
        h.dispatch('core:move-up');
        spec_helpers.assert.strictEqual(h.selectedSha(), '2');
      });
      it('remains on the first commit', () => {
        selectSha('1');
        h.dispatch('core:move-up');
        spec_helpers.assert.strictEqual(h.selectedSha(), '1');
      });
    });
  });
  describe('focus management', () => {
    it('selects the first commit when focus enters the component', async () => {
      let {
        group,
        selectedSha
      } = build({
        commits: commitsWithShas('0', '1', '2')
      });
      spec_helpers.assert.isTrue(await group.focus(lib_views_recentCommitsView.RECENT_COMMIT));
      await spec_helpers.waitForCondition(() => selectedSha() === '0', 'first commit selected');
    });
    it('leaves an existing commit selection alone', async () => {
      let {
        group,
        selectedSha,
        dispatch
      } = build({
        commits: commitsWithShas('0', '1', '2')
      });
      dispatch('core:move-down');
      dispatch('core:move-down');
      dispatch('core:move-down');
      spec_helpers.assert.strictEqual(selectedSha(), '2');
      spec_helpers.assert.isTrue(await group.focus(lib_views_recentCommitsView.RECENT_COMMIT));
      spec_helpers.assert.strictEqual(selectedSha(), '2');
    });
    it('disregards an unrecognized focus', async () => {
      let {
        group,
        selectedSha
      } = build({
        commits: commitsWithShas('0', '1', '2')
      });
      spec_helpers.assert.isFalse(await group.focus('unrecognized'));
      spec_helpers.assert.strictEqual(selectedSha(), '');
    });
  });
  describe('workspace tracking', () => {
    beforeEach(() => {
      let sub = atom.workspace.addOpener(uri => uri.includes('://commit-detail') ? new lib_items_commitDetailItem(uri) : undefined);
      // eslint-disable-next-line jasmine/no-global-setup
      afterEach(() => sub.dispose());
    });
    it('updates the selected sha when its CommitDetailItem is activated', async () => {
      let {
        selectedSha
      } = build({
        commits: commitsWithShas('abcdef', '1')
      });
      await atom.workspace.open(lib_items_commitDetailItem.buildURI(workdirPath, 'abcdef'));
      await spec_helpers.waitForCondition(() => selectedSha() === 'abcdef', 'selection follows the item');
    });
    it('silently disregards items with no getURI method', async () => {
      let {
        selectedSha
      } = build({
        commits: commitsWithShas('abcdef')
      });
      // (It needs an element, or Pulsar can't show it.)
      await atom.workspace.open({
        element: document.createElement('div')
      });
      spec_helpers.assert.strictEqual(selectedSha(), '');
    });
    it('silently disregards items that do not match the CommitDetailItem URI pattern', async () => {
      let {
        selectedSha
      } = build({
        commits: commitsWithShas('abcdef')
      });
      await atom.workspace.open(__filename);
      spec_helpers.assert.strictEqual(selectedSha(), '');
    });
  });
});
