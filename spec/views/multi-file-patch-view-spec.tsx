import { Decoration, Point, PointCompatible, TextEditor } from 'atom';
import { createStore } from 'solid-js/store';

import { getEndpoint } from '../../lib/models/endpoint';
import { COLLAPSED, DEFERRED, EXPANDED, REMOVED } from '../../lib/models/patch/patch';
import Repository from '../../lib/models/repository';
import { COMMENT_ICON_GUTTER, commandName, configKey } from '../../lib/package-config';
import MultiFilePatchView, {
  MultiFilePatchViewProps,
  ReviewCommentThread
} from '../../lib/views/multi-file-patch-view';
import { multiFilePatchBuilder } from '../builder/patch';
import {
  assert,
  buildRepository,
  calledWith,
  cloneRepository,
  sizeDiffViews,
  waitForCondition
} from '../helpers';
import { renderWithPulsar } from '../render';

/** The patch most specs use: one file, two hunks. */
function buildDefaultPatch() {
  return multiFilePatchBuilder()
    .addFilePatch((fp) => {
      fp.setOldFile((f) => f.path('path.txt'));
      fp.addHunk((h) => {
        h.oldRow(4);
        h.unchanged('0000').added('0001', '0002').deleted('0003').unchanged('0004');
      });
      fp.addHunk((h) => {
        h.oldRow(8);
        h.unchanged('0005').added('0006').deleted('0007').unchanged('0008');
      });
    })
    .build().multiFilePatch;
}

let repository: Repository;

/**
 * Renders a `MultiFilePatchView` whose selection is owned by its props, as
 * `MultiFilePatchController` does: `selectedRowsChanged` writes back into
 * them. Change props with `setProps`.
 */
function renderMFPV(overrides: Partial<MultiFilePatchViewProps> = {}) {
  let editor: TextEditor | undefined;
  let selectedRowsChanged = jasmine.createSpy('selectedRowsChanged');
  let [props, setProps] = createStore<MultiFilePatchViewProps>({
    stagingStatus: 'unstaged',
    isPartiallyStaged: false,
    multiFilePatch: buildDefaultPatch(),
    hasUndoHistory: false,
    selectionMode: 'line',
    selectedRows: new Set(),
    hasMultipleFileSelections: false,
    repository,
    itemType: 'CommitPreviewItem',
    ...overrides,
    selectedRowsChanged: (rows, mode, multiple) => {
      selectedRowsChanged(rows, mode, multiple);
      setProps({ selectedRows: rows, selectionMode: mode, hasMultipleFileSelections: multiple });
    },
    refEditor: (e) => {
      editor = e;
      overrides.refEditor?.(e);
    }
  });

  let result = renderWithPulsar(() => <MultiFilePatchView {...props} />);
  // Give the editor room to render its lines. (Pulsar draws a selection's
  // highlight from its rendered lines.)
  Object.assign(result.container.style, { height: '800px', width: '800px', display: 'flex' });
  let root = () => result.container.querySelector<HTMLElement>('.github-FilePatchView')!;

  let getEditor = () => {
    if (!editor) throw new Error('The editor has not been created');
    return editor;
  };
  let blockDecorations = () => getEditor().getDecorations({ type: 'block' });
  let itemOf = (d: Decoration) => d.getProperties().item as HTMLElement;

  /** The block decoration holding the header for the file at `path`. */
  let headerDecoration = (path: string) =>
    blockDecorations().find((d) => {
      let basename = itemOf(d).querySelector('.github-FilePatchHeaderView-basename');
      return basename?.textContent === path;
    });
  let header = (path: string) => {
    let d = headerDecoration(path);
    return d ? itemOf(d).querySelector<HTMLElement>('.github-FilePatchView-header') : null;
  };
  /** All block decoration items' contents matching `selector`. */
  let inBlocks = <T extends HTMLElement = HTMLElement>(selector: string) =>
    blockDecorations().flatMap((d) => Array.from(itemOf(d).querySelectorAll<T>(selector)));
  let buttonNamed = (scope: ParentNode, text: string) =>
    Array.from(scope.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent!.trim() === text
    );
  /** The meta block (mode or symlink change) titled `title`. */
  let meta = (title: string) =>
    inBlocks('.github-FilePatchView-meta').find(
      (m) => m.querySelector('.github-FilePatchView-metaTitle')!.textContent === title
    );

  return {
    ...result,
    props,
    setProps,
    root,
    editor: getEditor,
    blockDecorations,
    headerDecoration,
    header,
    inBlocks,
    buttonNamed,
    meta,
    selectedRowsChanged,
    /** Waits for the editor and its first file header to exist. */
    ready: async () => {
      await waitForCondition(() => !!editor, 'the editor');
      if (props.multiFilePatch.anyPresent()) {
        await waitForCondition(() => blockDecorations().length > 0, 'the block decorations');
      }
    }
  };
}

/**
 * The (screen) rows covered by the editor's decorations matching `match`,
 * sorted. Unlike `getDecorations()`, this includes decorations of whole
 * marker layers.
 */
function decoratedScreenRows(
  editor: TextEditor,
  match: { type: string; class?: string; gutterName?: string }
) {
  let state = (editor as unknown as {
    decorationsStateForScreenRowRange(start: number, end: number): Record<
      string,
      { properties: Record<string, unknown>; screenRange: { start: { row: number }; end: { row: number } } }
    >;
  }).decorationsStateForScreenRowRange(0, editor.getScreenLineCount());
  let rows = new Set<number>();
  for (let { properties, screenRange } of Object.values(state)) {
    if (Object.entries(match).some(([key, value]) => properties[key] !== value)) continue;
    for (let row = screenRange.start.row; row <= screenRange.end.row; row++) rows.add(row);
  }
  return [...rows].sort((a, b) => a - b);
}

