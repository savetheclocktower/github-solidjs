import { TextEditor, TextEditorElement } from 'atom';
import fs from 'fs-extra';
import path from 'path';

import GitShellOutStrategy from '../../lib/git-shell-out-strategy';
import ChangedFileItem from '../../lib/items/changed-file-item';
import FileSystemChangeObserver from '../../lib/models/file-system-change-observer';
import WorkspaceChangeObserver from '../../lib/models/workspace-change-observer';
import { commandName } from '../../lib/package-config';

import { assert, dedentJs, useSpecTimeout, waitForCondition } from '../helpers';
import { IntegrationContext, markNotFirstRun, setup, teardown } from './helpers';

// Port changes: elements are found in the DOM instead of through Enzyme, and
// a patch's editor is read from its ChangedFileItem's element. `useFixture`
// waits for the repository's file watcher to start. As in the original,
// `triggerChange()` refreshes by hand where the watcher can't see changes to
// the working tree (see below). The original's skipped cases stay skipped
// (`xit`).

type Status = 'unstaged' | 'staged';
type Row = [string, ...string[]];

const ALIASES = new Map([
  ['added', 'github-FilePatchView-line--added'],
  ['deleted', 'github-FilePatchView-line--deleted'],
  ['nonewline', 'github-FilePatchView-line--nonewline'],
  ['selected', 'github-FilePatchView-line--selected']
]);
const KNOWN_CLASSES = new Set(ALIASES.values());

type DecorationManager = {
  decorationPropertiesByMarkerForScreenRowRange(
    start: number,
    end: number
  ): Map<{ getScreenRange(): { getRows(): number[] } }, Array<{ type: string; class: string }>>;
};

