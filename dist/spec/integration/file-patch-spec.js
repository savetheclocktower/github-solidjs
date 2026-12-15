'use strict';

var index = require('../../index.js');
var path = require('path');
var lib_models_repositoryStates_state = require('../../composite-git-strategy.js');
var lib_items_changedFileItem = require('../../lib/items/changed-file-item.js');
var lib_models_fileSystemChangeObserver = require('../../lib/models/file-system-change-observer.js');
var lib_models_workspaceChangeObserver = require('../../lib/models/workspace-change-observer.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_helpers = require('../helpers.js');
var spec_integration_helpers = require('./helpers.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('../../lib/models/author.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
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
require('../../web.js');
require('../../solid.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/models/event-logger.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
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
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../utils.js');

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
    git = new lib_models_repositoryStates_state.GitShellOutStrategy(repoRoot);
    await atom.commands.dispatch(context.workspaceElement, lib_packageConfig.commandName('toggle-git-tab-focus'));
    await spec_helpers.waitForCondition(() => !!document.querySelector('.github-StagingView'), 'the git tab');
  }
  let repoPath = (...parts) => path.join(repoRoot, ...parts);
  // On Linux the package uses `WorkspaceChangeObserver`, which watches only
  // `.git/` (plus editor saves and window focus), so it never sees the files
  // these specs write to the working tree. Refresh by hand there, as the
  // original did. (See `WorkdirContext#useWorkspaceChangeObserver`.)
  const usesWorkspaceObserver = !!process.env.ATOM_GITHUB_WORKSPACE_OBSERVER || process.platform === 'linux';
  function triggerChange() {
    if (usesWorkspaceObserver) {
      context.githubPackage.getActiveRepository()?.refresh();
    }
  }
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
      triggerChange();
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
      triggerChange();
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
      triggerChange();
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
      triggerChange();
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
      triggerChange();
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