describe('MultiFilePatchView', () => {
  sizeDiffViews();

  beforeEach(async () => {
    repository = await buildRepository(await cloneRepository());
  });

  describe('file headers', () => {
    it('renders a header for the file', async () => {
      let view = renderMFPV();
      await view.ready();
      assert.isNotNull(view.header('path.txt'));
    });

    it('shows the new path of a renamed file', async () => {
      let multiFilePatch = multiFilePatchBuilder()
        .addFilePatch((fp) => {
          fp.status('renamed');
          fp.setOldFile((f) => f.path('old.txt'));
          fp.setNewFile((f) => f.path('new.txt'));
        })
        .build().multiFilePatch;
      let view = renderMFPV({ multiFilePatch });
      await view.ready();
      let title = view.inBlocks('.github-FilePatchView-title')[0].textContent!;
      assert.match(title, /old\.txt/);
      assert.match(title, /new\.txt/);
    });

    describe('positioning', () => {
      let positionOf = (view: ReturnType<typeof renderMFPV>, path: string) =>
        view.headerDecoration(path)?.getProperties().position;

      it('places visible file headers before their files', async () => {
        let multiFilePatch = multiFilePatchBuilder()
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('0.txt'));
            fp.addHunk((h) => h.unchanged('a-0').deleted('a-1').unchanged('a-2'));
          })
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('1.txt'));
            fp.addHunk((h) => h.unchanged('b-0').added('b-1').unchanged('b-2'));
          })
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('2.txt'));
            fp.addHunk((h) => h.unchanged('c-0').deleted('c-1').unchanged('c-2'));
          })
          .build().multiFilePatch;
        let view = renderMFPV({ multiFilePatch });
        await view.ready();
        assert.deepEqual(
          ['0.txt', '1.txt', '2.txt'].map((p) => positionOf(view, p)),
          ['before', 'before', 'before']
        );
      });

      it('places a final collapsed file header after the end of the buffer', async () => {
        let builder = multiFilePatchBuilder();
        ['0', '1', '2', '3', '4'].forEach((n, i) => {
          builder.addFilePatch((fp) => {
            if (i % 2 === 0) fp.renderStatus(COLLAPSED);
            fp.setOldFile((f) => f.path(`${n}.txt`));
            fp.addHunk((h) => h.unchanged(`${n}-0`).added(`${n}-1`).unchanged(`${n}-2`));
          });
        });
        let view = renderMFPV({ multiFilePatch: builder.build().multiFilePatch });
        await view.ready();
        assert.deepEqual(
          ['0.txt', '1.txt', '2.txt', '3.txt', '4.txt'].map((p) => positionOf(view, p)),
          ['before', 'before', 'before', 'before', 'after']
        );
      });

      it('places a final mode-change-only file header after the end of the buffer', async () => {
        let multiFilePatch = multiFilePatchBuilder()
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('0.txt'));
            fp.setNewFile((f) => f.path('0.txt').executable());
            fp.empty();
          })
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('1.txt'));
            fp.addHunk((h) => h.unchanged('b-0').added('b-1').unchanged('b-2'));
          })
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('2.txt').executable());
            fp.setNewFile((f) => f.path('2.txt'));
            fp.empty();
          })
          .build().multiFilePatch;
        let view = renderMFPV({ multiFilePatch });
        await view.ready();
        assert.deepEqual(
          ['0.txt', '1.txt', '2.txt'].map((p) => positionOf(view, p)),
          ['before', 'before', 'after']
        );
      });
    });

    describe('buttons', () => {
      it('undoes the last discard', async () => {
        let undoLastDiscard = jasmine.createSpy('undoLastDiscard');
        let view = renderMFPV({ undoLastDiscard, hasUndoHistory: true, itemType: 'ChangedFileItem' });
        await view.ready();
        view.buttonNamed(view.header('path.txt')!, 'Undo Discard')!.click();
        let [filePatch] = view.props.multiFilePatch.getFilePatches();
        assert.isTrue(calledWith(undoLastDiscard, filePatch));
      });

      it('dives into the mirror patch', async () => {
        let diveIntoMirrorPatch = jasmine.createSpy('diveIntoMirrorPatch');
        let view = renderMFPV({ diveIntoMirrorPatch, isPartiallyStaged: true });
        await view.ready();
        view.buttonNamed(view.header('path.txt')!, 'View Staged')!.click();
        let [filePatch] = view.props.multiFilePatch.getFilePatches();
        assert.isTrue(calledWith(diveIntoMirrorPatch, filePatch));
      });

      it('stages or unstages the file', async () => {
        let toggleFile = jasmine.createSpy('toggleFile');
        let view = renderMFPV({ toggleFile });
        await view.ready();
        view.buttonNamed(view.header('path.txt')!, 'Stage File')!.click();
        let [filePatch] = view.props.multiFilePatch.getFilePatches();
        assert.isTrue(calledWith(toggleFile, filePatch));
      });

      it('offers to jump to every selected file when several are selected', async () => {
        let multiFilePatch = multiFilePatchBuilder()
          .addFilePatch((fp) => fp.setOldFile((f) => f.path('0')))
          .addFilePatch((fp) => fp.setOldFile((f) => f.path('1')))
          .build().multiFilePatch;
        let view = renderMFPV({ multiFilePatch });
        await view.ready();
        // Set after the view reports its initial selection, which would
        // otherwise overwrite it.
        view.setProps({ hasMultipleFileSelections: true });
        let jumpLabels = () =>
          ['0', '1'].map(
            (p) =>
              view.header(p)!.querySelector('.github-FilePatchHeaderView-jumpToFileButton')!
                .textContent!.trim()
          );
        assert.deepEqual(jumpLabels(), ['Jump To Files', 'Jump To Files']);

        view.setProps({ hasMultipleFileSelections: false });
        assert.deepEqual(jumpLabels(), ['Jump To File', 'Jump To File']);
      });

      it('collapses and expands a file', async () => {
        let multiFilePatch = multiFilePatchBuilder()
          .addFilePatch((fp) => fp.setOldFile((f) => f.path('0')))
          .addFilePatch((fp) => fp.setOldFile((f) => f.path('1')))
          .build().multiFilePatch;
        let [fp0, fp1] = multiFilePatch.getFilePatches();
        let view = renderMFPV({ multiFilePatch });
        await view.ready();
        let collapse = spyOn(multiFilePatch, 'collapseFilePatch').andCallThrough();
        let expand = spyOn(multiFilePatch, 'expandFilePatch').andCallThrough();
        let toggle = (p: string) =>
          view.header(p)!.querySelector<HTMLButtonElement>('.github-FilePatchView-collapseButton')!.click();

        toggle('1');
        assert.isTrue(calledWith(collapse, fp1));
        assert.isFalse(fp1.getRenderStatus().isVisible());

        // Its header may have moved (collapsing changes the buffer); find it again.
        await waitForCondition(() => !!view.header('1'));
        toggle('1');
        assert.isTrue(calledWith(expand, fp1));
        assert.isTrue(fp1.getRenderStatus().isVisible());
        assert.isFalse(collapse.argsForCall.some(([fp]) => fp === fp0));
      });

      // A large diff starts out with no hunks (its patch is a placeholder);
      // loading it brings the real ones, which need hunk headers too.
      it('draws hunk headers for a large diff once it is loaded', async () => {
        let multiFilePatch = multiFilePatchBuilder()
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('small'));
            fp.addHunk((h) => h.unchanged('0000').added('0001').unchanged('0002'));
          })
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('large'));
            fp.renderStatus(DEFERRED);
            fp.addHunk((h) => h.oldRow(1).unchanged('0003').added('0004').unchanged('0005'));
            fp.addHunk((h) => h.oldRow(20).unchanged('0006').deleted('0007').unchanged('0008'));
          })
          .build().multiFilePatch;
        let large = multiFilePatch.getFilePatches()[1];
        let view = renderMFPV({ multiFilePatch, itemType: 'CommitDetailItem' });
        await view.ready();
        assert.lengthOf(large.getHunks(), 0);

        let showDiff = view.inBlocks<HTMLButtonElement>('.github-FilePatchView-showDiffButton')[0];
        showDiff.click();
        assert.lengthOf(large.getHunks(), 2);

        let hunkHeaderRows = () =>
          view
            .editor()
            .getDecorations({ type: 'block' })
            .filter((d) => !!(d.getProperties().item as HTMLElement).querySelector('.github-HunkHeaderView'))
            .map((d) => d.getMarker().getHeadBufferPosition().row);
        let largeStarts = large.getHunks().map((h) => h.getRange().start.row);
        await waitForCondition(
          () => largeStarts.every((row) => hunkHeaderRows().includes(row)),
          `hunk headers at ${JSON.stringify(largeStarts)}`
        );
      });

      // Collapsing a file leaves its empty header marker at the same point as
      // the headers of collapsed files after it; expanding re-inserts its
      // text right there, and each of those markers grows to cover it. Pulsar
      // draws a block decoration at its marker's head, so each header must be
      // put back at its own file's start.
      it('keeps every file header at its file after collapsing and expanding one', async () => {
        let multiFilePatch = multiFilePatchBuilder()
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('0'));
            fp.addHunk((h) => h.unchanged('0000').added('0001').unchanged('0002'));
          })
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('1'));
            fp.addHunk((h) => h.unchanged('0003').added('0004'));
          })
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('2'));
            fp.addHunk((h) => h.unchanged('0005').added('0006'));
          })
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('3'));
            fp.addHunk((h) => h.unchanged('0007').added('0008'));
          })
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('4'));
            fp.addHunk((h) => h.unchanged('0009').added('0010').unchanged('0011'));
          })
          .build().multiFilePatch;
        let filePatches = multiFilePatch.getFilePatches();
        // Like a commit whose middle files are large diffs, collapsed.
        for (let fp of filePatches.slice(1, 4)) multiFilePatch.collapseFilePatch(fp);

        let view = renderMFPV({ multiFilePatch, itemType: 'CommitDetailItem' });
        await view.ready();
        let paths = ['0', '1', '2', '3', '4'];
        /** For each file: [where its header is drawn, where the file starts]. */
        let placements = () =>
          paths.map((p, i) => [
            view.headerDecoration(p)!.getMarker().getHeadBufferPosition().row,
            filePatches[i].getStartRange().start.row
          ]);
        let allPlaced = () => placements().every(([header, start]) => header === start);
        assert.isTrue(allPlaced(), JSON.stringify(placements()));

        let toggle = () =>
          view.header('0')!.querySelector<HTMLButtonElement>('.github-FilePatchView-collapseButton')!.click();
        toggle();
        assert.isFalse(filePatches[0].getRenderStatus().isVisible());
        await waitForCondition(() => paths.every((p) => !!view.headerDecoration(p)), 'the headers');
        assert.isTrue(allPlaced(), JSON.stringify(placements()));

        toggle();
        assert.isTrue(filePatches[0].getRenderStatus().isVisible());
        await waitForCondition(() => paths.every((p) => !!view.headerDecoration(p)), 'the headers');
        assert.deepEqual(
          placements().map(([header]) => header),
          placements().map(([, start]) => start)
        );

        // Hunk headers, too: each one is drawn where its hunk starts.
        let hunkHeaderRows = () =>
          view
            .editor()
            .getDecorations({ type: 'block' })
            .filter((d) => !!(d.getProperties().item as HTMLElement).querySelector('.github-HunkHeaderView'))
            .map((d) => d.getMarker().getHeadBufferPosition().row)
            .sort((a: number, b: number) => a - b);
        let hunkStartRows = () =>
          filePatches
            .filter((fp) => fp.getRenderStatus().isVisible())
            .flatMap((fp) => fp.getHunks().map((h) => h.getRange().start.row))
            .sort((a, b) => a - b);
        assert.deepEqual(hunkHeaderRows(), hunkStartRows());

        // And the collapsed files' placeholders, at their files' starts.
        let placeholderRows = () =>
          view
            .editor()
            .getDecorations({ type: 'block' })
            .filter((d) => !!(d.getProperties().item as HTMLElement).querySelector('.github-FilePatchView-message'))
            .map((d) => d.getMarker().getHeadBufferPosition().row)
            .sort((a: number, b: number) => a - b);
        let collapsedStartRows = () =>
          filePatches
            .filter((fp) => !fp.getRenderStatus().isVisible())
            .map((fp) => fp.getStartRange().start.row)
            .sort((a, b) => a - b);
        assert.lengthOf(placeholderRows(), 3);
        assert.deepEqual(placeholderRows(), collapsedStartRows());

        // Now the last file, which starts where the collapsed files'
        // placeholders are: they must stay above its text.
        let toggleLast = () =>
          view.header('4')!.querySelector<HTMLButtonElement>('.github-FilePatchView-collapseButton')!.click();
        toggleLast();
        assert.isFalse(filePatches[4].getRenderStatus().isVisible());
        await waitForCondition(() => !!view.header('4'), 'the last header');
        toggleLast();
        assert.isTrue(filePatches[4].getRenderStatus().isVisible());
        await waitForCondition(() => paths.every((p) => !!view.headerDecoration(p)), 'the headers');

        assert.deepEqual(
          placements().map(([header]) => header),
          placements().map(([, start]) => start)
        );
        assert.deepEqual(hunkHeaderRows(), hunkStartRows());
        assert.deepEqual(placeholderRows(), collapsedStartRows());
      });
    });
  });

  describe('refs', () => {
    it('passes its editor to refEditor', async () => {
      let refEditor = jasmine.createSpy('refEditor');
      let view = renderMFPV({ refEditor });
      await view.ready();
      assert.isTrue(calledWith(refEditor, view.editor()));
    });

    it('passes its editor element to refInitialFocus', async () => {
      let refInitialFocus = jasmine.createSpy('refInitialFocus');
      let view = renderMFPV({ refInitialFocus });
      await view.ready();
      assert.isTrue(calledWith(refInitialFocus, view.editor().getElement()));
    });
  });

  it('renders the patch in an editor', async () => {
    let view = renderMFPV();
    await view.ready();
    assert.strictEqual(view.editor().getText(), view.props.multiFilePatch.getBuffer().getText());
    assert.isNotNull(view.root().querySelector('atom-text-editor'));
  });

  it('sets a root class in hunk selection mode', async () => {
    let view = renderMFPV();
    await view.ready();
    view.setProps({ selectionMode: 'line' });
    assert.isFalse(view.root().classList.contains('github-FilePatchView--hunkMode'));
    view.setProps({ selectionMode: 'hunk' });
    assert.isTrue(view.root().classList.contains('github-FilePatchView--hunkMode'));
  });

  describe('executable mode changes', () => {
    let withModes = (oldMode: string, newMode: string) => {
      let mfp = buildDefaultPatch();
      let [fp] = mfp.getFilePatches();
      return mfp.clone({
        filePatches: [
          fp.clone({
            oldFile: fp.getOldFile().clone({ mode: oldMode }),
            newFile: fp.getNewFile().clone({ mode: newMode })
          })
        ]
      });
    };

    it('shows nothing if the mode is unchanged', async () => {
      let view = renderMFPV({ multiFilePatch: withModes('100644', '100644') });
      await view.ready();
      assert.isUndefined(view.meta('Mode change'));
    });

    it('describes the change, with an action to stage it', async () => {
      let view = renderMFPV({ multiFilePatch: withModes('100644', '100755'), stagingStatus: 'unstaged' });
      await view.ready();
      let block = view.meta('Mode change')!;
      let button = block.querySelector('.github-FilePatchView-metaControls button')!;
      assert.isTrue(button.classList.contains('icon-move-down'));
      assert.strictEqual(button.textContent, 'Stage Mode Change');
      assert.strictEqual(
        block.querySelector('.github-FilePatchView-metaDetails')!.textContent,
        'File changed modefrom non executable 100644to executable 100755'
      );
    });

    it('unstages a staged mode change from its action', async () => {
      let toggleModeChange = jasmine.createSpy('toggleModeChange');
      let view = renderMFPV({
        multiFilePatch: withModes('100644', '100755'),
        stagingStatus: 'staged',
        toggleModeChange
      });
      await view.ready();
      let button = view.meta('Mode change')!.querySelector<HTMLButtonElement>(
        '.github-FilePatchView-metaControls button'
      )!;
      assert.isTrue(button.classList.contains('icon-move-up'));
      assert.strictEqual(button.textContent, 'Unstage Mode Change');
      button.click();
      assert.isTrue(toggleModeChange.wasCalled);
    });
  });

  describe('symlink changes', () => {
    let withFiles = (
      oldFile: { mode: string; symlink: string } | null,
      newFile: { mode: string; symlink: string } | null
    ) => {
      let mfp = buildDefaultPatch();
      let [fp] = mfp.getFilePatches();
      let nullFile = fp.getOldFile().clone({ path: null, mode: null, symlink: null } as never);
      return mfp.clone({
        filePatches: [
          fp.clone({
            oldFile: oldFile ? fp.getOldFile().clone(oldFile) : nullFile,
            newFile: newFile ? fp.getNewFile().clone(newFile) : nullFile
          })
        ]
      });
    };
    let symlinkMetas = (view: ReturnType<typeof renderMFPV>) =>
      view
        .inBlocks('.github-FilePatchView-meta')
        .filter((m) => m.querySelector('.github-FilePatchView-metaTitle')!.textContent!.startsWith('Symlink'));
    let details = (block: HTMLElement) =>
      block.querySelector('.github-FilePatchView-metaDetails')!.textContent;

    it('shows nothing if the symlink is unchanged', async () => {
      let mfp = buildDefaultPatch();
      let [fp] = mfp.getFilePatches();
      let multiFilePatch = mfp.clone({
        filePatches: [
          fp.clone({
            oldFile: fp.getOldFile().clone({ mode: '100644' }),
            newFile: fp.getNewFile().clone({ mode: '100755' })
          })
        ]
      });
      let view = renderMFPV({ multiFilePatch });
      await view.ready();
      assert.lengthOf(symlinkMetas(view), 0);
    });

    it('describes a changed symlink, with an action to stage it', async () => {
      let view = renderMFPV({
        multiFilePatch: withFiles(
          { mode: '120000', symlink: '/old.txt' },
          { mode: '120000', symlink: '/new.txt' }
        ),
        stagingStatus: 'unstaged'
      });
      await view.ready();
      let block = view.meta('Symlink changed')!;
      let button = block.querySelector('.github-FilePatchView-metaControls button')!;
      assert.isTrue(button.classList.contains('icon-move-down'));
      assert.strictEqual(button.textContent, 'Stage Symlink Change');
      assert.strictEqual(details(block), 'Symlink changedfrom /old.txtto /new.txt.');
    });

    it('unstages a staged symlink change from its action', async () => {
      let toggleSymlinkChange = jasmine.createSpy('toggleSymlinkChange');
      let view = renderMFPV({
        multiFilePatch: withFiles(
          { mode: '120000', symlink: '/old.txt' },
          { mode: '120000', symlink: '/new.txt' }
        ),
        stagingStatus: 'staged',
        toggleSymlinkChange
      });
      await view.ready();
      let button = view.meta('Symlink changed')!.querySelector<HTMLButtonElement>('button.icon-move-up')!;
      assert.strictEqual(button.textContent, 'Unstage Symlink Change');
      button.click();
      assert.isTrue(toggleSymlinkChange.wasCalled);
    });

    it('describes a deleted symlink', async () => {
      let view = renderMFPV({
        multiFilePatch: withFiles({ mode: '120000', symlink: '/old.txt' }, null)
      });
      await view.ready();
      assert.strictEqual(details(view.meta('Symlink deleted')!), 'Symlinkto /old.txtdeleted.');
    });

    it('describes a created symlink', async () => {
      let view = renderMFPV({
        multiFilePatch: withFiles(null, { mode: '120000', symlink: '/new.txt' })
      });
      await view.ready();
      assert.strictEqual(details(view.meta('Symlink created')!), 'Symlinkto /new.txtcreated.');
    });
  });

  describe('an empty patch', () => {
    it('shows a message instead of an editor', async () => {
      let view = renderMFPV({ multiFilePatch: multiFilePatchBuilder().build().multiFilePatch });
      assert.isTrue(view.root().classList.contains('github-FilePatchView--blank'));
      let message = view.root().querySelector('.github-FilePatchView-message');
      assert.strictEqual(message?.textContent!.trim(), 'No changes to display');
      assert.isNull(view.root().querySelector('atom-text-editor'));
    });
  });

  describe('the large diff gate', () => {
    let gatedPatch = (status: typeof DEFERRED | typeof EXPANDED | typeof REMOVED) =>
      multiFilePatchBuilder()
        .addFilePatch((fp) => fp.renderStatus(status))
        .build().multiFilePatch;

    it('holds back a large diff, offering to load it', async () => {
      let view = renderMFPV({ multiFilePatch: gatedPatch(DEFERRED) });
      await view.ready();
      let messages = view.inBlocks('.github-FilePatchView-controlBlock .github-FilePatchView-message, .github-FilePatchView-message');
      assert.match(messages[0].textContent!, /Large diffs are collapsed by default for performance reasons\./);
      assert.lengthOf(view.inBlocks('.github-FilePatchView-showDiffButton'), 1);
      assert.lengthOf(view.inBlocks('.github-HunkHeaderView'), 0);
    });

    it('loads the diff when asked', async () => {
      let multiFilePatch = gatedPatch(DEFERRED);
      let view = renderMFPV({ multiFilePatch });
      await view.ready();
      let expand = spyOn(multiFilePatch, 'expandFilePatch').andCallThrough();
      view.inBlocks<HTMLButtonElement>('.github-FilePatchView-showDiffButton')[0].click();
      assert.equal(expand.callCount, 1);
      await waitForCondition(() => view.inBlocks('.github-FilePatchView-showDiffButton').length === 0);
    });

    // A held-back diff has no added or deleted lines, so their marker layers
    // start out empty; loading it fills them, and they need decorating then.
    it('decorates added and deleted lines once the diff is loaded', async () => {
      let multiFilePatch = multiFilePatchBuilder()
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('large'));
          fp.renderStatus(DEFERRED);
          fp.addHunk((h) => h.oldRow(1).unchanged('0000').added('0001').deleted('0002').unchanged('0003'));
        })
        .build().multiFilePatch;
      let view = renderMFPV({ multiFilePatch });
      await view.ready();
      let decoratedRows = (cls: string) => decoratedScreenRows(view.editor(), { type: 'line', class: cls });
      assert.strictEqual(multiFilePatch.getAdditionLayer().getMarkerCount(), 0);

      view.inBlocks<HTMLButtonElement>('.github-FilePatchView-showDiffButton')[0].click();
      assert.isAbove(multiFilePatch.getAdditionLayer().getMarkerCount(), 0, 'addition markers after loading');

      await waitForCondition(
        () => decoratedRows('github-FilePatchView-line--added').length > 0,
        'added lines decorated'
      );
      await waitForCondition(
        () => decoratedRows('github-FilePatchView-line--deleted').length > 0,
        'deleted lines decorated'
      );
    });

    it('shows an ordinary diff without a gate', async () => {
      let view = renderMFPV({ multiFilePatch: gatedPatch(EXPANDED) });
      await view.ready();
      assert.lengthOf(view.inBlocks('.github-FilePatchView-showDiffButton'), 0);
    });

    it('explains when a diff is too large to load at all', async () => {
      let view = renderMFPV({ multiFilePatch: gatedPatch(REMOVED) });
      await view.ready();
      let messages = view.inBlocks('.github-FilePatchView-message').map((m) => m.textContent!);
      assert.isTrue(messages.some((t) => t.includes('This diff is too large to load at all.')));
      assert.lengthOf(view.inBlocks('.github-FilePatchView-showDiffButton'), 0);
      assert.lengthOf(view.inBlocks('.github-HunkHeaderView'), 0);
    });
  });

  describe('review comments', () => {
    // An issue or PR detail item, with the props it needs to place comments.
    const ISSUEISH_PROPS: Partial<MultiFilePatchViewProps> = {
      itemType: 'IssueishDetailItem',
      endpoint: getEndpoint('github.com'),
      owner: 'owner',
      repo: 'repo',
      number: 1,
      workdirPath: '/not/real'
    };

    let thread = (id: string, ...comments: Array<[string, number | null]>): ReviewCommentThread =>
      ({
        thread: { id },
        comments: comments.map(([path, position]) => ({ path, position }))
      }) as ReviewCommentThread;

    /** The comment gutter's decorations, as [row, isSelected], by row. */
    let commentDecorations = (view: ReturnType<typeof renderMFPV>) =>
      view
        .editor()
        .getDecorations({ type: 'gutter', gutterName: COMMENT_ICON_GUTTER })
        .map((d) => [
          d.getMarker().getBufferRange().start.row,
          String(d.getProperties().class).includes('github-FilePatchView-line--selected')
        ])
        .sort(([a], [b]) => (a as number) - (b as number));

    let twoFilePatch = () =>
      multiFilePatchBuilder()
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('file0.txt'));
          fp.addHunk((h) => h.unchanged('0', '1', '2').added('3').unchanged('4', '5'));
        })
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('file1.txt'));
          fp.addHunk((h) => h.unchanged('6').deleted('7', '8').unchanged('9'));
        })
        .build().multiFilePatch;

    it('marks the row of each review thread, using its first comment', async () => {
      let view = renderMFPV({
        ...ISSUEISH_PROPS,
        multiFilePatch: twoFilePatch(),
        reviewCommentsLoading: false,
        reviewCommentThreads: [
          thread('thread0', ['file0.txt', 1]),
          thread('thread1', ['file1.txt', 2], ['ignored', 999], ['file1.txt', 0]),
          thread('thread2', ['file0.txt', 4], ['file0.txt', 4])
        ]
      });
      await view.ready();
      view.setProps({ selectedRows: new Set([7]), selectionMode: 'line' });

      await waitForCondition(() => commentDecorations(view).length === 3);
      assert.deepEqual(commentDecorations(view), [
        [0, false],
        [3, false],
        [7, true]
      ]);
    });

    it('waits until the threads have loaded', async () => {
      let view = renderMFPV({
        ...ISSUEISH_PROPS,
        multiFilePatch: twoFilePatch(),
        reviewCommentsLoading: true,
        reviewCommentThreads: [thread('thread0', ['file0.txt', 1])]
      });
      await view.ready();
      assert.lengthOf(commentDecorations(view), 0);
    });

    // Port change: the original also logged a console error for these.
    it('skips threads with an unknown path or an out-of-range position', async () => {
      let multiFilePatch = multiFilePatchBuilder()
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('file.txt'));
          fp.addHunk((h) => h.unchanged('0').added('1').unchanged('2'));
        })
        .build().multiFilePatch;
      let view = renderMFPV({
        ...ISSUEISH_PROPS,
        multiFilePatch,
        reviewCommentsLoading: false,
        reviewCommentThreads: [
          thread('bad-path', ['bad-path.txt', 1]),
          thread('bad-position', ['file.txt', 100])
        ]
      });
      await view.ready();
      assert.lengthOf(commentDecorations(view), 0);
    });
  });

  describe('initial selection', () => {
    let selectedRanges = (view: ReturnType<typeof renderMFPV>) =>
      view.editor().getSelectedBufferRanges().map((r) => r.serialize());

    it('selects the origin of an empty file patch', async () => {
      let multiFilePatch = multiFilePatchBuilder().addFilePatch((fp) => fp.empty()).build().multiFilePatch;
      let view = renderMFPV({ multiFilePatch });
      await view.ready();
      assert.deepEqual(selectedRanges(view), [[[0, 0], [0, 0]]]);
    });

    it('selects the first hunk of a populated patch', async () => {
      let multiFilePatch = multiFilePatchBuilder()
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('file-0'));
          fp.addHunk((h) => h.unchanged('0').added('1', '2').deleted('3').unchanged('4'));
          fp.addHunk((h) => h.added('5', '6'));
        })
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('file-1'));
          fp.addHunk((h) => h.deleted('7', '8', '9'));
        })
        .build().multiFilePatch;
      let view = renderMFPV({ multiFilePatch });
      await view.ready();
      await waitForCondition(() => JSON.stringify(selectedRanges(view)) === JSON.stringify([[[0, 0], [4, 1]]]));
    });
  });

  describe('when a new patch arrives', () => {
    /**
     * Renders with patch-update hooks, settles the initial selection, then
     * applies `selectedRows` and `selectionMode`. Returns `update`, which
     * delivers a new patch the way the controller does.
     */
    let renderForUpdates = async (
      multiFilePatch: ReturnType<typeof buildDefaultPatch>,
      selectedRows: number[],
      selectionMode: 'line' | 'hunk'
    ) => {
      let willUpdate = () => {};
      let didUpdate = (_mfp: ReturnType<typeof buildDefaultPatch>) => {};
      let view = renderMFPV({
        multiFilePatch,
        onWillUpdatePatch: (cb) => {
          willUpdate = cb as typeof willUpdate;
          return { dispose() {} };
        },
        onDidUpdatePatch: (cb) => {
          didUpdate = cb as typeof didUpdate;
          return { dispose() {} };
        }
      });
      await view.ready();
      view.setProps({ selectedRows: new Set(selectedRows), selectionMode });
      view.selectedRowsChanged.reset();
      let update = (next: ReturnType<typeof buildDefaultPatch>) => {
        willUpdate();
        view.setProps({ multiFilePatch: next });
        didUpdate(next);
      };
      return { view, update };
    };
    let lastReport = (view: ReturnType<typeof renderMFPV>) => {
      let [rows, mode] = view.selectedRowsChanged.mostRecentCall.args;
      return [[...rows].sort((a: number, b: number) => a - b), mode];
    };
    let selectedRanges = (view: ReturnType<typeof renderMFPV>) =>
      view.editor().getSelectedBufferRanges().map((r) => r.serialize());

    it('keeps the selection index in line selection mode', async () => {
      let { view, update } = await renderForUpdates(buildDefaultPatch(), [2], 'line');
      update(
        multiFilePatchBuilder()
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('path.txt'));
            fp.addHunk((h) => {
              h.oldRow(5);
              h.unchanged('0000').added('0001').unchanged('0002').deleted('0003').unchanged('0004');
            });
          })
          .build().multiFilePatch
      );

      assert.deepEqual(lastReport(view), [[3], 'line']);
      assert.deepEqual(selectedRanges(view), [[[3, 0], [3, 4]]]);

      // Unrelated prop changes don't report a new selection.
      view.selectedRowsChanged.reset();
      view.setProps({ isPartiallyStaged: true });
      assert.isFalse(view.selectedRowsChanged.wasCalled);
    });

    it('selects the next whole hunk in hunk selection mode', async () => {
      let hunks: Array<[number, (h: import('../builder/patch').HunkBuilder) => unknown]> = [
        [10, (h) => h.unchanged('0000').added('0001').unchanged('0002').deleted('0003').unchanged('0004')],
        [20, (h) => h.unchanged('0005').added('0006').added('0007').deleted('0008').unchanged('0009')],
        [30, (h) => h.unchanged('0010').added('0011').deleted('0012').unchanged('0013')],
        [40, (h) => h.unchanged('0014').deleted('0015').unchanged('0016').added('0017').unchanged('0018')]
      ];
      let patchOf = (indexes: number[]) =>
        multiFilePatchBuilder()
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('path.txt'));
            for (let i of indexes) {
              let [oldRow, body] = hunks[i];
              fp.addHunk((h) => {
                h.oldRow(oldRow);
                body(h);
              });
            }
          })
          .build().multiFilePatch;

      let { view, update } = await renderForUpdates(patchOf([0, 1, 2, 3]), [6, 7, 8], 'hunk');
      update(patchOf([0, 2, 3]));

      assert.deepEqual(lastReport(view), [[6, 7], 'hunk']);
      assert.deepEqual(selectedRanges(view), [[[5, 0], [8, 4]]]);
    });

    it('moves to the first change in the next file when the last line of a file is staged', async () => {
      let twoFiles = (firstFileStillChanged: boolean) =>
        multiFilePatchBuilder()
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('path.txt'));
            fp.addHunk((h) => {
              h.oldRow(5);
              h.unchanged('0000').added('0001').unchanged('0002');
              if (firstFileStillChanged) h.deleted('0003');
              else h.unchanged('0003');
              h.unchanged('0004');
            });
          })
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('another-path.txt'));
            fp.addHunk((h) => {
              h.oldRow(5);
              h.unchanged('0000').added('0001').unchanged('0002').deleted('0003').unchanged('0004');
            });
          })
          .build().multiFilePatch;

      let { view, update } = await renderForUpdates(twoFiles(true), [3], 'line');
      update(twoFiles(false));

      assert.equal(view.selectedRowsChanged.callCount, 1);
      assert.deepEqual(lastReport(view), [[6], 'line']);
      assert.deepEqual(selectedRanges(view), [[[6, 0], [6, 4]]]);
    });
  });

  it('removes its mouseup listener when it is unmounted', async () => {
    let add = spyOn(window, 'addEventListener').andCallThrough();
    let remove = spyOn(window, 'removeEventListener').andCallThrough();
    let view = renderMFPV();
    await view.ready();
    let mouseupCalls = add.argsForCall.filter(([type]) => type === 'mouseup');
    assert.lengthOf(mouseupCalls, 1);
    let handler = mouseupCalls[0][1];

    view.unmount();

    assert.isTrue(calledWith(remove, 'mouseup', handler));
  });


  describe('hunk headers', () => {
    /** The header element for each hunk, in buffer order. */
    let hunkHeaders = (view: ReturnType<typeof renderMFPV>) =>
      view
        .blockDecorations()
        .filter((d) => (d.getProperties().item as HTMLElement).querySelector('.github-HunkHeaderView'))
        .sort(
          (a, b) => a.getMarker().getBufferRange().start.row - b.getMarker().getBufferRange().start.row
        )
        .map((d) => (d.getProperties().item as HTMLElement).querySelector<HTMLElement>('.github-HunkHeaderView')!);
    /** The button's own text, without its keystroke annotation. */
    let ownText = (el: Element) =>
      Array.from(el.childNodes)
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent)
        .join('')
        .trim();
    let toggleLabels = (view: ReturnType<typeof renderMFPV>) =>
      hunkHeaders(view).map((h) => ownText(h.querySelector('.github-HunkHeaderView-stageButton')!));
    let discardLabels = (view: ReturnType<typeof renderMFPV>) =>
      hunkHeaders(view).map((h) => {
        let button = h.querySelector<HTMLElement>('.github-HunkHeaderView-discardButton')!;
        return atom.tooltips.findTooltips(button)[0]?.options.title;
      });
    let select = (view: ReturnType<typeof renderMFPV>, rows: number[], mode: 'line' | 'hunk') =>
      view.setProps({ selectedRows: new Set(rows), selectionMode: mode });

    it('renders one for each hunk', async () => {
      let multiFilePatch = multiFilePatchBuilder()
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('path.txt'));
          fp.addHunk((h) => h.oldRow(1).unchanged('0000').added('0001').unchanged('0002'));
          fp.addHunk((h) => h.oldRow(10).unchanged('0003').deleted('0004').unchanged('0005'));
        })
        .build().multiFilePatch;
      let view = renderMFPV({ multiFilePatch });
      await view.ready();
      let titles = hunkHeaders(view).map((h) => h.querySelector('.github-HunkHeaderView-title')!.textContent!.trim());
      let hunks = multiFilePatch.getFilePatches()[0].getHunks();
      assert.deepEqual(titles, hunks.map((h) => `${h.getHeader().trim()} ${h.getSectionHeading().trim()}`.trim()));
    });

    it('pluralizes the toggle and discard labels', async () => {
      let view = renderMFPV();
      await view.ready();

      select(view, [2], 'line');
      assert.deepEqual(toggleLabels(view), ['Stage Selected Line', 'Stage Hunk']);
      assert.deepEqual(discardLabels(view), ['Discard Selected Line', 'Discard Hunk']);

      select(view, [1, 2, 3], 'line');
      assert.deepEqual(toggleLabels(view), ['Stage Selected Lines', 'Stage Hunk']);
      assert.deepEqual(discardLabels(view), ['Discard Selected Lines', 'Discard Hunk']);

      select(view, [1, 2, 3], 'hunk');
      assert.deepEqual(toggleLabels(view), ['Stage Hunk', 'Stage Hunk']);
      assert.deepEqual(discardLabels(view), ['Discard Hunk', 'Discard Hunk']);

      select(view, [1, 2, 3, 6, 7], 'hunk');
      assert.deepEqual(toggleLabels(view), ['Stage Hunks', 'Stage Hunks']);
      assert.deepEqual(discardLabels(view), ['Discard Hunks', 'Discard Hunks']);
    });

    it('uses the staging verb that matches the staging status', async () => {
      let view = renderMFPV({ stagingStatus: 'unstaged' });
      await view.ready();
      select(view, [2], 'line');
      assert.deepEqual(toggleLabels(view), ['Stage Selected Line', 'Stage Hunk']);
      view.setProps({ stagingStatus: 'staged' });
      assert.deepEqual(toggleLabels(view), ['Unstage Selected Line', 'Unstage Hunk']);
    });

    it('uses the noun that matches the selection mode', async () => {
      let view = renderMFPV();
      await view.ready();
      select(view, [1, 2, 3], 'line');
      assert.deepEqual(toggleLabels(view), ['Stage Selected Lines', 'Stage Hunk']);
      select(view, [1, 2, 3], 'hunk');
      assert.deepEqual(toggleLabels(view), ['Stage Hunk', 'Stage Hunk']);
    });

    it('selects its hunk on mousedown', async () => {
      let multiFilePatch = multiFilePatchBuilder()
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('path.txt'));
          fp.addHunk((h) => h.oldRow(1).unchanged('0000').added('0001').unchanged('0002'));
          fp.addHunk((h) => h.oldRow(10).unchanged('0003').deleted('0004').unchanged('0005'));
        })
        .build().multiFilePatch;
      let view = renderMFPV({ multiFilePatch });
      await view.ready();
      select(view, [], 'line');
      view.selectedRowsChanged.reset();

      hunkHeaders(view)[1].dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 }));

      let [rows, mode] = view.selectedRowsChanged.mostRecentCall.args;
      assert.deepEqual([...rows], [4]);
      assert.strictEqual(mode, 'hunk');
    });

    describe('their buttons', () => {
      let clickIn = (view: ReturnType<typeof renderMFPV>, index: number, selector: string) =>
        hunkHeaders(view)[index].querySelector<HTMLButtonElement>(selector)!.click();
      let lastCallOf = (spy: jasmine.Spy) => {
        let [rows, mode] = spy.mostRecentCall.args;
        return [[...rows].sort((a: number, b: number) => a - b), mode];
      };

      it('stage the selected lines in a hunk that contains them', async () => {
        let toggleRows = jasmine.createSpy('toggleRows');
        let view = renderMFPV({ toggleRows });
        await view.ready();
        select(view, [2], 'line');
        clickIn(view, 0, '.github-HunkHeaderView-stageButton');
        assert.deepEqual(lastCallOf(toggleRows), [[2], 'line']);
      });

      it('stage a whole hunk that does not contain the selection', async () => {
        let toggleRows = jasmine.createSpy('toggleRows');
        let view = renderMFPV({ toggleRows });
        await view.ready();
        select(view, [2], 'line');
        clickIn(view, 1, '.github-HunkHeaderView-stageButton');
        assert.deepEqual(lastCallOf(toggleRows), [[6, 7], 'hunk']);
      });

      it('discard the selected lines in a hunk that contains them', async () => {
        let discardRows = jasmine.createSpy('discardRows');
        let view = renderMFPV({ discardRows });
        await view.ready();
        select(view, [2], 'line');
        clickIn(view, 0, '.github-HunkHeaderView-discardButton');
        assert.deepEqual(lastCallOf(discardRows), [[2], 'line']);
      });

      it('discard a whole hunk that does not contain the selection', async () => {
        let discardRows = jasmine.createSpy('discardRows');
        let view = renderMFPV({ discardRows });
        await view.ready();
        select(view, [2], 'line');
        clickIn(view, 1, '.github-HunkHeaderView-discardButton');
        assert.deepEqual(lastCallOf(discardRows), [[6, 7], 'hunk']);
      });
    });
  });

  describe('gutters', () => {
    let view: ReturnType<typeof renderMFPV>;
    let editor: TextEditor;

    beforeEach(async () => {
      view = renderMFPV();
      await view.ready();
      editor = view.editor();
    });

    let gutter = (name: string) => editor.gutterWithName(name) as unknown as {
      labelFn(info: { bufferRow: number; softWrapped: boolean }): string;
      onMouseDown(info: { bufferRow: number; domEvent: Partial<MouseEvent> }): void;
      onMouseMove(info: { bufferRow: number; domEvent: Partial<MouseEvent> }): void;
    };
    let label = (name: string, bufferRow: number, softWrapped = false) =>
      gutter(name).labelFn({ bufferRow, softWrapped });
    let down = (bufferRow: number, domEvent: Partial<MouseEvent> = {}) =>
      gutter('old-line-numbers').onMouseDown({ bufferRow, domEvent: { button: 0, ...domEvent } });
    let move = (bufferRow: number) =>
      gutter('old-line-numbers').onMouseMove({ bufferRow, domEvent: { button: 0 } });
    let up = () => window.dispatchEvent(new MouseEvent('mouseup'));
    let ranges = () => editor.getSelectedBufferRanges().map((r) => r.serialize());
    const NBSP = ' ';

    it('labels rows with their old line numbers', () => {
      assert.strictEqual(label('old-line-numbers', 5), `${NBSP}8`);
      assert.strictEqual(label('old-line-numbers', 6), `${NBSP}${NBSP}`);
      assert.strictEqual(label('old-line-numbers', 6, true), `${NBSP}${NBSP}`);
      assert.strictEqual(label('old-line-numbers', 7), `${NBSP}9`);
      assert.strictEqual(label('old-line-numbers', 8), '10');
      assert.strictEqual(label('old-line-numbers', 8, true), `${NBSP}•`);
      assert.strictEqual(label('old-line-numbers', 999), `${NBSP}${NBSP}`);
    });

    // pulsar-edit/github#18: Pulsar sizes these gutters for the patch editor's
    // own line count, so the stylesheet sizes them for the widest label using
    // this property instead.
    it('exposes the widest line number’s digit count for sizing the gutters', async () => {
      let digits = (v: ReturnType<typeof renderMFPV>) =>
        v.container.querySelector<HTMLElement>('.github-FilePatchView-container')!
          .style.getPropertyValue('--github-line-number-digits');
      assert.strictEqual(digits(view), '2');

      let bigPatch = multiFilePatchBuilder()
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('big.txt'));
          fp.addHunk((h) => {
            h.oldRow(123456);
            h.unchanged('0000').added('0001').deleted('0002').unchanged('0003');
          });
        })
        .build().multiFilePatch;
      view.setProps({ multiFilePatch: bigPatch });
      await waitForCondition(() => digits(view) === '6', 'six digits');
      assert.lengthOf(label('old-line-numbers', 0), 6);
    });

    it('labels rows with their new line numbers', () => {
      assert.strictEqual(label('new-line-numbers', 5), `${NBSP}9`);
      assert.strictEqual(label('new-line-numbers', 6), '10');
      assert.strictEqual(label('new-line-numbers', 6, true), `${NBSP}•`);
      assert.strictEqual(label('new-line-numbers', 7), `${NBSP}${NBSP}`);
      assert.strictEqual(label('new-line-numbers', 7, true), `${NBSP}${NBSP}`);
      assert.strictEqual(label('new-line-numbers', 8), '11');
      assert.strictEqual(label('new-line-numbers', 999), `${NBSP}${NBSP}`);
    });

    it('shows a diff icon gutter when the setting is on', async () => {
      atom.config.set(configKey('showDiffIconGutter'), true);
      await waitForCondition(() => !!editor.gutterWithName('diff-icons'), 'the diff icon gutter');
      await waitForCondition(
        () => decoratedScreenRows(editor, { type: 'line-number', gutterName: 'diff-icons' }).length > 0,
        'diff icon decorations'
      );

      atom.config.set(configKey('showDiffIconGutter'), false);
      await waitForCondition(() => !editor.gutterWithName('diff-icons'), 'the gutter to go away');
    });

    it('selects a single line on click', () => {
      down(2);
      assert.deepEqual(ranges(), [[[2, 0], [2, 4]]]);
    });

    it('switches to line selection mode on click', () => {
      view.setProps({ selectionMode: 'hunk' });
      down(2);
      let [rows, mode] = view.selectedRowsChanged.mostRecentCall.args;
      assert.deepEqual([...rows], [2]);
      assert.strictEqual(mode, 'line');
    });

    it('ignores clicks other than the main button', () => {
      let before = ranges();
      down(2, { button: 1 });
      assert.deepEqual(ranges(), before);
    });

    if (process.platform !== 'win32') {
      it('ignores ctrl-clicks, which open the context menu', () => {
        let before = ranges();
        down(2, { ctrlKey: true });
        assert.deepEqual(ranges(), before);
      });
    }

    it('selects a range of lines with click and drag', () => {
      down(2);
      assert.deepEqual(ranges(), [[[2, 0], [2, 4]]]);
      move(2);
      assert.deepEqual(ranges(), [[[2, 0], [2, 4]]]);
      move(3);
      assert.deepEqual(ranges(), [[[2, 0], [3, 4]]]);
      move(3);
      assert.deepEqual(ranges(), [[[2, 0], [3, 4]]]);
      move(4);
      assert.deepEqual(ranges(), [[[2, 0], [4, 4]]]);
      up();
      assert.deepEqual(ranges(), [[[2, 0], [4, 4]]]);
      move(5);
      // Unchanged after mouseup.
      assert.deepEqual(ranges(), [[[2, 0], [4, 4]]]);
    });

    describe('shift-click', () => {
      it('selects a range of lines', () => {
        down(2);
        up();
        down(4, { shiftKey: true });
        up();
        assert.deepEqual(ranges(), [[[2, 0], [4, 4]]]);
      });

      it("extends from the range's beginning when the selection is reversed", () => {
        editor.setSelectedBufferRange([[4, 4], [2, 0]], { reversed: true });
        down(6, { shiftKey: true });
        assert.isFalse(editor.getLastSelection().isReversed());
        assert.deepEqual(editor.getLastSelection().getBufferRange().serialize(), [[2, 0], [6, 4]]);
      });

      it('reverses the selection when extending to a line before it', () => {
        editor.setSelectedBufferRange([[3, 0], [4, 4]]);
        down(1, { shiftKey: true });
        assert.isTrue(editor.getLastSelection().isReversed());
        assert.deepEqual(editor.getLastSelection().getBufferRange().serialize(), [[1, 0], [4, 4]]);
      });
    });

    describe('ctrl- or cmd-click', () => {
      beforeEach(() => {
        down(2);
        down(5, { shiftKey: true });
        up();
        // [[2, 0], [5, 4]]
      });
      let toggle = (row: number) => down(row, { metaKey: true });

      it('deselects a line at the start of the selection', () => {
        toggle(2);
        assert.deepEqual(ranges(), [[[3, 0], [5, 4]]]);
      });

      it('deselects a line inside the selection', () => {
        toggle(3);
        assert.deepEqual(ranges(), [
          [[2, 0], [2, 4]],
          [[4, 0], [5, 4]]
        ]);
      });

      it('deselects a line at the end of the selection', () => {
        toggle(5);
        assert.deepEqual(ranges(), [[[2, 0], [4, 4]]]);
      });

      it('adds a line outside the selection', () => {
        toggle(8);
        assert.deepEqual(ranges(), [
          [[2, 0], [5, 4]],
          [[8, 0], [8, 4]]
        ]);
      });

      it('removes a selection of a single line', () => {
        toggle(7);
        up();
        assert.deepEqual(ranges(), [
          [[2, 0], [5, 4]],
          [[7, 0], [7, 4]]
        ]);
        toggle(7);
        assert.deepEqual(ranges(), [[[2, 0], [5, 4]]]);
      });

      it('keeps the only selection', () => {
        down(7);
        up();
        assert.deepEqual(ranges(), [[[7, 0], [7, 4]]]);
        toggle(7);
        assert.deepEqual(ranges(), [[[7, 0], [7, 4]]]);
      });
    });

    it('does nothing on a click without a buffer row', () => {
      let before = ranges();
      down(NaN);
      assert.deepEqual(ranges(), before);
      down(undefined as unknown as number);
      assert.deepEqual(ranges(), before);
    });
  });

  describe('line decorations', () => {
    let view: ReturnType<typeof renderMFPV>;
    let multiFilePatch: ReturnType<typeof buildDefaultPatch>;

    beforeEach(async () => {
      multiFilePatch = multiFilePatchBuilder()
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('path.txt'));
          fp.addHunk((h) => {
            h.oldRow(1);
            h.unchanged('0000').added('0001', '0002').deleted('0003').added('0004').added('0005').unchanged('0006');
          });
          fp.addHunk((h) => {
            h.oldRow(10);
            h.unchanged('0007').deleted('0008', '0009', '0010').unchanged('0011').added('0012', '0013', '0014').deleted('0015').unchanged('0016').noNewline();
          });
        })
        .build().multiFilePatch;
      view = renderMFPV({ multiFilePatch });
      await view.ready();
    });

    /** Rows with a line decoration of class `cls`, sorted. */
    let decoratedRows = (cls: string) => decoratedScreenRows(view.editor(), { type: 'line', class: cls });
    let layerRows = (layer: { getMarkers(): Array<{ getRange(): { start: { row: number }; end: { row: number } } }> }) =>
      layer
        .getMarkers()
        .flatMap((m) => {
          let r = m.getRange();
          return Array.from({ length: r.end.row - r.start.row + 1 }, (_, i) => r.start.row + i);
        })
        .sort((a, b) => a - b);

    it('decorates added lines', async () => {
      await waitForCondition(() => decoratedRows('github-FilePatchView-line--added').length > 0);
      assert.deepEqual(decoratedRows('github-FilePatchView-line--added'), layerRows(multiFilePatch.getAdditionLayer()));
    });

    it('decorates deleted lines', async () => {
      await waitForCondition(() => decoratedRows('github-FilePatchView-line--deleted').length > 0);
      assert.deepEqual(decoratedRows('github-FilePatchView-line--deleted'), layerRows(multiFilePatch.getDeletionLayer()));
    });

    it('decorates the no-newline line', async () => {
      await waitForCondition(() => decoratedRows('github-FilePatchView-line--nonewline').length > 0);
      assert.deepEqual(decoratedRows('github-FilePatchView-line--nonewline'), layerRows(multiFilePatch.getNoNewlineLayer()));
    });
  });

  describe('selection change notifications', () => {
    let view: ReturnType<typeof renderMFPV>;
    let editor: TextEditor;

    beforeEach(async () => {
      let multiFilePatch = multiFilePatchBuilder()
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('0'));
          fp.addHunk((h) => h.oldRow(1).unchanged('0').added('1', '2').deleted('3').unchanged('4'));
          fp.addHunk((h) => h.oldRow(10).unchanged('5').added('6', '7').deleted('8').unchanged('9'));
        })
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('1'));
          fp.addHunk((h) => h.oldRow(1).unchanged('10').added('11', '12').deleted('13').unchanged('14'));
          fp.addHunk((h) => h.oldRow(10).unchanged('15').added('16', '17').deleted('18').unchanged('19'));
        })
        .build().multiFilePatch;
      view = renderMFPV({ multiFilePatch });
      await view.ready();
      editor = view.editor();
      view.selectedRowsChanged.reset();
    });

    let last = () => {
      let [rows, mode, multiple] = view.selectedRowsChanged.mostRecentCall.args;
      return [[...rows].sort((a: number, b: number) => a - b), mode, multiple];
    };

    // The original's spec expected 'hunk' here only because its harness never
    // re-rendered, so the initial selection's pending mode never cleared. With
    // a controller re-rendering after each report (as here), a later
    // selection change reports line mode, in the original and the port alike.
    it('reports changes to the selected rows', () => {
      editor.setSelectedBufferRange([[5, 1], [6, 2]]);
      assert.deepEqual(last(), [[6], 'line', false]);

      view.selectedRowsChanged.reset();
      editor.setSelectedBufferRange([[5, 0], [6, 3]]); // Same rows.
      assert.isFalse(view.selectedRowsChanged.wasCalled);

      editor.setSelectedBufferRange([[4, 0], [6, 3]]); // A different start row.
      assert.deepEqual(last(), [[6], 'line', false]);

      view.selectedRowsChanged.reset();
      editor.setSelectedBufferRange([[4, 0], [7, 3]]); // A different end row.
      assert.deepEqual(last(), [[6, 7], 'line', false]);
    });

    it('reports when cursors span more than one file', () => {
      editor.setSelectedBufferRanges([
        [[5, 0], [5, 0]],
        [[16, 0], [16, 0]]
      ]);
      assert.deepEqual(last(), [[16], 'line', true]);
    });
  });


  describe('commands', () => {
    let dispatch = (view: ReturnType<typeof renderMFPV>, command: string) =>
      atom.commands.dispatch(view.root(), command);
    let tenLineHunk = (fp: import('../builder/patch').FilePatchBuilder, text: string) =>
      fp.addHunk((h) => {
        for (let i = 0; i < 10; i++) h.added(text);
      });
    let calledFor = (spy: jasmine.Spy, target: unknown) =>
      spy.argsForCall.some(([arg]) => arg === target);

    it('toggles the mode changes of the selected files', async () => {
      let multiFilePatch = multiFilePatchBuilder()
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('f0'));
          tenLineHunk(fp, 'xxxxx');
        })
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('f1'));
          fp.setNewFile((f) => f.path('f1').executable());
          tenLineHunk(fp, 'xxxxx');
        })
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('f2'));
          tenLineHunk(fp, 'xxxxx');
        })
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('f3').executable());
          fp.setNewFile((f) => f.path('f3'));
          tenLineHunk(fp, 'xxxxx');
        })
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('f4').executable());
          tenLineHunk(fp, 'xxxxx');
        })
        .build().multiFilePatch;
      let toggleModeChange = jasmine.createSpy('toggleModeChange');
      let view = renderMFPV({ toggleModeChange, multiFilePatch });
      await view.ready();
      view.editor().setSelectedBufferRanges([
        [[5, 0], [5, 2]],
        [[37, 0], [42, 0]]
      ]);

      dispatch(view, commandName('stage-file-mode-change'));

      let [fp0, fp1, fp2, fp3, fp4] = multiFilePatch.getFilePatches();
      assert.deepEqual(
        [fp0, fp1, fp2, fp3, fp4].map((fp) => calledFor(toggleModeChange, fp)),
        [false, false, false, true, false]
      );
    });

    it('toggles the symlink changes of the selected files', async () => {
      let multiFilePatch = multiFilePatchBuilder()
        .addFilePatch((fp) => {
          fp.status('deleted');
          fp.setOldFile((f) => f.path('f0').symlinkTo('elsewhere'));
          fp.nullNewFile();
        })
        .addFilePatch((fp) => {
          fp.status('added');
          fp.nullOldFile();
          fp.setNewFile((f) => f.path('f0'));
          tenLineHunk(fp, 'zzzzz');
        })
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('f1'));
          tenLineHunk(fp, 'zzzzz');
        })
        .addFilePatch((fp) => {
          fp.status('deleted');
          fp.setOldFile((f) => f.path('f2').symlinkTo('somewhere'));
          fp.nullNewFile();
        })
        .addFilePatch((fp) => {
          fp.status('added');
          fp.nullOldFile();
          fp.setNewFile((f) => f.path('f2'));
          tenLineHunk(fp, 'zzzzz');
        })
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('f3'));
          tenLineHunk(fp, 'zzzzz');
        })
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('f4').executable());
          tenLineHunk(fp, 'zzzzz');
        })
        .build().multiFilePatch;
      let toggleSymlinkChange = jasmine.createSpy('toggleSymlinkChange');
      let view = renderMFPV({ toggleSymlinkChange, multiFilePatch });
      await view.ready();
      view.editor().setSelectedBufferRanges([
        [[0, 0], [2, 2]],
        [[5, 1], [6, 2]],
        [[37, 0], [37, 0]]
      ]);

      dispatch(view, commandName('stage-symlink-change'));

      let patches = multiFilePatch.getFilePatches().slice(0, 5);
      assert.deepEqual(
        patches.map((fp) => calledFor(toggleSymlinkChange, fp)),
        [true, false, false, false, false]
      );
    });

    it('offers mode and symlink commands that match the staging status', async () => {
      let multiFilePatch = multiFilePatchBuilder()
        .addFilePatch((fp) => {
          fp.status('deleted');
          fp.setOldFile((f) => f.path('f0').symlinkTo('elsewhere'));
          fp.nullNewFile();
        })
        .addFilePatch((fp) => {
          fp.status('added');
          fp.nullOldFile();
          fp.setNewFile((f) => f.path('f0'));
          fp.addHunk((h) => h.added('0'));
        })
        .addFilePatch((fp) => {
          fp.setOldFile((f) => f.path('f1'));
          fp.setNewFile((f) => f.path('f1').executable());
          fp.addHunk((h) => h.added('0'));
        })
        .build().multiFilePatch;
      let view = renderMFPV({ multiFilePatch, stagingStatus: 'unstaged' });
      await view.ready();
      let offered = () => {
        let names = new Set(atom.commands.findCommands({ target: view.root() }).map((c) => c.name));
        return ['stage-file-mode-change', 'stage-symlink-change', 'unstage-file-mode-change', 'unstage-symlink-change'].map(
          (name) => names.has(commandName(name))
        );
      };

      assert.deepEqual(offered(), [true, true, false, false]);
      view.setProps({ stagingStatus: 'staged' });
      assert.deepEqual(offered(), [false, false, true, true]);
    });

    it('stages or unstages the selection on core:confirm', async () => {
      let toggleRows = jasmine.createSpy('toggleRows');
      let view = renderMFPV({ toggleRows });
      await view.ready();
      dispatch(view, 'core:confirm');
      assert.isTrue(toggleRows.wasCalled);
    });

    it('undoes the last discard on core:undo', async () => {
      let undoLastDiscard = jasmine.createSpy('undoLastDiscard');
      let view = renderMFPV({ undoLastDiscard, hasUndoHistory: true, itemType: 'ChangedFileItem' });
      await view.ready();
      dispatch(view, 'core:undo');
      let [filePatch] = view.props.multiFilePatch.getFilePatches();
      assert.isTrue(calledWith(undoLastDiscard, filePatch));
    });

    it('does nothing on core:undo when there is no discard to undo', async () => {
      let undoLastDiscard = jasmine.createSpy('undoLastDiscard');
      let view = renderMFPV({ undoLastDiscard, hasUndoHistory: false });
      await view.ready();
      dispatch(view, 'core:undo');
      assert.isFalse(undoLastDiscard.wasCalled);
    });

    it('discards the selected rows', async () => {
      let discardRows = jasmine.createSpy('discardRows');
      let view = renderMFPV({ discardRows });
      await view.ready();
      view.setProps({ selectedRows: new Set([1, 2]), selectionMode: 'line' });

      dispatch(view, commandName('discard-selected-lines'));

      let [rows, mode] = discardRows.mostRecentCall.args;
      assert.deepEqual([...rows].sort(), [1, 2]);
      assert.strictEqual(mode, 'line');
    });

    describe('toggling the selection mode', () => {
      let lastReport = (view: ReturnType<typeof renderMFPV>) => {
        let [rows, mode] = view.selectedRowsChanged.mostRecentCall.args;
        return [[...rows].sort((a: number, b: number) => a - b), mode];
      };

      it('switches from line to hunk mode', async () => {
        let view = renderMFPV();
        await view.ready();
        view.editor().setSelectedBufferRanges([[[2, 0], [2, 0]]]);
        view.setProps({ selectedRows: new Set([2]), selectionMode: 'line' });
        view.selectedRowsChanged.reset();

        dispatch(view, commandName('toggle-patch-selection-mode'));

        assert.deepEqual(lastReport(view), [[1, 2, 3], 'hunk']);
      });

      it('switches from line to hunk mode when no changed rows are selected', async () => {
        let view = renderMFPV();
        await view.ready();
        view.editor().setSelectedBufferRanges([[[5, 0], [5, 2]]]);
        view.setProps({ selectedRows: new Set(), selectionMode: 'line' });
        view.selectedRowsChanged.reset();

        dispatch(view, commandName('toggle-patch-selection-mode'));

        assert.deepEqual(lastReport(view), [[6, 7], 'hunk']);
      });

      it('switches from hunk to line mode', async () => {
        let view = renderMFPV();
        await view.ready();
        view.editor().setSelectedBufferRanges([[[5, 0], [8, 4]]]);
        view.setProps({ selectedRows: new Set([6, 7]), selectionMode: 'hunk' });
        view.selectedRowsChanged.reset();

        dispatch(view, commandName('toggle-patch-selection-mode'));

        assert.deepEqual(lastReport(view), [[6], 'line']);
      });
    });

    it('surfaces focus to the Git tab', async () => {
      let surface = jasmine.createSpy('surface');
      let view = renderMFPV({ surface });
      await view.ready();
      dispatch(view, commandName('surface'));
      assert.isTrue(surface.wasCalled);
    });

    describe('hunk navigation', () => {
      let multiFilePatch: ReturnType<typeof buildDefaultPatch>;
      let view: ReturnType<typeof renderMFPV>;

      beforeEach(async () => {
        multiFilePatch = multiFilePatchBuilder()
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('path.txt'));
            fp.addHunk((h) => h.oldRow(4).unchanged('0000').added('0001').unchanged('0002'));
            fp.addHunk((h) => h.oldRow(10).unchanged('0003').deleted('0004').unchanged('0005'));
            fp.addHunk((h) => h.oldRow(20).unchanged('0006').added('0007').unchanged('0008'));
            fp.addHunk((h) => h.oldRow(30).unchanged('0009').added('0010').unchanged('0011'));
            fp.addHunk((h) => h.oldRow(40).unchanged('0012').deleted('0013', '0014').unchanged('0015'));
          })
          .build().multiFilePatch;
        view = renderMFPV({ multiFilePatch });
        await view.ready();
      });

      let start = (ranges: Array<[[number, number], [number, number]]>, rows: number[]) => {
        view.editor().setSelectedBufferRanges(ranges);
        view.setProps({ selectedRows: new Set(rows), selectionMode: 'hunk' });
        view.selectedRowsChanged.reset();
      };
      let lastReport = () => {
        let [rows, mode] = view.selectedRowsChanged.mostRecentCall.args;
        return [[...rows].sort((a: number, b: number) => a - b), mode];
      };
      let ranges = () => view.editor().getSelectedBufferRanges().map((r) => r.serialize());

      it('advances the selection to the next hunks', () => {
        start([[[0, 0], [2, 4]], [[6, 0], [8, 4]], [[9, 0], [11, 0]]], [1, 7, 10]);
        dispatch(view, commandName('select-next-hunk'));
        assert.deepEqual(lastReport(), [[4, 10, 13, 14], 'hunk']);
        assert.deepEqual(ranges(), [
          [[3, 0], [5, 4]],
          [[9, 0], [11, 4]],
          [[12, 0], [15, 4]]
        ]);
      });

      it('leaves a selected hunk at the end of the patch in place', () => {
        start([[[3, 0], [5, 4]], [[12, 0], [15, 4]]], [4, 13, 14]);
        dispatch(view, commandName('select-next-hunk'));
        assert.deepEqual(lastReport(), [[7, 13, 14], 'hunk']);
        assert.deepEqual(ranges(), [
          [[6, 0], [8, 4]],
          [[12, 0], [15, 4]]
        ]);
      });

      it('retreats the selection to the previous hunks', () => {
        start([[[3, 0], [5, 4]], [[9, 0], [11, 4]], [[12, 0], [15, 4]]], [4, 10, 13, 14]);
        dispatch(view, commandName('select-previous-hunk'));
        assert.deepEqual(lastReport(), [[1, 7, 10], 'hunk']);
        assert.deepEqual(ranges(), [
          [[0, 0], [2, 4]],
          [[6, 0], [8, 4]],
          [[9, 0], [11, 4]]
        ]);
      });

      it('leaves a selected hunk at the start of the patch in place', () => {
        start([[[0, 0], [2, 4]], [[12, 0], [15, 4]]], [4, 10, 13, 14]);
        dispatch(view, commandName('select-previous-hunk'));
        assert.deepEqual(lastReport(), [[1, 10], 'hunk']);
        assert.deepEqual(ranges(), [
          [[0, 0], [2, 4]],
          [[9, 0], [11, 4]]
        ]);
      });
    });

    describe('jump to file', () => {
      let multiFilePatch: ReturnType<typeof buildDefaultPatch>;
      let openFile: jasmine.Spy;
      let view: ReturnType<typeof renderMFPV>;

      beforeEach(async () => {
        multiFilePatch = multiFilePatchBuilder()
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('path.txt'));
            fp.addHunk((h) => h.oldRow(2).unchanged('0000').added('0001').unchanged('0002'));
            fp.addHunk((h) =>
              h.oldRow(10).unchanged('0003').added('0004', '0005').deleted('0006').unchanged('0007').added('0008').deleted('0009').unchanged('0010')
            );
          })
          .addFilePatch((fp) => {
            fp.setOldFile((f) => f.path('other.txt'));
            fp.addHunk((h) => h.oldRow(10).unchanged('0011').added('0012').unchanged('0013'));
          })
          .build().multiFilePatch;
        openFile = jasmine.createSpy('openFile');
        view = renderMFPV({ multiFilePatch, openFile });
        await view.ready();
      });

      /** Each `openFile` call as [filePatch, serialized positions, pending]. */
      let opened = () =>
        openFile.argsForCall.map(([fp, positions, pending]) => [
          fp,
          positions.map((p: PointCompatible) => Point.fromObject(p).serialize()),
          pending
        ]);
      let jump = () => dispatch(view, commandName('jump-to-file'));
      let fp0 = () => multiFilePatch.getFilePatches()[0];
      let fp1 = () => multiFilePatch.getFilePatches()[1];

      it('opens the file at an unchanged row', () => {
        view.editor().setCursorBufferPosition([7, 2]);
        jump();
        assert.deepEqual(opened(), [[fp0(), [[13, 2]], true]]);
      });

      it('opens the file at an added row', () => {
        view.editor().setCursorBufferPosition([8, 3]);
        jump();
        assert.deepEqual(opened(), [[fp0(), [[14, 3]], true]]);
      });

      it('opens a deleted row at the start of the nearest earlier added or unchanged row', () => {
        view.editor().setCursorBufferPosition([9, 2]);
        jump();
        assert.deepEqual(opened(), [[fp0(), [[15, 0]], true]]);
      });

      it('keeps multiple cursors, merging any that land together', () => {
        let editor = view.editor();
        editor.setCursorBufferPosition([3, 2]);
        editor.addCursorAtBufferPosition([4, 2]);
        editor.addCursorAtBufferPosition([1, 3]);
        editor.addCursorAtBufferPosition([9, 2]);
        editor.addCursorAtBufferPosition([9, 3]);
        jump();
        assert.deepEqual(opened(), [[fp0(), [[10, 2], [11, 2], [2, 3], [15, 0]], true]]);
      });

      it('opens editors that are not pending when opening several files', () => {
        view.editor().setSelectedBufferRanges([
          [[4, 0], [4, 0]],
          [[12, 0], [12, 0]]
        ]);
        jump();
        assert.deepEqual(
          opened().sort((a, b) => (a[0] === fp0() ? -1 : b[0] === fp0() ? 1 : 0)),
          [
            [fp0(), [[11, 0]], false],
            [fp1(), [[10, 0]], false]
          ]
        );
      });

      describe("from a file header's Jump To File button", () => {
        let clickJump = (path: string) =>
          view.header(path)!.querySelector<HTMLElement>('.github-FilePatchHeaderView-jumpToFileButton')!.click();

        it('opens the file at the selection within it', () => {
          view.editor().setSelectedBufferRanges([[[4, 0], [4, 0]]]);
          clickJump('path.txt');
          assert.deepEqual(opened(), [[fp0(), [[11, 0]], true]]);
        });

        it('opens a file without a selection at the start of its first hunk', () => {
          view.editor().setSelectedBufferRanges([[[4, 0], [4, 0]]]);
          clickJump('other.txt');
          let firstHunkRow = fp1().getHunks()[0].getNewStartRow() - 1;
          assert.deepEqual(opened(), [[fp1(), [[firstHunkRow, 0]], true]]);
        });
      });
    });
  });

});