describe('integration: file patches', () => {
  useSpecTimeout(30000);

  let context: IntegrationContext | null = null;
  let repoRoot: string;
  let git: GitShellOutStrategy;

  afterEach(async () => {
    if (context) await teardown(context);
    context = null;
  });

  async function useFixture(fixtureName: string) {
    // Changes made before the repository's file watcher starts are never seen
    // (the original refreshed the repository by hand instead), so wait for it.
    let observerStarts: Promise<unknown>[] = [];
    for (let Observer of [FileSystemChangeObserver, WorkspaceChangeObserver]) {
      let start: (this: unknown) => Promise<unknown> = Observer.prototype.start;
      spyOn(Observer.prototype, 'start').andCallFake(function (this: unknown) {
        let started = start.call(this);
        observerStarts.push(started);
        return started;
      });
    }
    context = await setup({ initialRoots: [fixtureName], initConfigDir: markNotFirstRun, state: { newProject: false } });
    await waitForCondition(() => observerStarts.length > 0, 'the file watcher to start', 15000);
    await Promise.all(observerStarts);
    repoRoot = context.projectDirs[0];
    git = new GitShellOutStrategy(repoRoot);
    await atom.commands.dispatch(context.workspaceElement, commandName('toggle-git-tab-focus'));
    await waitForCondition(() => !!document.querySelector('.github-StagingView'), 'the git tab');
  }

  let repoPath = (...parts: string[]) => path.join(repoRoot, ...parts);

  // On Linux the package uses `WorkspaceChangeObserver`, which watches only
  // `.git/` (plus editor saves and window focus), so it never sees the files
  // these specs write to the working tree. Refresh by hand there, as the
  // original did. (See `WorkdirContext#useWorkspaceChangeObserver`.)
  const usesWorkspaceObserver =
    !!process.env.ATOM_GITHUB_WORKSPACE_OBSERVER || process.platform === 'linux';

  function triggerChange() {
    if (usesWorkspaceObserver) {
      context!.githubPackage.getActiveRepository()?.refresh();
    }
  }

  function getPatchItem(status: Status, relPath: string) {
    let uri = ChangedFileItem.buildURI(relPath, repoRoot, status);
    let item = atom.workspace.getPaneItems().find((i) => (i as { getURI?(): string }).getURI?.() === uri);
    return item ? (atom.views.getView(item) as HTMLElement) : null;
  }

  function getPatchEditor(status: Status, relPath: string): TextEditor | null {
    let element = getPatchItem(status, relPath)?.querySelector<TextEditorElement>('.github-FilePatchView atom-text-editor');
    return element?.getModel() ?? null;
  }

  async function clickFileInGitTab(status: Status, relPath: string) {
    let listItem: HTMLElement | undefined;
    await waitForCondition(() => {
      listItem = Array.from(
        document.querySelectorAll<HTMLElement>(`.github-StagingView-${status} .github-FilePatchListView-item`)
      ).find((el) => el.querySelector('.github-FilePatchListView-path')?.textContent === relPath);
      return !!listItem;
      // The first change of a run waits for the file watchers to start.
    }, `the list item for ${relPath} (${status})`, 15000);
    listItem!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 }));
    window.dispatchEvent(new MouseEvent('mouseup'));
    await waitForCondition(() => getPatchEditor(status, relPath) !== null, `the ChangedFileItem for ${relPath} (${status})`);
  }

  /**
   * Clicks `selector` in the patch's item. Hunk headers live in the editor's
   * block decorations, which are in the DOM only once Pulsar draws the editor,
   * so look in the decorations' items too.
   */
  function click(status: Status, relPath: string, selector: string) {
    let found = getPatchItem(status, relPath)?.querySelector<HTMLElement>(selector);
    if (!found) {
      let editor = getPatchEditor(status, relPath)!;
      for (let decoration of editor.getDecorations({ type: 'block' } as never)) {
        let item = (decoration.getProperties() as { item?: HTMLElement }).item;
        found = item?.querySelector<HTMLElement>(selector) ?? null;
        if (found) break;
      }
    }
    assert.isNotNull(found, `${selector} in ${relPath} (${status})`);
    found!.click();
  }

  /** Waits until the patch shows exactly `rows` (text, then line classes). */
  async function patchContent(status: Status, relPath: string, ...rows: Row[]) {
    let actual: string[] = [];
    try {
      await waitForCondition(() => {
        let editor = getPatchEditor(status, relPath);
        if (!editor) {
          actual = ['Unable to find patch item'];
          return false;
        }
        editor.setSoftWrapped(false);
        // Which line classes are on each screen row, as TextEditorComponent
        // determines them when drawing.
        let manager = (editor as unknown as { decorationManager: DecorationManager }).decorationManager;
        let classesByRow = new Map<number, string[]>();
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
          let expected = given.map((c) => ALIASES.get(c) ?? c);
          let text = editor.lineTextForScreenRow(i);
          let classes = new Set(classesByRow.get(i) ?? []);
          let missing = expected.filter((c) => !classes.delete(c));
          let unexpected = [...classes].filter((c) => KNOWN_CLASSES.has(c));
          let ok = text === expectedText && missing.length === 0 && unexpected.length === 0;
          if (!ok) match = false;
          actual.push(
            `${ok ? '  ' : '! '}${text}${[...(classesByRow.get(i) ?? []), ...missing.map((c) => `-"${c}"`), ...unexpected.map((c) => `x"${c}"`)].map((a) => ` ${a}`).join('')}`
          );
        }
        return match;
      }, 'a matching updated file patch');
    } catch (e) {
      console.log('Unexpected patch contents:\n' + actual.join('\n'));
      throw e;
    }
  }

  let QUICKSORT = [
    'const quicksort = function() {',
    '  const sort = function(items) {',
    '    if (items.length <= 1) { return items; }',
    '    let pivot = items.shift(), current, left = [], right = [];',
    '    while (items.length > 0) {',
    '      current = items.shift();',
    '      current < pivot ? left.push(current) : right.push(current);',
    '    }',
    '    return sort(left).concat(pivot).concat(sort(right));',
    '  };',
    '',
    '  return sort(Array.apply(this, arguments));',
    '};'
  ];
  let allDeletedAndSelected = () => QUICKSORT.map((line): Row => [line, 'deleted', 'selected']);

  describe('with an added file', () => {
    beforeEach(async () => {
      await useFixture('three-files');
      await fs.writeFile(repoPath('added-file.txt'), '0000\n0001\n0002\n0003\n0004\n0005\n', { encoding: 'utf8' });
      triggerChange();
      await clickFileInGitTab('unstaged', 'added-file.txt');
    });

    describe('unstaged', () => {
      it('may be partially staged', async () => {
        getPatchEditor('unstaged', 'added-file.txt')!.setSelectedBufferRange([[2, 1], [3, 3]]);
        click('unstaged', 'added-file.txt', '.github-HunkHeaderView-stageButton');
        await patchContent(
          'unstaged', 'added-file.txt',
          ['0000', 'added'], ['0001', 'added'], ['0002'], ['0003'], ['0004', 'added', 'selected'], ['0005', 'added']
        );
        await clickFileInGitTab('staged', 'added-file.txt');
        await patchContent('staged', 'added-file.txt', ['0002', 'added', 'selected'], ['0003', 'added', 'selected']);
      });

      it('may be completely staged', async () => {
        getPatchEditor('unstaged', 'added-file.txt')!.selectAll();
        click('unstaged', 'added-file.txt', '.github-HunkHeaderView-stageButton');
        await clickFileInGitTab('staged', 'added-file.txt');
        await patchContent(
          'staged', 'added-file.txt',
          ...['0000', '0001', '0002', '0003', '0004', '0005'].map((t): Row => [t, 'added', 'selected'])
        );
      });

      it('may discard lines', async () => {
        getPatchEditor('unstaged', 'added-file.txt')!.setSelectedBufferRange([[1, 0], [3, 3]]);
        click('unstaged', 'added-file.txt', '.github-HunkHeaderView-discardButton');
        await patchContent('unstaged', 'added-file.txt', ['0000', 'added'], ['0004', 'added', 'selected'], ['0005', 'added']);
        let editor = (await atom.workspace.open(repoPath('added-file.txt'))) as TextEditor;
        assert.strictEqual(editor.getText(), '0000\n0004\n0005\n');
      });
    });

    describe('staged', () => {
      beforeEach(async () => {
        await git.stageFiles(['added-file.txt']);
        await clickFileInGitTab('staged', 'added-file.txt');
      });

      it('may be partially unstaged', async () => {
        getPatchEditor('staged', 'added-file.txt')!.setSelectedBufferRange([[3, 0], [4, 3]]);
        click('staged', 'added-file.txt', '.github-HunkHeaderView-stageButton');
        await patchContent(
          'staged', 'added-file.txt',
          ['0000', 'added'], ['0001', 'added'], ['0002', 'added'], ['0005', 'added', 'selected']
        );
        await clickFileInGitTab('unstaged', 'added-file.txt');
        await patchContent(
          'unstaged', 'added-file.txt',
          ['0000'], ['0001'], ['0002'], ['0003', 'added', 'selected'], ['0004', 'added', 'selected'], ['0005']
        );
      });

      it('may be completely unstaged', async () => {
        getPatchEditor('staged', 'added-file.txt')!.selectAll();
        click('staged', 'added-file.txt', '.github-HunkHeaderView-stageButton');
        await clickFileInGitTab('unstaged', 'added-file.txt');
        await patchContent(
          'unstaged', 'added-file.txt',
          ...['0000', '0001', '0002', '0003', '0004', '0005'].map((t): Row => [t, 'added', 'selected'])
        );
      });
    });
  });

  describe('with a removed file', () => {
    beforeEach(async () => {
      await useFixture('multi-line-file');
      await fs.remove(repoPath('sample.js'));
      triggerChange();
    });

    describe('unstaged', () => {
      beforeEach(async () => {
        await clickFileInGitTab('unstaged', 'sample.js');
      });

      it('may be partially staged', async () => {
        getPatchEditor('unstaged', 'sample.js')!.setSelectedBufferRange([[4, 0], [7, 5]]);
        click('unstaged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await patchContent(
          'unstaged', 'sample.js',
          [QUICKSORT[0], 'deleted'],
          [QUICKSORT[1], 'deleted'],
          [QUICKSORT[2], 'deleted'],
          [QUICKSORT[3], 'deleted'],
          [QUICKSORT[8], 'deleted', 'selected'],
          [QUICKSORT[9], 'deleted'],
          [QUICKSORT[10], 'deleted'],
          [QUICKSORT[11], 'deleted'],
          [QUICKSORT[12], 'deleted']
        );
        await clickFileInGitTab('staged', 'sample.js');
        await patchContent(
          'staged', 'sample.js',
          [QUICKSORT[1]],
          [QUICKSORT[2]],
          [QUICKSORT[3]],
          [QUICKSORT[4], 'deleted', 'selected'],
          [QUICKSORT[5], 'deleted', 'selected'],
          [QUICKSORT[6], 'deleted', 'selected'],
          [QUICKSORT[7], 'deleted', 'selected'],
          [QUICKSORT[8]],
          [QUICKSORT[9]],
          [QUICKSORT[10]]
        );
      });

      it('may be completely staged', async () => {
        getPatchEditor('unstaged', 'sample.js')!.setSelectedBufferRange([[0, 0], [12, 2]]);
        click('unstaged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await clickFileInGitTab('staged', 'sample.js');
        await patchContent('staged', 'sample.js', ...allDeletedAndSelected());
      });

      it('may discard lines', async () => {
        getPatchEditor('unstaged', 'sample.js')!.setSelectedBufferRanges([
          [[1, 0], [2, 0]],
          [[7, 0], [8, 1]]
        ]);
        click('unstaged', 'sample.js', '.github-HunkHeaderView-discardButton');
        await patchContent(
          'unstaged', 'sample.js',
          [QUICKSORT[0], 'deleted'],
          [QUICKSORT[1]],
          [QUICKSORT[2]],
          [QUICKSORT[3], 'deleted'],
          [QUICKSORT[4], 'deleted'],
          [QUICKSORT[5], 'deleted'],
          [QUICKSORT[6], 'deleted'],
          [QUICKSORT[7]],
          [QUICKSORT[8]],
          [QUICKSORT[9], 'deleted', 'selected'],
          [QUICKSORT[10], 'deleted'],
          [QUICKSORT[11], 'deleted'],
          [QUICKSORT[12], 'deleted']
        );
        let editor = (await atom.workspace.open(repoPath('sample.js'))) as TextEditor;
        assert.strictEqual(editor.getText(), [QUICKSORT[1], QUICKSORT[2], QUICKSORT[7], QUICKSORT[8], ''].join('\n'));
      });
    });

    describe('staged', () => {
      beforeEach(async () => {
        await git.stageFiles(['sample.js']);
        await clickFileInGitTab('staged', 'sample.js');
      });

      it('may be partially unstaged', async () => {
        getPatchEditor('staged', 'sample.js')!.setSelectedBufferRange([[8, 0], [8, 5]]);
        click('staged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await patchContent(
          'staged', 'sample.js',
          ...QUICKSORT.slice(0, 8).map((line): Row => [line, 'deleted']),
          [QUICKSORT[8]],
          [QUICKSORT[9], 'deleted', 'selected'],
          [QUICKSORT[10], 'deleted'],
          [QUICKSORT[11], 'deleted'],
          [QUICKSORT[12], 'deleted']
        );
        await clickFileInGitTab('unstaged', 'sample.js');
        await patchContent('unstaged', 'sample.js', [QUICKSORT[8], 'deleted', 'selected']);
      });

      it('may be completely unstaged', async () => {
        getPatchEditor('staged', 'sample.js')!.selectAll();
        click('staged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await clickFileInGitTab('unstaged', 'sample.js');
        await patchContent('unstaged', 'sample.js', ...allDeletedAndSelected());
      });
    });
  });

  describe('with a symlink that used to be a file', () => {
    beforeEach(async () => {
      await useFixture('multi-line-file');
      await fs.remove(repoPath('sample.js'));
      await fs.writeFile(repoPath('target.txt'), 'something to point the symlink to', { encoding: 'utf8' });
      await fs.symlink(repoPath('target.txt'), repoPath('sample.js'));
      triggerChange();
    });

    describe('unstaged', () => {
      beforeEach(async () => {
        await clickFileInGitTab('unstaged', 'sample.js');
      });

      it('may stage the content deletion without the symlink creation', async () => {
        getPatchEditor('unstaged', 'sample.js')!.selectAll();
        click('unstaged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await patchContent(
          'unstaged', 'sample.js',
          [repoPath('target.txt'), 'added', 'selected'],
          [' No newline at end of file', 'nonewline']
        );
        assert.isNotNull(getPatchItem('unstaged', 'sample.js')!.querySelector('.github-FilePatchView-metaTitle'));
        await clickFileInGitTab('staged', 'sample.js');
        await patchContent('staged', 'sample.js', ...allDeletedAndSelected());
        assert.isNull(getPatchItem('staged', 'sample.js')!.querySelector('.github-FilePatchView-metaTitle'));
      });

      it('may stage the content deletion and the symlink creation', async () => {
        click('unstaged', 'sample.js', '.github-FilePatchView-metaControls button');
        await clickFileInGitTab('staged', 'sample.js');
        await patchContent('staged', 'sample.js', ...allDeletedAndSelected());
        assert.isNotNull(getPatchItem('staged', 'sample.js')!.querySelector('.github-FilePatchView-metaTitle'));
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
        assert.isNotNull(getPatchItem('unstaged', 'sample.js')!.querySelector('.github-FilePatchView-metaTitle'));
      });
    });
  });

  describe('with a file that used to be a symlink', () => {
    beforeEach(async () => {
      await useFixture('symlinks');
      await fs.remove(repoPath('symlink.txt'));
      await fs.writeFile(repoPath('symlink.txt'), "Guess what I'm a text file now suckers", { encoding: 'utf8' });
      triggerChange();
    });

    // Skipped in the original too.
    describe('unstaged', () => {
      beforeEach(async () => {
        await clickFileInGitTab('unstaged', 'symlink.txt');
      });

      xit('may stage the symlink deletion without the content addition', async () => {
        click('unstaged', 'symlink.txt', '.github-FilePatchView-metaControls button');
        await waitForCondition(() => !getPatchItem('unstaged', 'symlink.txt')!.querySelector('.github-FilePatchView-metaTitle'), 'no meta');
        await patchContent(
          'unstaged', 'symlink.txt',
          ["Guess what I'm a text file now suckers", 'added', 'selected'],
          [' No newline at end of file', 'nonewline']
        );
      });

      xit('may stage the content addition and the symlink deletion together', async () => {
        getPatchEditor('unstaged', 'symlink.txt')!.selectAll();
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
        assert.isNotNull(getPatchItem('unstaged', 'symlink.txt')!.querySelector('.github-FilePatchView-metaTitle'));
        await patchContent(
          'unstaged', 'symlink.txt',
          ["Guess what I'm a text file now suckers", 'added', 'selected'],
          [' No newline at end of file', 'nonewline']
        );
      });

      it('may unstage the content addition without the symlink deletion', async () => {
        getPatchEditor('staged', 'symlink.txt')!.selectAll();
        click('staged', 'symlink.txt', '.github-HunkHeaderView-stageButton');
        await clickFileInGitTab('unstaged', 'symlink.txt');
        await patchContent(
          'unstaged', 'symlink.txt',
          ["Guess what I'm a text file now suckers", 'added', 'selected'],
          [' No newline at end of file', 'nonewline']
        );
        assert.isNull(getPatchItem('unstaged', 'symlink.txt')!.querySelector('.github-FilePatchView-metaTitle'));
        await clickFileInGitTab('staged', 'symlink.txt');
        assert.isNotNull(getPatchItem('staged', 'symlink.txt')!.querySelector('.github-FilePatchView-metaTitle'));
        await patchContent('staged', 'symlink.txt', ['./regular-file.txt', 'deleted', 'selected'], [' No newline at end of file', 'nonewline']);
      });
    });
  });

  describe('with a modified file', () => {
    let MODIFIED = dedentJs`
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
      await fs.writeFile(repoPath('sample.js'), MODIFIED, { encoding: 'utf8' });
      triggerChange();
    });

    let added0 = '    // added 0';
    let added1 = '    // added 1';

    describe('unstaged', () => {
      beforeEach(async () => {
        await clickFileInGitTab('unstaged', 'sample.js');
      });

      it('may be partially staged', async () => {
        getPatchEditor('unstaged', 'sample.js')!.setSelectedBufferRanges([
          [[2, 0], [2, 0]],
          [[10, 0], [10, 0]]
        ]);
        click('unstaged', 'sample.js', '.github-HunkHeaderView-stageButton');
        // With several selections, the next selection follows the bottom one.
        await patchContent(
          'unstaged', 'sample.js',
          [QUICKSORT[0]], [QUICKSORT[1]], [QUICKSORT[3], 'deleted'], [QUICKSORT[4]], [QUICKSORT[5]], [QUICKSORT[6]],
          [QUICKSORT[7]], [QUICKSORT[8]], [added0, 'added', 'selected'], [added1], [QUICKSORT[9]], ['']
        );
        await clickFileInGitTab('staged', 'sample.js');
        await patchContent(
          'staged', 'sample.js',
          [QUICKSORT[0]], [QUICKSORT[1]], [QUICKSORT[2], 'deleted', 'selected'], [QUICKSORT[3]], [QUICKSORT[4]],
          [QUICKSORT[5]], [QUICKSORT[6]], [QUICKSORT[7]], [QUICKSORT[8]], [added1, 'added', 'selected'], [QUICKSORT[9]],
          [''], [QUICKSORT[11]]
        );
      });

      it('may be completely staged', async () => {
        getPatchEditor('unstaged', 'sample.js')!.selectAll();
        click('unstaged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await clickFileInGitTab('staged', 'sample.js');
        await patchContent(
          'staged', 'sample.js',
          [QUICKSORT[0]], [QUICKSORT[1]], [QUICKSORT[2], 'deleted', 'selected'], [QUICKSORT[3], 'deleted', 'selected'],
          [QUICKSORT[4]], [QUICKSORT[5]], [QUICKSORT[6]], [QUICKSORT[7]], [QUICKSORT[8]], [added0, 'added', 'selected'],
          [added1, 'added', 'selected'], [QUICKSORT[9]], [''], [QUICKSORT[11]]
        );
      });

      it('may discard lines', async () => {
        getPatchEditor('unstaged', 'sample.js')!.setSelectedBufferRanges([
          [[3, 0], [3, 0]],
          [[9, 0], [9, 0]]
        ]);
        click('unstaged', 'sample.js', '.github-HunkHeaderView-discardButton');
        await patchContent(
          'unstaged', 'sample.js',
          [QUICKSORT[0]], [QUICKSORT[1]], [QUICKSORT[2], 'deleted'], [QUICKSORT[3]], [QUICKSORT[4]], [QUICKSORT[5]],
          [QUICKSORT[6]], [QUICKSORT[7]], [QUICKSORT[8]], [added1, 'added', 'selected'], [QUICKSORT[9]], [''],
          [QUICKSORT[11]]
        );
        let editor = (await atom.workspace.open(repoPath('sample.js'))) as TextEditor;
        assert.strictEqual(
          editor.getText(),
          [QUICKSORT[0], QUICKSORT[1], QUICKSORT[3], QUICKSORT[4], QUICKSORT[5], QUICKSORT[6], QUICKSORT[7], QUICKSORT[8], added1, QUICKSORT[9], QUICKSORT[10], QUICKSORT[11], QUICKSORT[12], ''].join('\n')
        );
      });
    });

    describe('staged', () => {
      beforeEach(async () => {
        await git.stageFiles(['sample.js']);
        await clickFileInGitTab('staged', 'sample.js');
      });

      it('may be partially unstaged', async () => {
        getPatchEditor('staged', 'sample.js')!.setSelectedBufferRanges([
          [[3, 0], [3, 0]],
          [[10, 0], [10, 0]]
        ]);
        click('staged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await patchContent(
          'staged', 'sample.js',
          [QUICKSORT[0]], [QUICKSORT[1]], [QUICKSORT[2], 'deleted'], [QUICKSORT[3]], [QUICKSORT[4]], [QUICKSORT[5]],
          [QUICKSORT[6]], [QUICKSORT[7]], [QUICKSORT[8]], [added0, 'added', 'selected'], [QUICKSORT[9]], [''],
          [QUICKSORT[11]]
        );
        await clickFileInGitTab('unstaged', 'sample.js');
        await patchContent(
          'unstaged', 'sample.js',
          [QUICKSORT[0]], [QUICKSORT[1]], [QUICKSORT[3], 'deleted', 'selected'], [QUICKSORT[4]], [QUICKSORT[5]],
          [QUICKSORT[6]], [QUICKSORT[7]], [QUICKSORT[8]], [added0], [added1, 'added', 'selected'], [QUICKSORT[9]], [''],
          [QUICKSORT[11]]
        );
      });

      it('may be fully unstaged', async () => {
        getPatchEditor('staged', 'sample.js')!.selectAll();
        click('staged', 'sample.js', '.github-HunkHeaderView-stageButton');
        await clickFileInGitTab('unstaged', 'sample.js');
        await patchContent(
          'unstaged', 'sample.js',
          [QUICKSORT[0]], [QUICKSORT[1]], [QUICKSORT[2], 'deleted', 'selected'], [QUICKSORT[3], 'deleted', 'selected'],
          [QUICKSORT[4]], [QUICKSORT[5]], [QUICKSORT[6]], [QUICKSORT[7]], [QUICKSORT[8]], [added0, 'added', 'selected'],
          [added1, 'added', 'selected'], [QUICKSORT[9]], [''], [QUICKSORT[11]]
        );
      });
    });
  });
});
