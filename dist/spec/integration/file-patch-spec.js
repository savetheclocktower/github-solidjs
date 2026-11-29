'use strict';

var index = require('../../index.js');
var path = require('path');
var lib_compositeGitStrategy = require('../../git-shell-out-strategy.js');
var lib_items_changedFileItem = require('../../lib/items/changed-file-item.js');
var lib_models_fileSystemChangeObserver = require('../../lib/models/file-system-change-observer.js');
var lib_models_workspaceChangeObserver = require('../../lib/models/workspace-change-observer.js');
var lib_packageConfig = require('../../package-config.js');
var spec_helpers = require('../helpers.js');
var spec_integration_helpers = require('./helpers.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('@electron/remote');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('os');
require('what-the-diff');
require('what-the-status');
require('../../lib/async-queue.js');
require('../../lib/git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('../../lib/models/author.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/patch/file.js');
require('../../lib/views/git-timings-view.js');
require('../../web.js');
require('../../solid.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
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
require('../../lib/models/event-logger.js');
require('../../dedent.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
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
require('../../lib/models/repository-states/too-large.js');
require('../utils.js');
require('electron');
require('../../lib/github-package.js');
require('../../lib/app.js');
require('../../index3.js');
require('../../lib/atom-environment.js');
require('../../lib/controllers/root-controller.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/pane-item-host.js');
require('../../lib/atom/status-bar.js');
require('../../lib/models/conflicts/conflict.js');
require('../../lib/models/conflicts/banner.js');
require('../../lib/models/conflicts/marker-tools.js');
require('../../lib/models/conflicts/parser/index.js');
require('../../lib/models/conflicts/position.js');
require('../../lib/models/conflicts/parser/noop-visitor.js');
require('../../lib/models/conflicts/parser/adapter.js');
require('../../lib/models/conflicts/separator.js');
require('../../lib/models/conflicts/side.js');
require('../../lib/models/conflicts/source.js');
require('../../lib/containers/comment-decorations-container.js');
require('../../lib/controllers/comment-decorations-controller.js');
require('../../lib/atom/gutter.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/models/pull-request-checkout.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/items/reviews-item.js');
require('../../lib/controllers/editor-comment-decorations-controller.js');
require('../../lib/atom/decoration.js');
require('../../marker.js');
require('../../lib/models/comment-position.js');
require('crypto');
require('@pulsar-edit/whats-my-line');
require('../../lib/controllers/comment-gutter-decoration-controller.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/hooks/use-comment-translations.js');
require('../../use-github-client.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/shared/keytar-strategy.js');
require('../../lib/views/offline-view.js');
require('../../lib/queries/keys.js');
require('../../lib/containers/aggregated-reviews-container.js');
require('../../lib/accumulators/review-comments-accumulator.js');
require('../../lib/controllers/emoji-reactions-controller.js');
require('../../lib/mutations/add-reaction.js');
require('../../lib/mutations/remove-reaction.js');
require('../../lib/views/emoji-reactions-view.js');
require('../../lib/atom/tooltip.js');
require('../../lib/controllers/reaction-picker-controller.js');
require('../../lib/views/reaction-picker-view.js');
require('../../lib/accumulators/accumulator.js');
require('../../lib/utils/timer.js');
require('../../lib/accumulators/review-summaries-accumulator.js');
require('../../moment.js');
require('../../lib/accumulators/review-threads-accumulator.js');
require('../../lib/containers/pr-patch-container.js');
require('../../lib/models/patch/filter.js');
require('../../lib/items/changed-file-item-view.js');
require('../../lib/containers/changed-file-container.js');
require('../../lib/controllers/changed-file-controller.js');
require('../../lib/controllers/multi-file-patch-controller.js');
require('../../lib/views/multi-file-patch-view.js');
require('../../lib/hooks/use-config.js');
require('../../lib/views/file-patch-header-view.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/views/hunk-header-view.js');
require('../../keystroke.js');
require('../../lib/views/loading-view.js');
require('../../lib/hooks/use-workdir-repository.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/items/commit-detail-item-view.js');
require('../../lib/containers/commit-detail-container.js');
require('../../lib/controllers/commit-detail-controller.js');
require('../../lib/views/commit-detail-view.js');
require('../../lib/emoji.js');
require('../../lib/items/commit-preview-item.js');
require('../../lib/items/commit-preview-item-view.js');
require('../../lib/containers/commit-preview-container.js');
require('../../lib/controllers/commit-preview-controller.js');
require('../../lib/items/git-tab-item.js');
require('../../lib/focusable-group.js');
require('../../lib/views/commit-view.js');
require('../../lib/atom/ui/select.js');
require('../../lib/views/co-author-form.js');
require('../../lib/views/recent-commits-view.js');
require('../../lib/views/time-ago.js');
require('../../lib/views/staging-view.js');
require('../../lib/models/composite-list-selection.js');
require('../../lib/models/list-selection.js');
require('../../lib/models/conflicts/resolution-progress.js');
require('../../lib/items/git-tab-item-context.js');
require('../../lib/views/file-patch-list-item-view.js');
require('../../lib/views/merge-conflict-list-item-view.js');
require('../../lib/items/git-tab-item-view.js');
require('../../lib/containers/git-tab-container.js');
require('../../lib/controllers/git-tab-controller.js');
require('../../lib/hooks/use-mentionable-users.js');
require('../../lib/views/git-tab-view.js');
require('../../lib/controllers/commit-controller.js');
require('../../lib/hooks/use-is-active-pane-item.js');
require('../../lib/controllers/git-tab-header-controller.js');
require('../../lib/views/git-tab-header-view.js');
require('../../lib/controllers/recent-commits-controller.js');
require('../../lib/views/git-identity-view.js');
require('../../lib/items/git-timings-item.js');
require('../../lib/items/github-tab-item.js');
require('../../lib/items/github-tab-item-view.js');
require('../../lib/containers/github-tab-container.js');
require('../../lib/models/operation-state-observer.js');
require('../../lib/models/refresher.js');
require('../../lib/controllers/github-tab-controller.js');
require('../../lib/views/github-tab-view.js');
require('../../lib/containers/github-tab-header-container.js');
require('../../lib/controllers/github-tab-header-controller.js');
require('../../lib/views/github-tab-header-view.js');
require('../../lib/containers/remote-container.js');
require('../../lib/controllers/remote-controller.js');
require('../../lib/controllers/issueish-searches-controller.js');
require('../../lib/models/search.js');
require('../../lib/containers/current-pull-request-container.js');
require('../../lib/controllers/issueish-list-controller.js');
require('../../lib/atom/menu-context.js');
require('../../lib/models/issueish.js');
require('../../lib/models/build-status.js');
require('../../lib/hooks/use-pr-checks.js');
require('../../lib/views/check-run-view.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/views/issueish-link.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/views/check-suite-view.js');
require('../../lib/views/issueish-list-view.js');
require('../../lib/views/accordion.js');
require('../../lib/views/query-error-tile.js');
require('../../lib/views/status-donut-chart.js');
require('../../lib/views/donut-chart.js');
require('../../lib/views/create-pull-request-tile.js');
require('../../lib/containers/issueish-search-container.js');
require('../../lib/views/github-blank-nolocal.js');
require('../../lib/views/github-blank-noremote.js');
require('../../lib/views/github-blank-uninitialized.js');
require('../../lib/views/remote-selector-view.js');
require('../../lib/items/issueish-detail-item-view.js');
require('../../lib/containers/issueish-detail-container.js');
require('../../lib/controllers/issueish-detail-controller.js');
require('../../lib/views/issue-detail-view.js');
require('../../lib/controllers/issue-timeline-controller.js');
require('../../lib/views/timeline-items/cross-referenced-events-view.js');
require('../../lib/views/timeline-items/cross-referenced-event-view.js');
require('../../lib/views/issueish-badge.js');
require('../../lib/views/timeline-items/issue-comment-view.js');
require('../../lib/periodic-refresher.js');
require('../../lib/views/pr-detail-view.js');
require('../../tabs.js');
require('../../lib/controllers/pr-checkout-controller.js');
require('../../lib/models/enableable-operation.js');
require('../../lib/controllers/pr-timeline-controller.js');
require('../../lib/views/timeline-items/commit-comment-thread-view.js');
require('../../lib/views/timeline-items/commit-comment-view.js');
require('../../lib/views/timeline-items/commits-view.js');
require('../../lib/views/timeline-items/commit-view.js');
require('../../lib/views/timeline-items/head-ref-force-pushed-event-view.js');
require('../../lib/views/timeline-items/merged-event-view.js');
require('../../lib/views/timeline-items/pull-request-review-view.js');
require('../../lib/models/review-state.js');
require('../../lib/containers/pr-changed-files-container.js');
require('../../lib/views/checkout-button.js');
require('../../lib/views/issueish-timeline-view.js');
require('../../lib/views/pr-commits-view.js');
require('../../lib/views/pr-commit-view.js');
require('../../lib/views/pr-statuses-view.js');
require('../../lib/views/pr-status-context-view.js');
require('../../lib/views/reviews-footer-view.js');
require('../../lib/hooks/use-github-login.js');
require('../../lib/items/reviews-item-view.js');
require('../../lib/containers/reviews-container.js');
require('../../lib/controllers/reviews-controller.js');
require('../../lib/mutations/add-pr-review-comment.js');
require('../../lib/mutations/delete-pr-review.js');
require('../../lib/mutations/delete-pr-review-comment.js');
require('../../lib/mutations/resolve-review-thread.js');
require('../../lib/mutations/submit-pr-review.js');
require('../../lib/mutations/unresolve-review-thread.js');
require('../../lib/mutations/update-pr-review-comment.js');
require('../../lib/mutations/update-pr-review-summary.js');
require('../../lib/views/reviews-view.js');
require('../../lib/views/actionable-review-view.js');
require('../../lib/views/patch-preview-view.js');
require('../../lib/views/review-comment-view.js');
require('../../lib/views/create-dialog.js');
require('../../lib/containers/create-dialog-container.js');
require('../../lib/controllers/create-dialog-controller.js');
require('../../lib/views/create-dialog-view.js');
require('../../lib/tab-group.js');
require('../../lib/views/dialog-view.js');
require('../../lib/atom/panel.js');
require('../../lib/views/tabbable.js');
require('../../lib/views/directory-select.js');
require('../../lib/views/remote-configuration-view.js');
require('../../lib/views/repository-home-selection-view.js');
require('../../lib/mutations/create-repository.js');
require('../../lib/views/open-commit-dialog.js');
require('../../lib/views/open-issueish-dialog.js');
require('../../lib/controllers/dialogs-controller.js');
require('../../lib/views/clone-dialog.js');
require('../../lib/views/credential-dialog.js');
require('../../lib/views/init-dialog.js');
require('../../lib/controllers/discard-actions.js');
require('../../lib/controllers/repository-conflict-controller.js');
require('../../lib/controllers/editor-conflict-controller.js');
require('../../compare-sets.js');
require('../../lib/controllers/conflict-controller.js');
require('../../lib/controllers/status-bar-tile-controller.js');
require('../../lib/views/branch-menu-view.js');
require('../../lib/views/branch-view.js');
require('../../lib/views/changed-files-count-view.js');
require('../../lib/views/github-tile-view.js');
require('../../lib/views/push-pull-view.js');
require('../../lib/controllers/tab-tracker.js');
require('../../lib/models/github-login-model.js');
require('../../lib/models/style-calculator.js');
require('../../lib/models/workdir-cache.js');
require('../../lib/models/workdir-context.js');
require('../../lib/models/workdir-context-pool.js');
require('../../lib/switchboard.js');
require('../../lib/yardstick.js');

const ALIASES = new Map([['added', 'github-FilePatchView-line--added'], ['deleted', 'github-FilePatchView-line--deleted'], ['nonewline', 'github-FilePatchView-line--nonewline'], ['selected', 'github-FilePatchView-line--selected']]);
const KNOWN_CLASSES = new Set(ALIASES.values());
describe('integration: file patches', () => {
  spec_helpers.useSpecTimeout(30000);
  let context = null;
  let repoRoot;
  let git;
  afterEach(async () => {
    if (context) await spec_integration_helpers.teardown(context);
    context = null;
  });
  async function useFixture(fixtureName) {
    // Changes made before the repository's file watcher starts are never seen
    // (the original refreshed the repository by hand instead), so wait for it.
    let observerStarts = [];
    for (let Observer of [lib_models_fileSystemChangeObserver, lib_models_workspaceChangeObserver.default]) {
      let start = Observer.prototype.start;
      spyOn(Observer.prototype, 'start').andCallFake(function () {
        let started = start.call(this);
        observerStarts.push(started);
        return started;
      });
    }
    context = await spec_integration_helpers.setup({
      initialRoots: [fixtureName],
      initConfigDir: spec_integration_helpers.markNotFirstRun,
      state: {
        newProject: false
      }
    });
    await spec_helpers.waitForCondition(() => observerStarts.length > 0, 'the file watcher to start', 15000);
    await Promise.all(observerStarts);
    repoRoot = context.projectDirs[0];
    git = new lib_compositeGitStrategy.GitShellOutStrategy(repoRoot);
    await atom.commands.dispatch(context.workspaceElement, lib_packageConfig.commandName('toggle-git-tab-focus'));
    await spec_helpers.waitForCondition(() => !!document.querySelector('.github-StagingView'), 'the git tab');
  }
  let repoPath = (...parts) => path.join(repoRoot, ...parts);
  function getPatchItem(status, relPath) {
    let uri = lib_items_changedFileItem.buildURI(relPath, repoRoot, status);
    let item = atom.workspace.getPaneItems().find(i => i.getURI?.() === uri);
    return item ? atom.views.getView(item) : null;
  }
  function getPatchEditor(status, relPath) {
    let element = getPatchItem(status, relPath)?.querySelector('.github-FilePatchView atom-text-editor');
    return element?.getModel() ?? null;
  }
  async function clickFileInGitTab(status, relPath) {
    let listItem;
    await spec_helpers.waitForCondition(() => {
      listItem = Array.from(document.querySelectorAll(`.github-StagingView-${status} .github-FilePatchListView-item`)).find(el => el.querySelector('.github-FilePatchListView-path')?.textContent === relPath);
      return !!listItem;
      // The first change of a run waits for the file watchers to start.
    }, `the list item for ${relPath} (${status})`, 15000);
    listItem.dispatchEvent(new MouseEvent('mousedown', {
      bubbles: true,
      button: 0
    }));
    window.dispatchEvent(new MouseEvent('mouseup'));
    await spec_helpers.waitForCondition(() => getPatchEditor(status, relPath) !== null, `the ChangedFileItem for ${relPath} (${status})`);
  }
  /**
   * Clicks `selector` in the patch's item. Hunk headers live in the editor's
   * block decorations, which are in the DOM only once Pulsar draws the editor,
   * so look in the decorations' items too.
   */
  function click(status, relPath, selector) {
    let found = getPatchItem(status, relPath)?.querySelector(selector);
    if (!found) {
      let editor = getPatchEditor(status, relPath);
      for (let decoration of editor.getDecorations({
        type: 'block'
      })) {
        let item = decoration.getProperties().item;
        found = item?.querySelector(selector) ?? null;
        if (found) break;
      }
    }
    spec_helpers.assert.isNotNull(found, `${selector} in ${relPath} (${status})`);
    found.click();
  }
  /** Waits until the patch shows exactly `rows` (text, then line classes). */
  async function patchContent(status, relPath, ...rows) {
    let actual = [];
    try {
      await spec_helpers.waitForCondition(() => {
        let editor = getPatchEditor(status, relPath);
        if (!editor) {
          actual = ['Unable to find patch item'];
          return false;
        }
        editor.setSoftWrapped(false);
        // Which line classes are on each screen row, as TextEditorComponent
        // determines them when drawing.
        let manager = editor.decorationManager;
        let classesByRow = new Map();
        for (let [marker, decorations] of manager.decorationPropertiesByMarkerForScreenRowRange(0, Infinity)) {
          for (let decoration of decorations) {
            if (decoration.type !== 'line') continue;
            for (let row of marker.getScreenRange().getRows()) {
              classesByRow.set(row, [...(classesByRow.get(row) ?? []), decoration.class]);
            }
          }
        }
        let match = true;
        actual = [];
        for (let i = 0; i < Math.max(rows.length, editor.getLastScreenRow()); i++) {
          let [expectedText, ...given] = rows[i] ?? [''];
          let expected = given.map(c => ALIASES.get(c) ?? c);
          let text = editor.lineTextForScreenRow(i);
          let classes = new Set(classesByRow.get(i) ?? []);
          let missing = expected.filter(c => !classes.delete(c));
          let unexpected = [...classes].filter(c => KNOWN_CLASSES.has(c));
          let ok = text === expectedText && missing.length === 0 && unexpected.length === 0;
          if (!ok) match = false;
          actual.push(`${ok ? '  ' : '! '}${text}${[...(classesByRow.get(i) ?? []), ...missing.map(c => `-"${c}"`), ...unexpected.map(c => `x"${c}"`)].map(a => ` ${a}`).join('')}`);
        }
        return match;
      }, 'a matching updated file patch');
    } catch (e) {
      console.log('Unexpected patch contents:\n' + actual.join('\n'));
      throw e;
    }
  }
  let QUICKSORT = ['const quicksort = function() {', '  const sort = function(items) {', '    if (items.length <= 1) { return items; }', '    let pivot = items.shift(), current, left = [], right = [];', '    while (items.length > 0) {', '      current = items.shift();', '      current < pivot ? left.push(current) : right.push(current);', '    }', '    return sort(left).concat(pivot).concat(sort(right));', '  };', '', '  return sort(Array.apply(this, arguments));', '};'];
  let allDeletedAndSelected = () => QUICKSORT.map(line => [line, 'deleted', 'selected']);
  describe('with an added file', () => {
    beforeEach(async () => {
      await useFixture('three-files');
      await index.fs.writeFile(repoPath('added-file.txt'), '0000\n0001\n0002\n0003\n0004\n0005\n', {
        encoding: 'utf8'
      });
      await clickFileInGitTab('unstaged', 'added-file.txt');
    });
    describe('unstaged', () => {
      it('may be partially staged', async () => {
        getPatchEditor('unstaged', 'added-file.txt').setSelectedBufferRange([[2, 1], [3, 3]]);
        click('unstaged', 'added-file.txt', '.github-HunkHeaderView-stageButton');
        await patchContent('unstaged', 'added-file.txt', ['0000', 'added'], ['0001', 'added'], ['0002'], ['0003'], ['0004', 'added', 'selected'], ['0005', 'added']);
        await clickFileInGitTab('staged', 'added-file.txt');
        await patchContent('staged', 'added-file.txt', ['0002', 'added', 'selected'], ['0003', 'added', 'selected']);
      });
      it('may be completely staged', async () => {
        getPatchEditor('unstaged', 'added-file.txt').selectAll();
        click('unstaged', 'added-file.txt', '.github-HunkHeaderView-stageButton');
        await clickFileInGitTab('staged', 'added-file.txt');
        await patchContent('staged', 'added-file.txt', ...['0000', '0001', '0002', '0003', '0004', '0005'].map(t => [t, 'added', 'selected']));
      });
      it('may discard lines', async () => {
        getPatchEditor('unstaged', 'added-file.txt').setSelectedBufferRange([[1, 0], [3, 3]]);
        click('unstaged', 'added-file.txt', '.github-HunkHeaderView-discardButton');
        await patchContent('unstaged', 'added-file.txt', ['0000', 'added'], ['0004', 'added', 'selected'], ['0005', 'added']);
        let editor = await atom.workspace.open(repoPath('added-file.txt'));
        spec_helpers.assert.strictEqual(editor.getText(), '0000\n0004\n0005\n');
      });
    });
    describe('staged', () => {
      beforeEach(async () => {
        await git.stageFiles(['added-file.txt']);
        await clickFileInGitTab('staged', 'added-file.txt');
      });
      it('may be partially unstaged', async () => {
        getPatchEditor('staged', 'added-file.txt').setSelectedBufferRange([[3, 0], [4, 3]]);
        click('staged', 'added-file.txt', '.github-HunkHeaderView-stageButton');
        await patchContent('staged', 'added-file.txt', ['0000', 'added'], ['0001', 'added'], ['0002', 'added'], ['0005', 'added', 'selected']);
        await clickFileInGitTab('unstaged', 'added-file.txt');
        await patchContent('unstaged', 'added-file.txt', ['0000'], ['0001'], ['0002'], ['0003', 'added', 'selected'], ['0004', 'added', 'selected'], ['0005']);
      });
      it('may be completely unstaged', async () => {
        getPatchEditor('staged', 'added-file.txt').selectAll();
        click('staged', 'added-file.txt', '.github-HunkHeaderView-stageButton');
        await clickFileInGitTab('unstaged', 'added-file.txt');
        await patchContent('unstaged', 'added-file.txt', ...['0000', '0001', '0002', '0003', '0004', '0005'].map(t => [t, 'added', 'selected']));
      });
    });
  });
  describe('with a removed file', () => {
    beforeEach(async () => {
      await useFixture('multi-line-file');
      await index.fs.remove(repoPath('sample.js'));
    });
    describe('unstaged', () => {
      beforeEach(async () => {
        await clickFileInGitTab('unstaged', 'sample.js');
      });
      it('may be partially staged', async () => {
        getPatchEditor('unstaged', 'sample.js').setSelectedBufferRange([[4, 0], [7, 5]]);
        click('unstaged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await patchContent('unstaged', 'sample.js', [QUICKSORT[0], 'deleted'], [QUICKSORT[1], 'deleted'], [QUICKSORT[2], 'deleted'], [QUICKSORT[3], 'deleted'], [QUICKSORT[8], 'deleted', 'selected'], [QUICKSORT[9], 'deleted'], [QUICKSORT[10], 'deleted'], [QUICKSORT[11], 'deleted'], [QUICKSORT[12], 'deleted']);
        await clickFileInGitTab('staged', 'sample.js');
        await patchContent('staged', 'sample.js', [QUICKSORT[1]], [QUICKSORT[2]], [QUICKSORT[3]], [QUICKSORT[4], 'deleted', 'selected'], [QUICKSORT[5], 'deleted', 'selected'], [QUICKSORT[6], 'deleted', 'selected'], [QUICKSORT[7], 'deleted', 'selected'], [QUICKSORT[8]], [QUICKSORT[9]], [QUICKSORT[10]]);
      });
      it('may be completely staged', async () => {
        getPatchEditor('unstaged', 'sample.js').setSelectedBufferRange([[0, 0], [12, 2]]);
        click('unstaged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await clickFileInGitTab('staged', 'sample.js');
        await patchContent('staged', 'sample.js', ...allDeletedAndSelected());
      });
      it('may discard lines', async () => {
        getPatchEditor('unstaged', 'sample.js').setSelectedBufferRanges([[[1, 0], [2, 0]], [[7, 0], [8, 1]]]);
        click('unstaged', 'sample.js', '.github-HunkHeaderView-discardButton');
        await patchContent('unstaged', 'sample.js', [QUICKSORT[0], 'deleted'], [QUICKSORT[1]], [QUICKSORT[2]], [QUICKSORT[3], 'deleted'], [QUICKSORT[4], 'deleted'], [QUICKSORT[5], 'deleted'], [QUICKSORT[6], 'deleted'], [QUICKSORT[7]], [QUICKSORT[8]], [QUICKSORT[9], 'deleted', 'selected'], [QUICKSORT[10], 'deleted'], [QUICKSORT[11], 'deleted'], [QUICKSORT[12], 'deleted']);
        let editor = await atom.workspace.open(repoPath('sample.js'));
        spec_helpers.assert.strictEqual(editor.getText(), [QUICKSORT[1], QUICKSORT[2], QUICKSORT[7], QUICKSORT[8], ''].join('\n'));
      });
    });
    describe('staged', () => {
      beforeEach(async () => {
        await git.stageFiles(['sample.js']);
        await clickFileInGitTab('staged', 'sample.js');
      });
      it('may be partially unstaged', async () => {
        getPatchEditor('staged', 'sample.js').setSelectedBufferRange([[8, 0], [8, 5]]);
        click('staged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await patchContent('staged', 'sample.js', ...QUICKSORT.slice(0, 8).map(line => [line, 'deleted']), [QUICKSORT[8]], [QUICKSORT[9], 'deleted', 'selected'], [QUICKSORT[10], 'deleted'], [QUICKSORT[11], 'deleted'], [QUICKSORT[12], 'deleted']);
        await clickFileInGitTab('unstaged', 'sample.js');
        await patchContent('unstaged', 'sample.js', [QUICKSORT[8], 'deleted', 'selected']);
      });
      it('may be completely unstaged', async () => {
        getPatchEditor('staged', 'sample.js').selectAll();
        click('staged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await clickFileInGitTab('unstaged', 'sample.js');
        await patchContent('unstaged', 'sample.js', ...allDeletedAndSelected());
      });
    });
  });
  describe('with a symlink that used to be a file', () => {
    beforeEach(async () => {
      await useFixture('multi-line-file');
      await index.fs.remove(repoPath('sample.js'));
      await index.fs.writeFile(repoPath('target.txt'), 'something to point the symlink to', {
        encoding: 'utf8'
      });
      await index.fs.symlink(repoPath('target.txt'), repoPath('sample.js'));
    });
    describe('unstaged', () => {
      beforeEach(async () => {
        await clickFileInGitTab('unstaged', 'sample.js');
      });
      it('may stage the content deletion without the symlink creation', async () => {
        getPatchEditor('unstaged', 'sample.js').selectAll();
        click('unstaged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await patchContent('unstaged', 'sample.js', [repoPath('target.txt'), 'added', 'selected'], [' No newline at end of file', 'nonewline']);
        spec_helpers.assert.isNotNull(getPatchItem('unstaged', 'sample.js').querySelector('.github-FilePatchView-metaTitle'));
        await clickFileInGitTab('staged', 'sample.js');
        await patchContent('staged', 'sample.js', ...allDeletedAndSelected());
        spec_helpers.assert.isNull(getPatchItem('staged', 'sample.js').querySelector('.github-FilePatchView-metaTitle'));
      });
      it('may stage the content deletion and the symlink creation', async () => {
        click('unstaged', 'sample.js', '.github-FilePatchView-metaControls button');
        await clickFileInGitTab('staged', 'sample.js');
        await patchContent('staged', 'sample.js', ...allDeletedAndSelected());
        spec_helpers.assert.isNotNull(getPatchItem('staged', 'sample.js').querySelector('.github-FilePatchView-metaTitle'));
      });
    });
    describe('staged', () => {
      beforeEach(async () => {
        await git.stageFiles(['sample.js']);
        await clickFileInGitTab('staged', 'sample.js');
      });
      // Skipped in the original too.
      xit('may unstage the symlink creation but not the content deletion', async () => {
        click('staged', 'sample.js', '.github-FilePatchView-metaControls button');
        await clickFileInGitTab('unstaged', 'sample.js');
        await patchContent('unstaged', 'sample.js', ...allDeletedAndSelected());
        spec_helpers.assert.isNotNull(getPatchItem('unstaged', 'sample.js').querySelector('.github-FilePatchView-metaTitle'));
      });
    });
  });
  describe('with a file that used to be a symlink', () => {
    beforeEach(async () => {
      await useFixture('symlinks');
      await index.fs.remove(repoPath('symlink.txt'));
      await index.fs.writeFile(repoPath('symlink.txt'), "Guess what I'm a text file now suckers", {
        encoding: 'utf8'
      });
    });
    // Skipped in the original too.
    describe('unstaged', () => {
      beforeEach(async () => {
        await clickFileInGitTab('unstaged', 'symlink.txt');
      });
      xit('may stage the symlink deletion without the content addition', async () => {
        click('unstaged', 'symlink.txt', '.github-FilePatchView-metaControls button');
        await spec_helpers.waitForCondition(() => !getPatchItem('unstaged', 'symlink.txt').querySelector('.github-FilePatchView-metaTitle'), 'no meta');
        await patchContent('unstaged', 'symlink.txt', ["Guess what I'm a text file now suckers", 'added', 'selected'], [' No newline at end of file', 'nonewline']);
      });
      xit('may stage the content addition and the symlink deletion together', async () => {
        getPatchEditor('unstaged', 'symlink.txt').selectAll();
        click('unstaged', 'symlink.txt', '.github-HunkHeaderView-stageButton');
        await clickFileInGitTab('staged', 'symlink.txt');
      });
    });
    describe('staged', () => {
      beforeEach(async () => {
        await git.stageFiles(['symlink.txt']);
        await clickFileInGitTab('staged', 'symlink.txt');
      });
      it('may unstage the content addition and the symlink deletion together', async () => {
        click('staged', 'symlink.txt', '.github-FilePatchView-metaControls button');
        await clickFileInGitTab('unstaged', 'symlink.txt');
        spec_helpers.assert.isNotNull(getPatchItem('unstaged', 'symlink.txt').querySelector('.github-FilePatchView-metaTitle'));
        await patchContent('unstaged', 'symlink.txt', ["Guess what I'm a text file now suckers", 'added', 'selected'], [' No newline at end of file', 'nonewline']);
      });
      it('may unstage the content addition without the symlink deletion', async () => {
        getPatchEditor('staged', 'symlink.txt').selectAll();
        click('staged', 'symlink.txt', '.github-HunkHeaderView-stageButton');
        await clickFileInGitTab('unstaged', 'symlink.txt');
        await patchContent('unstaged', 'symlink.txt', ["Guess what I'm a text file now suckers", 'added', 'selected'], [' No newline at end of file', 'nonewline']);
        spec_helpers.assert.isNull(getPatchItem('unstaged', 'symlink.txt').querySelector('.github-FilePatchView-metaTitle'));
        await clickFileInGitTab('staged', 'symlink.txt');
        spec_helpers.assert.isNotNull(getPatchItem('staged', 'symlink.txt').querySelector('.github-FilePatchView-metaTitle'));
        await patchContent('staged', 'symlink.txt', ['./regular-file.txt', 'deleted', 'selected'], [' No newline at end of file', 'nonewline']);
      });
    });
  });
  describe('with a modified file', () => {
    let MODIFIED = spec_helpers.dedentJs`
      const quicksort = function() {
        const sort = function(items) {
          while (items.length > 0) {
            current = items.shift();
            current < pivot ? left.push(current) : right.push(current);
          }
          return sort(left).concat(pivot).concat(sort(right));
          // added 0
          // added 1
        };

        return sort(Array.apply(this, arguments));
      };\n
    `;
    beforeEach(async () => {
      await useFixture('multi-line-file');
      await index.fs.writeFile(repoPath('sample.js'), MODIFIED, {
        encoding: 'utf8'
      });
    });
    let added0 = '    // added 0';
    let added1 = '    // added 1';
    describe('unstaged', () => {
      beforeEach(async () => {
        await clickFileInGitTab('unstaged', 'sample.js');
      });
      it('may be partially staged', async () => {
        getPatchEditor('unstaged', 'sample.js').setSelectedBufferRanges([[[2, 0], [2, 0]], [[10, 0], [10, 0]]]);
        click('unstaged', 'sample.js', '.github-HunkHeaderView-stageButton');
        // With several selections, the next selection follows the bottom one.
        await patchContent('unstaged', 'sample.js', [QUICKSORT[0]], [QUICKSORT[1]], [QUICKSORT[3], 'deleted'], [QUICKSORT[4]], [QUICKSORT[5]], [QUICKSORT[6]], [QUICKSORT[7]], [QUICKSORT[8]], [added0, 'added', 'selected'], [added1], [QUICKSORT[9]], ['']);
        await clickFileInGitTab('staged', 'sample.js');
        await patchContent('staged', 'sample.js', [QUICKSORT[0]], [QUICKSORT[1]], [QUICKSORT[2], 'deleted', 'selected'], [QUICKSORT[3]], [QUICKSORT[4]], [QUICKSORT[5]], [QUICKSORT[6]], [QUICKSORT[7]], [QUICKSORT[8]], [added1, 'added', 'selected'], [QUICKSORT[9]], [''], [QUICKSORT[11]]);
      });
      it('may be completely staged', async () => {
        getPatchEditor('unstaged', 'sample.js').selectAll();
        click('unstaged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await clickFileInGitTab('staged', 'sample.js');
        await patchContent('staged', 'sample.js', [QUICKSORT[0]], [QUICKSORT[1]], [QUICKSORT[2], 'deleted', 'selected'], [QUICKSORT[3], 'deleted', 'selected'], [QUICKSORT[4]], [QUICKSORT[5]], [QUICKSORT[6]], [QUICKSORT[7]], [QUICKSORT[8]], [added0, 'added', 'selected'], [added1, 'added', 'selected'], [QUICKSORT[9]], [''], [QUICKSORT[11]]);
      });
      it('may discard lines', async () => {
        getPatchEditor('unstaged', 'sample.js').setSelectedBufferRanges([[[3, 0], [3, 0]], [[9, 0], [9, 0]]]);
        click('unstaged', 'sample.js', '.github-HunkHeaderView-discardButton');
        await patchContent('unstaged', 'sample.js', [QUICKSORT[0]], [QUICKSORT[1]], [QUICKSORT[2], 'deleted'], [QUICKSORT[3]], [QUICKSORT[4]], [QUICKSORT[5]], [QUICKSORT[6]], [QUICKSORT[7]], [QUICKSORT[8]], [added1, 'added', 'selected'], [QUICKSORT[9]], [''], [QUICKSORT[11]]);
        let editor = await atom.workspace.open(repoPath('sample.js'));
        spec_helpers.assert.strictEqual(editor.getText(), [QUICKSORT[0], QUICKSORT[1], QUICKSORT[3], QUICKSORT[4], QUICKSORT[5], QUICKSORT[6], QUICKSORT[7], QUICKSORT[8], added1, QUICKSORT[9], QUICKSORT[10], QUICKSORT[11], QUICKSORT[12], ''].join('\n'));
      });
    });
    describe('staged', () => {
      beforeEach(async () => {
        await git.stageFiles(['sample.js']);
        await clickFileInGitTab('staged', 'sample.js');
      });
      it('may be partially unstaged', async () => {
        getPatchEditor('staged', 'sample.js').setSelectedBufferRanges([[[3, 0], [3, 0]], [[10, 0], [10, 0]]]);
        click('staged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await patchContent('staged', 'sample.js', [QUICKSORT[0]], [QUICKSORT[1]], [QUICKSORT[2], 'deleted'], [QUICKSORT[3]], [QUICKSORT[4]], [QUICKSORT[5]], [QUICKSORT[6]], [QUICKSORT[7]], [QUICKSORT[8]], [added0, 'added', 'selected'], [QUICKSORT[9]], [''], [QUICKSORT[11]]);
        await clickFileInGitTab('unstaged', 'sample.js');
        await patchContent('unstaged', 'sample.js', [QUICKSORT[0]], [QUICKSORT[1]], [QUICKSORT[3], 'deleted', 'selected'], [QUICKSORT[4]], [QUICKSORT[5]], [QUICKSORT[6]], [QUICKSORT[7]], [QUICKSORT[8]], [added0], [added1, 'added', 'selected'], [QUICKSORT[9]], [''], [QUICKSORT[11]]);
      });
      it('may be fully unstaged', async () => {
        getPatchEditor('staged', 'sample.js').selectAll();
        click('staged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await clickFileInGitTab('unstaged', 'sample.js');
        await patchContent('unstaged', 'sample.js', [QUICKSORT[0]], [QUICKSORT[1]], [QUICKSORT[2], 'deleted', 'selected'], [QUICKSORT[3], 'deleted', 'selected'], [QUICKSORT[4]], [QUICKSORT[5]], [QUICKSORT[6]], [QUICKSORT[7]], [QUICKSORT[8]], [added0, 'added', 'selected'], [added1, 'added', 'selected'], [QUICKSORT[9]], [''], [QUICKSORT[11]]);
      });
    });
  });
});
