'use strict';

var atom$1 = require('atom');
var index = require('../../index3.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_patch_patch = require('../../lib/models/patch/patch.js');
var lib_packageConfig = require('../../lib/package-config.js');
var lib_views_multiFilePatchView = require('../../lib/views/multi-file-patch-view.js');
var spec_builder_patch = require('../builder/patch.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../package-json.js');
require('../../web.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../event-kit.js');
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
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/decoration.js');
require('../../marker.js');
require('../../lib/atom/gutter.js');
require('../../lib/models/patch/file.js');
require('../../lib/controllers/comment-gutter-decoration-controller.js');
require('../../lib/items/reviews-item.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../console.js');
require('../../lib/views/file-patch-header-view.js');
require('../../lib/atom/button.js');
require('../../lib/atom/octicon.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/views/hunk-header-view.js');
require('../../keystroke.js');
require('../../lib/atom/tooltip.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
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
require('../../lib/models/commit.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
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
require('../../index5.js');

/** The patch most specs use: one file, two hunks. */
function buildDefaultPatch() {
  return spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
    fp.setOldFile(f => f.path('path.txt'));
    fp.addHunk(h => {
      h.oldRow(4);
      h.unchanged('0000').added('0001', '0002').deleted('0003').unchanged('0004');
    });
    fp.addHunk(h => {
      h.oldRow(8);
      h.unchanged('0005').added('0006').deleted('0007').unchanged('0008');
    });
  }).build().multiFilePatch;
}
let repository;
/**
 * Renders a `MultiFilePatchView` whose selection is owned by its props, as
 * `MultiFilePatchController` does: `selectedRowsChanged` writes back into
 * them. Change props with `setProps`.
 */
function renderMFPV(overrides = {}) {
  let editor;
  let selectedRowsChanged = jasmine.createSpy('selectedRowsChanged');
  let [props, setProps] = index.createStore({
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
      setProps({
        selectedRows: rows,
        selectionMode: mode,
        hasMultipleFileSelections: multiple
      });
    },
    refEditor: e => {
      editor = e;
      overrides.refEditor?.(e);
    }
  });
  let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_multiFilePatchView, props));
  // Give the editor room to render its lines. (Pulsar draws a selection's
  // highlight from its rendered lines.)
  Object.assign(result.container.style, {
    height: '800px',
    width: '800px',
    display: 'flex'
  });
  let root = () => result.container.querySelector('.github-FilePatchView');
  let getEditor = () => {
    if (!editor) throw new Error('The editor has not been created');
    return editor;
  };
  let blockDecorations = () => getEditor().getDecorations({
    type: 'block'
  });
  let itemOf = d => d.getProperties().item;
  /** The block decoration holding the header for the file at `path`. */
  let headerDecoration = path => blockDecorations().find(d => {
    let basename = itemOf(d).querySelector('.github-FilePatchHeaderView-basename');
    return basename?.textContent === path;
  });
  let header = path => {
    let d = headerDecoration(path);
    return d ? itemOf(d).querySelector('.github-FilePatchView-header') : null;
  };
  /** All block decoration items' contents matching `selector`. */
  let inBlocks = selector => blockDecorations().flatMap(d => Array.from(itemOf(d).querySelectorAll(selector)));
  let buttonNamed = (scope, text) => Array.from(scope.querySelectorAll('button')).find(b => b.textContent.trim() === text);
  /** The meta block (mode or symlink change) titled `title`. */
  let meta = title => inBlocks('.github-FilePatchView-meta').find(m => m.querySelector('.github-FilePatchView-metaTitle').textContent === title);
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
      await spec_helpers.waitForCondition(() => !!editor, 'the editor');
      if (props.multiFilePatch.anyPresent()) {
        await spec_helpers.waitForCondition(() => blockDecorations().length > 0, 'the block decorations');
      }
    }
  };
}
/**
 * The (screen) rows covered by the editor's decorations matching `match`,
 * sorted. Unlike `getDecorations()`, this includes decorations of whole
 * marker layers.
 */
function decoratedScreenRows(editor, match) {
  let state = editor.decorationsStateForScreenRowRange(0, editor.getScreenLineCount());
  let rows = new Set();
  for (let {
    properties,
    screenRange
  } of Object.values(state)) {
    if (Object.entries(match).some(([key, value]) => properties[key] !== value)) continue;
    for (let row = screenRange.start.row; row <= screenRange.end.row; row++) rows.add(row);
  }
  return [...rows].sort((a, b) => a - b);
}
describe('MultiFilePatchView', () => {
  spec_helpers.sizeDiffViews();
  beforeEach(async () => {
    repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository());
  });
  describe('file headers', () => {
    it('renders a header for the file', async () => {
      let view = renderMFPV();
      await view.ready();
      spec_helpers.assert.isNotNull(view.header('path.txt'));
    });
    it('shows the new path of a renamed file', async () => {
      let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.status('renamed');
        fp.setOldFile(f => f.path('old.txt'));
        fp.setNewFile(f => f.path('new.txt'));
      }).build().multiFilePatch;
      let view = renderMFPV({
        multiFilePatch
      });
      await view.ready();
      let title = view.inBlocks('.github-FilePatchView-title')[0].textContent;
      spec_helpers.assert.match(title, /old\.txt/);
      spec_helpers.assert.match(title, /new\.txt/);
    });
    describe('positioning', () => {
      let positionOf = (view, path) => view.headerDecoration(path)?.getProperties().position;
      it('places visible file headers before their files', async () => {
        let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
          fp.setOldFile(f => f.path('0.txt'));
          fp.addHunk(h => h.unchanged('a-0').deleted('a-1').unchanged('a-2'));
        }).addFilePatch(fp => {
          fp.setOldFile(f => f.path('1.txt'));
          fp.addHunk(h => h.unchanged('b-0').added('b-1').unchanged('b-2'));
        }).addFilePatch(fp => {
          fp.setOldFile(f => f.path('2.txt'));
          fp.addHunk(h => h.unchanged('c-0').deleted('c-1').unchanged('c-2'));
        }).build().multiFilePatch;
        let view = renderMFPV({
          multiFilePatch
        });
        await view.ready();
        spec_helpers.assert.deepEqual(['0.txt', '1.txt', '2.txt'].map(p => positionOf(view, p)), ['before', 'before', 'before']);
      });
      it('places a final collapsed file header after the end of the buffer', async () => {
        let builder = spec_builder_patch.multiFilePatchBuilder();
        ['0', '1', '2', '3', '4'].forEach((n, i) => {
          builder.addFilePatch(fp => {
            if (i % 2 === 0) fp.renderStatus(lib_models_patch_patch.COLLAPSED);
            fp.setOldFile(f => f.path(`${n}.txt`));
            fp.addHunk(h => h.unchanged(`${n}-0`).added(`${n}-1`).unchanged(`${n}-2`));
          });
        });
        let view = renderMFPV({
          multiFilePatch: builder.build().multiFilePatch
        });
        await view.ready();
        spec_helpers.assert.deepEqual(['0.txt', '1.txt', '2.txt', '3.txt', '4.txt'].map(p => positionOf(view, p)), ['before', 'before', 'before', 'before', 'after']);
      });
      it('places a final mode-change-only file header after the end of the buffer', async () => {
        let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
          fp.setOldFile(f => f.path('0.txt'));
          fp.setNewFile(f => f.path('0.txt').executable());
          fp.empty();
        }).addFilePatch(fp => {
          fp.setOldFile(f => f.path('1.txt'));
          fp.addHunk(h => h.unchanged('b-0').added('b-1').unchanged('b-2'));
        }).addFilePatch(fp => {
          fp.setOldFile(f => f.path('2.txt').executable());
          fp.setNewFile(f => f.path('2.txt'));
          fp.empty();
        }).build().multiFilePatch;
        let view = renderMFPV({
          multiFilePatch
        });
        await view.ready();
        spec_helpers.assert.deepEqual(['0.txt', '1.txt', '2.txt'].map(p => positionOf(view, p)), ['before', 'before', 'after']);
      });
    });
    describe('buttons', () => {
      it('undoes the last discard', async () => {
        let undoLastDiscard = jasmine.createSpy('undoLastDiscard');
        let view = renderMFPV({
          undoLastDiscard,
          hasUndoHistory: true,
          itemType: 'ChangedFileItem'
        });
        await view.ready();
        view.buttonNamed(view.header('path.txt'), 'Undo Discard').click();
        let [filePatch] = view.props.multiFilePatch.getFilePatches();
        spec_helpers.assert.isTrue(spec_helpers.calledWith(undoLastDiscard, filePatch));
      });
      it('dives into the mirror patch', async () => {
        let diveIntoMirrorPatch = jasmine.createSpy('diveIntoMirrorPatch');
        let view = renderMFPV({
          diveIntoMirrorPatch,
          isPartiallyStaged: true
        });
        await view.ready();
        view.buttonNamed(view.header('path.txt'), 'View Staged').click();
        let [filePatch] = view.props.multiFilePatch.getFilePatches();
        spec_helpers.assert.isTrue(spec_helpers.calledWith(diveIntoMirrorPatch, filePatch));
      });
      it('stages or unstages the file', async () => {
        let toggleFile = jasmine.createSpy('toggleFile');
        let view = renderMFPV({
          toggleFile
        });
        await view.ready();
        view.buttonNamed(view.header('path.txt'), 'Stage File').click();
        let [filePatch] = view.props.multiFilePatch.getFilePatches();
        spec_helpers.assert.isTrue(spec_helpers.calledWith(toggleFile, filePatch));
      });
      it('offers to jump to every selected file when several are selected', async () => {
        let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => fp.setOldFile(f => f.path('0'))).addFilePatch(fp => fp.setOldFile(f => f.path('1'))).build().multiFilePatch;
        let view = renderMFPV({
          multiFilePatch
        });
        await view.ready();
        // Set after the view reports its initial selection, which would
        // otherwise overwrite it.
        view.setProps({
          hasMultipleFileSelections: true
        });
        let jumpLabels = () => ['0', '1'].map(p => view.header(p).querySelector('.github-FilePatchHeaderView-jumpToFileButton').textContent.trim());
        spec_helpers.assert.deepEqual(jumpLabels(), ['Jump To Files', 'Jump To Files']);
        view.setProps({
          hasMultipleFileSelections: false
        });
        spec_helpers.assert.deepEqual(jumpLabels(), ['Jump To File', 'Jump To File']);
      });
      it('collapses and expands a file', async () => {
        let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => fp.setOldFile(f => f.path('0'))).addFilePatch(fp => fp.setOldFile(f => f.path('1'))).build().multiFilePatch;
        let [fp0, fp1] = multiFilePatch.getFilePatches();
        let view = renderMFPV({
          multiFilePatch
        });
        await view.ready();
        let collapse = spyOn(multiFilePatch, 'collapseFilePatch').andCallThrough();
        let expand = spyOn(multiFilePatch, 'expandFilePatch').andCallThrough();
        let toggle = p => view.header(p).querySelector('.github-FilePatchView-collapseButton').click();
        toggle('1');
        spec_helpers.assert.isTrue(spec_helpers.calledWith(collapse, fp1));
        spec_helpers.assert.isFalse(fp1.getRenderStatus().isVisible());
        // Its header may have moved (collapsing changes the buffer); find it again.
        await spec_helpers.waitForCondition(() => !!view.header('1'));
        toggle('1');
        spec_helpers.assert.isTrue(spec_helpers.calledWith(expand, fp1));
        spec_helpers.assert.isTrue(fp1.getRenderStatus().isVisible());
        spec_helpers.assert.isFalse(collapse.argsForCall.some(([fp]) => fp === fp0));
      });
      // A large diff starts out with no hunks (its patch is a placeholder);
      // loading it brings the real ones, which need hunk headers too.
      it('draws hunk headers for a large diff once it is loaded', async () => {
        let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
          fp.setOldFile(f => f.path('small'));
          fp.addHunk(h => h.unchanged('0000').added('0001').unchanged('0002'));
        }).addFilePatch(fp => {
          fp.setOldFile(f => f.path('large'));
          fp.renderStatus(lib_models_patch_patch.DEFERRED);
          fp.addHunk(h => h.oldRow(1).unchanged('0003').added('0004').unchanged('0005'));
          fp.addHunk(h => h.oldRow(20).unchanged('0006').deleted('0007').unchanged('0008'));
        }).build().multiFilePatch;
        let large = multiFilePatch.getFilePatches()[1];
        let view = renderMFPV({
          multiFilePatch,
          itemType: 'CommitDetailItem'
        });
        await view.ready();
        spec_helpers.assert.lengthOf(large.getHunks(), 0);
        let showDiff = view.inBlocks('.github-FilePatchView-showDiffButton')[0];
        showDiff.click();
        spec_helpers.assert.lengthOf(large.getHunks(), 2);
        let hunkHeaderRows = () => view.editor().getDecorations({
          type: 'block'
        }).filter(d => !!d.getProperties().item.querySelector('.github-HunkHeaderView')).map(d => d.getMarker().getHeadBufferPosition().row);
        let largeStarts = large.getHunks().map(h => h.getRange().start.row);
        await spec_helpers.waitForCondition(() => largeStarts.every(row => hunkHeaderRows().includes(row)), `hunk headers at ${JSON.stringify(largeStarts)}`);
      });
      // Collapsing a file leaves its empty header marker at the same point as
      // the headers of collapsed files after it; expanding re-inserts its
      // text right there, and each of those markers grows to cover it. Pulsar
      // draws a block decoration at its marker's head, so each header must be
      // put back at its own file's start.
      it('keeps every file header at its file after collapsing and expanding one', async () => {
        let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
          fp.setOldFile(f => f.path('0'));
          fp.addHunk(h => h.unchanged('0000').added('0001').unchanged('0002'));
        }).addFilePatch(fp => {
          fp.setOldFile(f => f.path('1'));
          fp.addHunk(h => h.unchanged('0003').added('0004'));
        }).addFilePatch(fp => {
          fp.setOldFile(f => f.path('2'));
          fp.addHunk(h => h.unchanged('0005').added('0006'));
        }).addFilePatch(fp => {
          fp.setOldFile(f => f.path('3'));
          fp.addHunk(h => h.unchanged('0007').added('0008'));
        }).addFilePatch(fp => {
          fp.setOldFile(f => f.path('4'));
          fp.addHunk(h => h.unchanged('0009').added('0010').unchanged('0011'));
        }).build().multiFilePatch;
        let filePatches = multiFilePatch.getFilePatches();
        // Like a commit whose middle files are large diffs, collapsed.
        for (let fp of filePatches.slice(1, 4)) multiFilePatch.collapseFilePatch(fp);
        let view = renderMFPV({
          multiFilePatch,
          itemType: 'CommitDetailItem'
        });
        await view.ready();
        let paths = ['0', '1', '2', '3', '4'];
        /** For each file: [where its header is drawn, where the file starts]. */
        let placements = () => paths.map((p, i) => [view.headerDecoration(p).getMarker().getHeadBufferPosition().row, filePatches[i].getStartRange().start.row]);
        let allPlaced = () => placements().every(([header, start]) => header === start);
        spec_helpers.assert.isTrue(allPlaced(), JSON.stringify(placements()));
        let toggle = () => view.header('0').querySelector('.github-FilePatchView-collapseButton').click();
        toggle();
        spec_helpers.assert.isFalse(filePatches[0].getRenderStatus().isVisible());
        await spec_helpers.waitForCondition(() => paths.every(p => !!view.headerDecoration(p)), 'the headers');
        spec_helpers.assert.isTrue(allPlaced(), JSON.stringify(placements()));
        toggle();
        spec_helpers.assert.isTrue(filePatches[0].getRenderStatus().isVisible());
        await spec_helpers.waitForCondition(() => paths.every(p => !!view.headerDecoration(p)), 'the headers');
        spec_helpers.assert.deepEqual(placements().map(([header]) => header), placements().map(([, start]) => start));
        // Hunk headers, too: each one is drawn where its hunk starts.
        let hunkHeaderRows = () => view.editor().getDecorations({
          type: 'block'
        }).filter(d => !!d.getProperties().item.querySelector('.github-HunkHeaderView')).map(d => d.getMarker().getHeadBufferPosition().row).sort((a, b) => a - b);
        let hunkStartRows = () => filePatches.filter(fp => fp.getRenderStatus().isVisible()).flatMap(fp => fp.getHunks().map(h => h.getRange().start.row)).sort((a, b) => a - b);
        spec_helpers.assert.deepEqual(hunkHeaderRows(), hunkStartRows());
        // And the collapsed files' placeholders, at their files' starts.
        let placeholderRows = () => view.editor().getDecorations({
          type: 'block'
        }).filter(d => !!d.getProperties().item.querySelector('.github-FilePatchView-message')).map(d => d.getMarker().getHeadBufferPosition().row).sort((a, b) => a - b);
        let collapsedStartRows = () => filePatches.filter(fp => !fp.getRenderStatus().isVisible()).map(fp => fp.getStartRange().start.row).sort((a, b) => a - b);
        spec_helpers.assert.lengthOf(placeholderRows(), 3);
        spec_helpers.assert.deepEqual(placeholderRows(), collapsedStartRows());
        // Now the last file, which starts where the collapsed files'
        // placeholders are: they must stay above its text.
        let toggleLast = () => view.header('4').querySelector('.github-FilePatchView-collapseButton').click();
        toggleLast();
        spec_helpers.assert.isFalse(filePatches[4].getRenderStatus().isVisible());
        await spec_helpers.waitForCondition(() => !!view.header('4'), 'the last header');
        toggleLast();
        spec_helpers.assert.isTrue(filePatches[4].getRenderStatus().isVisible());
        await spec_helpers.waitForCondition(() => paths.every(p => !!view.headerDecoration(p)), 'the headers');
        spec_helpers.assert.deepEqual(placements().map(([header]) => header), placements().map(([, start]) => start));
        spec_helpers.assert.deepEqual(hunkHeaderRows(), hunkStartRows());
        spec_helpers.assert.deepEqual(placeholderRows(), collapsedStartRows());
      });
    });
  });
  describe('refs', () => {
    it('passes its editor to refEditor', async () => {
      let refEditor = jasmine.createSpy('refEditor');
      let view = renderMFPV({
        refEditor
      });
      await view.ready();
      spec_helpers.assert.isTrue(spec_helpers.calledWith(refEditor, view.editor()));
    });
    it('passes its editor element to refInitialFocus', async () => {
      let refInitialFocus = jasmine.createSpy('refInitialFocus');
      let view = renderMFPV({
        refInitialFocus
      });
      await view.ready();
      spec_helpers.assert.isTrue(spec_helpers.calledWith(refInitialFocus, view.editor().getElement()));
    });
  });
  it('renders the patch in an editor', async () => {
    let view = renderMFPV();
    await view.ready();
    spec_helpers.assert.strictEqual(view.editor().getText(), view.props.multiFilePatch.getBuffer().getText());
    spec_helpers.assert.isNotNull(view.root().querySelector('atom-text-editor'));
  });
  it('sets a root class in hunk selection mode', async () => {
    let view = renderMFPV();
    await view.ready();
    view.setProps({
      selectionMode: 'line'
    });
    spec_helpers.assert.isFalse(view.root().classList.contains('github-FilePatchView--hunkMode'));
    view.setProps({
      selectionMode: 'hunk'
    });
    spec_helpers.assert.isTrue(view.root().classList.contains('github-FilePatchView--hunkMode'));
  });
  describe('executable mode changes', () => {
    let withModes = (oldMode, newMode) => {
      let mfp = buildDefaultPatch();
      let [fp] = mfp.getFilePatches();
      return mfp.clone({
        filePatches: [fp.clone({
          oldFile: fp.getOldFile().clone({
            mode: oldMode
          }),
          newFile: fp.getNewFile().clone({
            mode: newMode
          })
        })]
      });
    };
    it('shows nothing if the mode is unchanged', async () => {
      let view = renderMFPV({
        multiFilePatch: withModes('100644', '100644')
      });
      await view.ready();
      spec_helpers.assert.isUndefined(view.meta('Mode change'));
    });
    it('describes the change, with an action to stage it', async () => {
      let view = renderMFPV({
        multiFilePatch: withModes('100644', '100755'),
        stagingStatus: 'unstaged'
      });
      await view.ready();
      let block = view.meta('Mode change');
      let button = block.querySelector('.github-FilePatchView-metaControls button');
      spec_helpers.assert.isTrue(button.classList.contains('icon-move-down'));
      spec_helpers.assert.strictEqual(button.textContent, 'Stage Mode Change');
      spec_helpers.assert.strictEqual(block.querySelector('.github-FilePatchView-metaDetails').textContent, 'File changed modefrom non executable 100644to executable 100755');
    });
    it('unstages a staged mode change from its action', async () => {
      let toggleModeChange = jasmine.createSpy('toggleModeChange');
      let view = renderMFPV({
        multiFilePatch: withModes('100644', '100755'),
        stagingStatus: 'staged',
        toggleModeChange
      });
      await view.ready();
      let button = view.meta('Mode change').querySelector('.github-FilePatchView-metaControls button');
      spec_helpers.assert.isTrue(button.classList.contains('icon-move-up'));
      spec_helpers.assert.strictEqual(button.textContent, 'Unstage Mode Change');
      button.click();
      spec_helpers.assert.isTrue(toggleModeChange.wasCalled);
    });
  });
  describe('symlink changes', () => {
    let withFiles = (oldFile, newFile) => {
      let mfp = buildDefaultPatch();
      let [fp] = mfp.getFilePatches();
      let nullFile = fp.getOldFile().clone({
        path: null,
        mode: null,
        symlink: null
      });
      return mfp.clone({
        filePatches: [fp.clone({
          oldFile: oldFile ? fp.getOldFile().clone(oldFile) : nullFile,
          newFile: newFile ? fp.getNewFile().clone(newFile) : nullFile
        })]
      });
    };
    let symlinkMetas = view => view.inBlocks('.github-FilePatchView-meta').filter(m => m.querySelector('.github-FilePatchView-metaTitle').textContent.startsWith('Symlink'));
    let details = block => block.querySelector('.github-FilePatchView-metaDetails').textContent;
    it('shows nothing if the symlink is unchanged', async () => {
      let mfp = buildDefaultPatch();
      let [fp] = mfp.getFilePatches();
      let multiFilePatch = mfp.clone({
        filePatches: [fp.clone({
          oldFile: fp.getOldFile().clone({
            mode: '100644'
          }),
          newFile: fp.getNewFile().clone({
            mode: '100755'
          })
        })]
      });
      let view = renderMFPV({
        multiFilePatch
      });
      await view.ready();
      spec_helpers.assert.lengthOf(symlinkMetas(view), 0);
    });
    it('describes a changed symlink, with an action to stage it', async () => {
      let view = renderMFPV({
        multiFilePatch: withFiles({
          mode: '120000',
          symlink: '/old.txt'
        }, {
          mode: '120000',
          symlink: '/new.txt'
        }),
        stagingStatus: 'unstaged'
      });
      await view.ready();
      let block = view.meta('Symlink changed');
      let button = block.querySelector('.github-FilePatchView-metaControls button');
      spec_helpers.assert.isTrue(button.classList.contains('icon-move-down'));
      spec_helpers.assert.strictEqual(button.textContent, 'Stage Symlink Change');
      spec_helpers.assert.strictEqual(details(block), 'Symlink changedfrom /old.txtto /new.txt.');
    });
    it('unstages a staged symlink change from its action', async () => {
      let toggleSymlinkChange = jasmine.createSpy('toggleSymlinkChange');
      let view = renderMFPV({
        multiFilePatch: withFiles({
          mode: '120000',
          symlink: '/old.txt'
        }, {
          mode: '120000',
          symlink: '/new.txt'
        }),
        stagingStatus: 'staged',
        toggleSymlinkChange
      });
      await view.ready();
      let button = view.meta('Symlink changed').querySelector('button.icon-move-up');
      spec_helpers.assert.strictEqual(button.textContent, 'Unstage Symlink Change');
      button.click();
      spec_helpers.assert.isTrue(toggleSymlinkChange.wasCalled);
    });
    it('describes a deleted symlink', async () => {
      let view = renderMFPV({
        multiFilePatch: withFiles({
          mode: '120000',
          symlink: '/old.txt'
        }, null)
      });
      await view.ready();
      spec_helpers.assert.strictEqual(details(view.meta('Symlink deleted')), 'Symlinkto /old.txtdeleted.');
    });
    it('describes a created symlink', async () => {
      let view = renderMFPV({
        multiFilePatch: withFiles(null, {
          mode: '120000',
          symlink: '/new.txt'
        })
      });
      await view.ready();
      spec_helpers.assert.strictEqual(details(view.meta('Symlink created')), 'Symlinkto /new.txtcreated.');
    });
  });
  describe('an empty patch', () => {
    it('shows a message instead of an editor', async () => {
      let view = renderMFPV({
        multiFilePatch: spec_builder_patch.multiFilePatchBuilder().build().multiFilePatch
      });
      spec_helpers.assert.isTrue(view.root().classList.contains('github-FilePatchView--blank'));
      let message = view.root().querySelector('.github-FilePatchView-message');
      spec_helpers.assert.strictEqual(message?.textContent.trim(), 'No changes to display');
      spec_helpers.assert.isNull(view.root().querySelector('atom-text-editor'));
    });
  });
  describe('the large diff gate', () => {
    let gatedPatch = status => spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => fp.renderStatus(status)).build().multiFilePatch;
    it('holds back a large diff, offering to load it', async () => {
      let view = renderMFPV({
        multiFilePatch: gatedPatch(lib_models_patch_patch.DEFERRED)
      });
      await view.ready();
      let messages = view.inBlocks('.github-FilePatchView-controlBlock .github-FilePatchView-message, .github-FilePatchView-message');
      spec_helpers.assert.match(messages[0].textContent, /Large diffs are collapsed by default for performance reasons\./);
      spec_helpers.assert.lengthOf(view.inBlocks('.github-FilePatchView-showDiffButton'), 1);
      spec_helpers.assert.lengthOf(view.inBlocks('.github-HunkHeaderView'), 0);
    });
    it('loads the diff when asked', async () => {
      let multiFilePatch = gatedPatch(lib_models_patch_patch.DEFERRED);
      let view = renderMFPV({
        multiFilePatch
      });
      await view.ready();
      let expand = spyOn(multiFilePatch, 'expandFilePatch').andCallThrough();
      view.inBlocks('.github-FilePatchView-showDiffButton')[0].click();
      spec_helpers.assert.equal(expand.callCount, 1);
      await spec_helpers.waitForCondition(() => view.inBlocks('.github-FilePatchView-showDiffButton').length === 0);
    });
    // A held-back diff has no added or deleted lines, so their marker layers
    // start out empty; loading it fills them, and they need decorating then.
    it('decorates added and deleted lines once the diff is loaded', async () => {
      let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.setOldFile(f => f.path('large'));
        fp.renderStatus(lib_models_patch_patch.DEFERRED);
        fp.addHunk(h => h.oldRow(1).unchanged('0000').added('0001').deleted('0002').unchanged('0003'));
      }).build().multiFilePatch;
      let view = renderMFPV({
        multiFilePatch
      });
      await view.ready();
      let decoratedRows = cls => decoratedScreenRows(view.editor(), {
        type: 'line',
        class: cls
      });
      spec_helpers.assert.strictEqual(multiFilePatch.getAdditionLayer().getMarkerCount(), 0);
      view.inBlocks('.github-FilePatchView-showDiffButton')[0].click();
      spec_helpers.assert.isAbove(multiFilePatch.getAdditionLayer().getMarkerCount(), 0, 'addition markers after loading');
      await spec_helpers.waitForCondition(() => decoratedRows('github-FilePatchView-line--added').length > 0, 'added lines decorated');
      await spec_helpers.waitForCondition(() => decoratedRows('github-FilePatchView-line--deleted').length > 0, 'deleted lines decorated');
    });
    it('shows an ordinary diff without a gate', async () => {
      let view = renderMFPV({
        multiFilePatch: gatedPatch(lib_models_patch_patch.EXPANDED)
      });
      await view.ready();
      spec_helpers.assert.lengthOf(view.inBlocks('.github-FilePatchView-showDiffButton'), 0);
    });
    it('explains when a diff is too large to load at all', async () => {
      let view = renderMFPV({
        multiFilePatch: gatedPatch(lib_models_patch_patch.REMOVED)
      });
      await view.ready();
      let messages = view.inBlocks('.github-FilePatchView-message').map(m => m.textContent);
      spec_helpers.assert.isTrue(messages.some(t => t.includes('This diff is too large to load at all.')));
      spec_helpers.assert.lengthOf(view.inBlocks('.github-FilePatchView-showDiffButton'), 0);
      spec_helpers.assert.lengthOf(view.inBlocks('.github-HunkHeaderView'), 0);
    });
  });
  describe('review comments', () => {
    // An issue or PR detail item, with the props it needs to place comments.
    const ISSUEISH_PROPS = {
      itemType: 'IssueishDetailItem',
      endpoint: lib_models_endpoint.getEndpoint('github.com'),
      owner: 'owner',
      repo: 'repo',
      number: 1,
      workdirPath: '/not/real'
    };
    let thread = (id, ...comments) => ({
      thread: {
        id
      },
      comments: comments.map(([path, position]) => ({
        path,
        position
      }))
    });
    /** The comment gutter's decorations, as [row, isSelected], by row. */
    let commentDecorations = view => view.editor().getDecorations({
      type: 'gutter',
      gutterName: lib_packageConfig.COMMENT_ICON_GUTTER
    }).map(d => [d.getMarker().getBufferRange().start.row, String(d.getProperties().class).includes('github-FilePatchView-line--selected')]).sort(([a], [b]) => a - b);
    let twoFilePatch = () => spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
      fp.setOldFile(f => f.path('file0.txt'));
      fp.addHunk(h => h.unchanged('0', '1', '2').added('3').unchanged('4', '5'));
    }).addFilePatch(fp => {
      fp.setOldFile(f => f.path('file1.txt'));
      fp.addHunk(h => h.unchanged('6').deleted('7', '8').unchanged('9'));
    }).build().multiFilePatch;
    it('marks the row of each review thread, using its first comment', async () => {
      let view = renderMFPV({
        ...ISSUEISH_PROPS,
        multiFilePatch: twoFilePatch(),
        reviewCommentsLoading: false,
        reviewCommentThreads: [thread('thread0', ['file0.txt', 1]), thread('thread1', ['file1.txt', 2], ['ignored', 999], ['file1.txt', 0]), thread('thread2', ['file0.txt', 4], ['file0.txt', 4])]
      });
      await view.ready();
      view.setProps({
        selectedRows: new Set([7]),
        selectionMode: 'line'
      });
      await spec_helpers.waitForCondition(() => commentDecorations(view).length === 3);
      spec_helpers.assert.deepEqual(commentDecorations(view), [[0, false], [3, false], [7, true]]);
    });
    it('waits until the threads have loaded', async () => {
      let view = renderMFPV({
        ...ISSUEISH_PROPS,
        multiFilePatch: twoFilePatch(),
        reviewCommentsLoading: true,
        reviewCommentThreads: [thread('thread0', ['file0.txt', 1])]
      });
      await view.ready();
      spec_helpers.assert.lengthOf(commentDecorations(view), 0);
    });
    // Port change: the original also logged a console error for these.
    it('skips threads with an unknown path or an out-of-range position', async () => {
      let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.setOldFile(f => f.path('file.txt'));
        fp.addHunk(h => h.unchanged('0').added('1').unchanged('2'));
      }).build().multiFilePatch;
      let view = renderMFPV({
        ...ISSUEISH_PROPS,
        multiFilePatch,
        reviewCommentsLoading: false,
        reviewCommentThreads: [thread('bad-path', ['bad-path.txt', 1]), thread('bad-position', ['file.txt', 100])]
      });
      await view.ready();
      spec_helpers.assert.lengthOf(commentDecorations(view), 0);
    });
  });
  describe('initial selection', () => {
    let selectedRanges = view => view.editor().getSelectedBufferRanges().map(r => r.serialize());
    it('selects the origin of an empty file patch', async () => {
      let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => fp.empty()).build().multiFilePatch;
      let view = renderMFPV({
        multiFilePatch
      });
      await view.ready();
      spec_helpers.assert.deepEqual(selectedRanges(view), [[[0, 0], [0, 0]]]);
    });
    it('selects the first hunk of a populated patch', async () => {
      let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.setOldFile(f => f.path('file-0'));
        fp.addHunk(h => h.unchanged('0').added('1', '2').deleted('3').unchanged('4'));
        fp.addHunk(h => h.added('5', '6'));
      }).addFilePatch(fp => {
        fp.setOldFile(f => f.path('file-1'));
        fp.addHunk(h => h.deleted('7', '8', '9'));
      }).build().multiFilePatch;
      let view = renderMFPV({
        multiFilePatch
      });
      await view.ready();
      await spec_helpers.waitForCondition(() => JSON.stringify(selectedRanges(view)) === JSON.stringify([[[0, 0], [4, 1]]]));
    });
  });
  describe('when a new patch arrives', () => {
    /**
     * Renders with patch-update hooks, settles the initial selection, then
     * applies `selectedRows` and `selectionMode`. Returns `update`, which
     * delivers a new patch the way the controller does.
     */
    let renderForUpdates = async (multiFilePatch, selectedRows, selectionMode) => {
      let willUpdate = () => {};
      let didUpdate = _mfp => {};
      let view = renderMFPV({
        multiFilePatch,
        onWillUpdatePatch: cb => {
          willUpdate = cb;
          return {
            dispose() {}
          };
        },
        onDidUpdatePatch: cb => {
          didUpdate = cb;
          return {
            dispose() {}
          };
        }
      });
      await view.ready();
      view.setProps({
        selectedRows: new Set(selectedRows),
        selectionMode
      });
      view.selectedRowsChanged.reset();
      let update = next => {
        willUpdate();
        view.setProps({
          multiFilePatch: next
        });
        didUpdate(next);
      };
      return {
        view,
        update
      };
    };
    let lastReport = view => {
      let [rows, mode] = view.selectedRowsChanged.mostRecentCall.args;
      return [[...rows].sort((a, b) => a - b), mode];
    };
    let selectedRanges = view => view.editor().getSelectedBufferRanges().map(r => r.serialize());
    it('keeps the selection index in line selection mode', async () => {
      let {
        view,
        update
      } = await renderForUpdates(buildDefaultPatch(), [2], 'line');
      update(spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.setOldFile(f => f.path('path.txt'));
        fp.addHunk(h => {
          h.oldRow(5);
          h.unchanged('0000').added('0001').unchanged('0002').deleted('0003').unchanged('0004');
        });
      }).build().multiFilePatch);
      spec_helpers.assert.deepEqual(lastReport(view), [[3], 'line']);
      spec_helpers.assert.deepEqual(selectedRanges(view), [[[3, 0], [3, 4]]]);
      // Unrelated prop changes don't report a new selection.
      view.selectedRowsChanged.reset();
      view.setProps({
        isPartiallyStaged: true
      });
      spec_helpers.assert.isFalse(view.selectedRowsChanged.wasCalled);
    });
    it('selects the next whole hunk in hunk selection mode', async () => {
      let hunks = [[10, h => h.unchanged('0000').added('0001').unchanged('0002').deleted('0003').unchanged('0004')], [20, h => h.unchanged('0005').added('0006').added('0007').deleted('0008').unchanged('0009')], [30, h => h.unchanged('0010').added('0011').deleted('0012').unchanged('0013')], [40, h => h.unchanged('0014').deleted('0015').unchanged('0016').added('0017').unchanged('0018')]];
      let patchOf = indexes => spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.setOldFile(f => f.path('path.txt'));
        for (let i of indexes) {
          let [oldRow, body] = hunks[i];
          fp.addHunk(h => {
            h.oldRow(oldRow);
            body(h);
          });
        }
      }).build().multiFilePatch;
      let {
        view,
        update
      } = await renderForUpdates(patchOf([0, 1, 2, 3]), [6, 7, 8], 'hunk');
      update(patchOf([0, 2, 3]));
      spec_helpers.assert.deepEqual(lastReport(view), [[6, 7], 'hunk']);
      spec_helpers.assert.deepEqual(selectedRanges(view), [[[5, 0], [8, 4]]]);
    });
    it('moves to the first change in the next file when the last line of a file is staged', async () => {
      let twoFiles = firstFileStillChanged => spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.setOldFile(f => f.path('path.txt'));
        fp.addHunk(h => {
          h.oldRow(5);
          h.unchanged('0000').added('0001').unchanged('0002');
          if (firstFileStillChanged) h.deleted('0003');else h.unchanged('0003');
          h.unchanged('0004');
        });
      }).addFilePatch(fp => {
        fp.setOldFile(f => f.path('another-path.txt'));
        fp.addHunk(h => {
          h.oldRow(5);
          h.unchanged('0000').added('0001').unchanged('0002').deleted('0003').unchanged('0004');
        });
      }).build().multiFilePatch;
      let {
        view,
        update
      } = await renderForUpdates(twoFiles(true), [3], 'line');
      update(twoFiles(false));
      spec_helpers.assert.equal(view.selectedRowsChanged.callCount, 1);
      spec_helpers.assert.deepEqual(lastReport(view), [[6], 'line']);
      spec_helpers.assert.deepEqual(selectedRanges(view), [[[6, 0], [6, 4]]]);
    });
  });
  it('removes its mouseup listener when it is unmounted', async () => {
    let add = spyOn(window, 'addEventListener').andCallThrough();
    let remove = spyOn(window, 'removeEventListener').andCallThrough();
    let view = renderMFPV();
    await view.ready();
    let mouseupCalls = add.argsForCall.filter(([type]) => type === 'mouseup');
    spec_helpers.assert.lengthOf(mouseupCalls, 1);
    let handler = mouseupCalls[0][1];
    view.unmount();
    spec_helpers.assert.isTrue(spec_helpers.calledWith(remove, 'mouseup', handler));
  });
  describe('hunk headers', () => {
    /** The header element for each hunk, in buffer order. */
    let hunkHeaders = view => view.blockDecorations().filter(d => d.getProperties().item.querySelector('.github-HunkHeaderView')).sort((a, b) => a.getMarker().getBufferRange().start.row - b.getMarker().getBufferRange().start.row).map(d => d.getProperties().item.querySelector('.github-HunkHeaderView'));
    /** The button's own text, without its keystroke annotation. */
    let ownText = el => Array.from(el.childNodes).filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent).join('').trim();
    let toggleLabels = view => hunkHeaders(view).map(h => ownText(h.querySelector('.github-HunkHeaderView-stageButton')));
    let discardLabels = view => hunkHeaders(view).map(h => {
      let button = h.querySelector('.github-HunkHeaderView-discardButton');
      return atom.tooltips.findTooltips(button)[0]?.options.title;
    });
    let select = (view, rows, mode) => view.setProps({
      selectedRows: new Set(rows),
      selectionMode: mode
    });
    it('renders one for each hunk', async () => {
      let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.setOldFile(f => f.path('path.txt'));
        fp.addHunk(h => h.oldRow(1).unchanged('0000').added('0001').unchanged('0002'));
        fp.addHunk(h => h.oldRow(10).unchanged('0003').deleted('0004').unchanged('0005'));
      }).build().multiFilePatch;
      let view = renderMFPV({
        multiFilePatch
      });
      await view.ready();
      let titles = hunkHeaders(view).map(h => h.querySelector('.github-HunkHeaderView-title').textContent.trim());
      let hunks = multiFilePatch.getFilePatches()[0].getHunks();
      spec_helpers.assert.deepEqual(titles, hunks.map(h => `${h.getHeader().trim()} ${h.getSectionHeading().trim()}`.trim()));
    });
    it('pluralizes the toggle and discard labels', async () => {
      let view = renderMFPV();
      await view.ready();
      select(view, [2], 'line');
      spec_helpers.assert.deepEqual(toggleLabels(view), ['Stage Selected Line', 'Stage Hunk']);
      spec_helpers.assert.deepEqual(discardLabels(view), ['Discard Selected Line', 'Discard Hunk']);
      select(view, [1, 2, 3], 'line');
      spec_helpers.assert.deepEqual(toggleLabels(view), ['Stage Selected Lines', 'Stage Hunk']);
      spec_helpers.assert.deepEqual(discardLabels(view), ['Discard Selected Lines', 'Discard Hunk']);
      select(view, [1, 2, 3], 'hunk');
      spec_helpers.assert.deepEqual(toggleLabels(view), ['Stage Hunk', 'Stage Hunk']);
      spec_helpers.assert.deepEqual(discardLabels(view), ['Discard Hunk', 'Discard Hunk']);
      select(view, [1, 2, 3, 6, 7], 'hunk');
      spec_helpers.assert.deepEqual(toggleLabels(view), ['Stage Hunks', 'Stage Hunks']);
      spec_helpers.assert.deepEqual(discardLabels(view), ['Discard Hunks', 'Discard Hunks']);
    });
    it('uses the staging verb that matches the staging status', async () => {
      let view = renderMFPV({
        stagingStatus: 'unstaged'
      });
      await view.ready();
      select(view, [2], 'line');
      spec_helpers.assert.deepEqual(toggleLabels(view), ['Stage Selected Line', 'Stage Hunk']);
      view.setProps({
        stagingStatus: 'staged'
      });
      spec_helpers.assert.deepEqual(toggleLabels(view), ['Unstage Selected Line', 'Unstage Hunk']);
    });
    it('uses the noun that matches the selection mode', async () => {
      let view = renderMFPV();
      await view.ready();
      select(view, [1, 2, 3], 'line');
      spec_helpers.assert.deepEqual(toggleLabels(view), ['Stage Selected Lines', 'Stage Hunk']);
      select(view, [1, 2, 3], 'hunk');
      spec_helpers.assert.deepEqual(toggleLabels(view), ['Stage Hunk', 'Stage Hunk']);
    });
    it('selects its hunk on mousedown', async () => {
      let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.setOldFile(f => f.path('path.txt'));
        fp.addHunk(h => h.oldRow(1).unchanged('0000').added('0001').unchanged('0002'));
        fp.addHunk(h => h.oldRow(10).unchanged('0003').deleted('0004').unchanged('0005'));
      }).build().multiFilePatch;
      let view = renderMFPV({
        multiFilePatch
      });
      await view.ready();
      select(view, [], 'line');
      view.selectedRowsChanged.reset();
      hunkHeaders(view)[1].dispatchEvent(new MouseEvent('mousedown', {
        bubbles: true,
        button: 0
      }));
      let [rows, mode] = view.selectedRowsChanged.mostRecentCall.args;
      spec_helpers.assert.deepEqual([...rows], [4]);
      spec_helpers.assert.strictEqual(mode, 'hunk');
    });
    describe('their buttons', () => {
      let clickIn = (view, index, selector) => hunkHeaders(view)[index].querySelector(selector).click();
      let lastCallOf = spy => {
        let [rows, mode] = spy.mostRecentCall.args;
        return [[...rows].sort((a, b) => a - b), mode];
      };
      it('stage the selected lines in a hunk that contains them', async () => {
        let toggleRows = jasmine.createSpy('toggleRows');
        let view = renderMFPV({
          toggleRows
        });
        await view.ready();
        select(view, [2], 'line');
        clickIn(view, 0, '.github-HunkHeaderView-stageButton');
        spec_helpers.assert.deepEqual(lastCallOf(toggleRows), [[2], 'line']);
      });
      it('stage a whole hunk that does not contain the selection', async () => {
        let toggleRows = jasmine.createSpy('toggleRows');
        let view = renderMFPV({
          toggleRows
        });
        await view.ready();
        select(view, [2], 'line');
        clickIn(view, 1, '.github-HunkHeaderView-stageButton');
        spec_helpers.assert.deepEqual(lastCallOf(toggleRows), [[6, 7], 'hunk']);
      });
      it('discard the selected lines in a hunk that contains them', async () => {
        let discardRows = jasmine.createSpy('discardRows');
        let view = renderMFPV({
          discardRows
        });
        await view.ready();
        select(view, [2], 'line');
        clickIn(view, 0, '.github-HunkHeaderView-discardButton');
        spec_helpers.assert.deepEqual(lastCallOf(discardRows), [[2], 'line']);
      });
      it('discard a whole hunk that does not contain the selection', async () => {
        let discardRows = jasmine.createSpy('discardRows');
        let view = renderMFPV({
          discardRows
        });
        await view.ready();
        select(view, [2], 'line');
        clickIn(view, 1, '.github-HunkHeaderView-discardButton');
        spec_helpers.assert.deepEqual(lastCallOf(discardRows), [[6, 7], 'hunk']);
      });
    });
  });
  describe('gutters', () => {
    let view;
    let editor;
    beforeEach(async () => {
      view = renderMFPV();
      await view.ready();
      editor = view.editor();
    });
    let gutter = name => editor.gutterWithName(name);
    let label = (name, bufferRow, softWrapped = false) => gutter(name).labelFn({
      bufferRow,
      softWrapped
    });
    let down = (bufferRow, domEvent = {}) => gutter('old-line-numbers').onMouseDown({
      bufferRow,
      domEvent: {
        button: 0,
        ...domEvent
      }
    });
    let move = bufferRow => gutter('old-line-numbers').onMouseMove({
      bufferRow,
      domEvent: {
        button: 0
      }
    });
    let up = () => window.dispatchEvent(new MouseEvent('mouseup'));
    let ranges = () => editor.getSelectedBufferRanges().map(r => r.serialize());
    const NBSP = ' ';
    it('labels rows with their old line numbers', () => {
      spec_helpers.assert.strictEqual(label('old-line-numbers', 5), `${NBSP}8`);
      spec_helpers.assert.strictEqual(label('old-line-numbers', 6), `${NBSP}${NBSP}`);
      spec_helpers.assert.strictEqual(label('old-line-numbers', 6, true), `${NBSP}${NBSP}`);
      spec_helpers.assert.strictEqual(label('old-line-numbers', 7), `${NBSP}9`);
      spec_helpers.assert.strictEqual(label('old-line-numbers', 8), '10');
      spec_helpers.assert.strictEqual(label('old-line-numbers', 8, true), `${NBSP}•`);
      spec_helpers.assert.strictEqual(label('old-line-numbers', 999), `${NBSP}${NBSP}`);
    });
    // pulsar-edit/github#18: Pulsar sizes these gutters for the patch editor's
    // own line count, so the stylesheet sizes them for the widest label using
    // this property instead.
    it('exposes the widest line number’s digit count for sizing the gutters', async () => {
      let digits = v => v.container.querySelector('.github-FilePatchView-container').style.getPropertyValue('--github-line-number-digits');
      spec_helpers.assert.strictEqual(digits(view), '2');
      let bigPatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.setOldFile(f => f.path('big.txt'));
        fp.addHunk(h => {
          h.oldRow(123456);
          h.unchanged('0000').added('0001').deleted('0002').unchanged('0003');
        });
      }).build().multiFilePatch;
      view.setProps({
        multiFilePatch: bigPatch
      });
      await spec_helpers.waitForCondition(() => digits(view) === '6', 'six digits');
      spec_helpers.assert.lengthOf(label('old-line-numbers', 0), 6);
    });
    it('labels rows with their new line numbers', () => {
      spec_helpers.assert.strictEqual(label('new-line-numbers', 5), `${NBSP}9`);
      spec_helpers.assert.strictEqual(label('new-line-numbers', 6), '10');
      spec_helpers.assert.strictEqual(label('new-line-numbers', 6, true), `${NBSP}•`);
      spec_helpers.assert.strictEqual(label('new-line-numbers', 7), `${NBSP}${NBSP}`);
      spec_helpers.assert.strictEqual(label('new-line-numbers', 7, true), `${NBSP}${NBSP}`);
      spec_helpers.assert.strictEqual(label('new-line-numbers', 8), '11');
      spec_helpers.assert.strictEqual(label('new-line-numbers', 999), `${NBSP}${NBSP}`);
    });
    it('shows a diff icon gutter when the setting is on', async () => {
      atom.config.set(lib_packageConfig.configKey('showDiffIconGutter'), true);
      await spec_helpers.waitForCondition(() => !!editor.gutterWithName('diff-icons'), 'the diff icon gutter');
      await spec_helpers.waitForCondition(() => decoratedScreenRows(editor, {
        type: 'line-number',
        gutterName: 'diff-icons'
      }).length > 0, 'diff icon decorations');
      atom.config.set(lib_packageConfig.configKey('showDiffIconGutter'), false);
      await spec_helpers.waitForCondition(() => !editor.gutterWithName('diff-icons'), 'the gutter to go away');
    });
    it('selects a single line on click', () => {
      down(2);
      spec_helpers.assert.deepEqual(ranges(), [[[2, 0], [2, 4]]]);
    });
    it('switches to line selection mode on click', () => {
      view.setProps({
        selectionMode: 'hunk'
      });
      down(2);
      let [rows, mode] = view.selectedRowsChanged.mostRecentCall.args;
      spec_helpers.assert.deepEqual([...rows], [2]);
      spec_helpers.assert.strictEqual(mode, 'line');
    });
    it('ignores clicks other than the main button', () => {
      let before = ranges();
      down(2, {
        button: 1
      });
      spec_helpers.assert.deepEqual(ranges(), before);
    });
    if (process.platform !== 'win32') {
      it('ignores ctrl-clicks, which open the context menu', () => {
        let before = ranges();
        down(2, {
          ctrlKey: true
        });
        spec_helpers.assert.deepEqual(ranges(), before);
      });
    }
    it('selects a range of lines with click and drag', () => {
      down(2);
      spec_helpers.assert.deepEqual(ranges(), [[[2, 0], [2, 4]]]);
      move(2);
      spec_helpers.assert.deepEqual(ranges(), [[[2, 0], [2, 4]]]);
      move(3);
      spec_helpers.assert.deepEqual(ranges(), [[[2, 0], [3, 4]]]);
      move(3);
      spec_helpers.assert.deepEqual(ranges(), [[[2, 0], [3, 4]]]);
      move(4);
      spec_helpers.assert.deepEqual(ranges(), [[[2, 0], [4, 4]]]);
      up();
      spec_helpers.assert.deepEqual(ranges(), [[[2, 0], [4, 4]]]);
      move(5);
      // Unchanged after mouseup.
      spec_helpers.assert.deepEqual(ranges(), [[[2, 0], [4, 4]]]);
    });
    describe('shift-click', () => {
      it('selects a range of lines', () => {
        down(2);
        up();
        down(4, {
          shiftKey: true
        });
        up();
        spec_helpers.assert.deepEqual(ranges(), [[[2, 0], [4, 4]]]);
      });
      it("extends from the range's beginning when the selection is reversed", () => {
        editor.setSelectedBufferRange([[4, 4], [2, 0]], {
          reversed: true
        });
        down(6, {
          shiftKey: true
        });
        spec_helpers.assert.isFalse(editor.getLastSelection().isReversed());
        spec_helpers.assert.deepEqual(editor.getLastSelection().getBufferRange().serialize(), [[2, 0], [6, 4]]);
      });
      it('reverses the selection when extending to a line before it', () => {
        editor.setSelectedBufferRange([[3, 0], [4, 4]]);
        down(1, {
          shiftKey: true
        });
        spec_helpers.assert.isTrue(editor.getLastSelection().isReversed());
        spec_helpers.assert.deepEqual(editor.getLastSelection().getBufferRange().serialize(), [[1, 0], [4, 4]]);
      });
    });
    describe('ctrl- or cmd-click', () => {
      beforeEach(() => {
        down(2);
        down(5, {
          shiftKey: true
        });
        up();
        // [[2, 0], [5, 4]]
      });
      let toggle = row => down(row, {
        metaKey: true
      });
      it('deselects a line at the start of the selection', () => {
        toggle(2);
        spec_helpers.assert.deepEqual(ranges(), [[[3, 0], [5, 4]]]);
      });
      it('deselects a line inside the selection', () => {
        toggle(3);
        spec_helpers.assert.deepEqual(ranges(), [[[2, 0], [2, 4]], [[4, 0], [5, 4]]]);
      });
      it('deselects a line at the end of the selection', () => {
        toggle(5);
        spec_helpers.assert.deepEqual(ranges(), [[[2, 0], [4, 4]]]);
      });
      it('adds a line outside the selection', () => {
        toggle(8);
        spec_helpers.assert.deepEqual(ranges(), [[[2, 0], [5, 4]], [[8, 0], [8, 4]]]);
      });
      it('removes a selection of a single line', () => {
        toggle(7);
        up();
        spec_helpers.assert.deepEqual(ranges(), [[[2, 0], [5, 4]], [[7, 0], [7, 4]]]);
        toggle(7);
        spec_helpers.assert.deepEqual(ranges(), [[[2, 0], [5, 4]]]);
      });
      it('keeps the only selection', () => {
        down(7);
        up();
        spec_helpers.assert.deepEqual(ranges(), [[[7, 0], [7, 4]]]);
        toggle(7);
        spec_helpers.assert.deepEqual(ranges(), [[[7, 0], [7, 4]]]);
      });
    });
    it('does nothing on a click without a buffer row', () => {
      let before = ranges();
      down(NaN);
      spec_helpers.assert.deepEqual(ranges(), before);
      down(undefined);
      spec_helpers.assert.deepEqual(ranges(), before);
    });
  });
  describe('line decorations', () => {
    let view;
    let multiFilePatch;
    beforeEach(async () => {
      multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.setOldFile(f => f.path('path.txt'));
        fp.addHunk(h => {
          h.oldRow(1);
          h.unchanged('0000').added('0001', '0002').deleted('0003').added('0004').added('0005').unchanged('0006');
        });
        fp.addHunk(h => {
          h.oldRow(10);
          h.unchanged('0007').deleted('0008', '0009', '0010').unchanged('0011').added('0012', '0013', '0014').deleted('0015').unchanged('0016').noNewline();
        });
      }).build().multiFilePatch;
      view = renderMFPV({
        multiFilePatch
      });
      await view.ready();
    });
    /** Rows with a line decoration of class `cls`, sorted. */
    let decoratedRows = cls => decoratedScreenRows(view.editor(), {
      type: 'line',
      class: cls
    });
    let layerRows = layer => layer.getMarkers().flatMap(m => {
      let r = m.getRange();
      return Array.from({
        length: r.end.row - r.start.row + 1
      }, (_, i) => r.start.row + i);
    }).sort((a, b) => a - b);
    it('decorates added lines', async () => {
      await spec_helpers.waitForCondition(() => decoratedRows('github-FilePatchView-line--added').length > 0);
      spec_helpers.assert.deepEqual(decoratedRows('github-FilePatchView-line--added'), layerRows(multiFilePatch.getAdditionLayer()));
    });
    it('decorates deleted lines', async () => {
      await spec_helpers.waitForCondition(() => decoratedRows('github-FilePatchView-line--deleted').length > 0);
      spec_helpers.assert.deepEqual(decoratedRows('github-FilePatchView-line--deleted'), layerRows(multiFilePatch.getDeletionLayer()));
    });
    it('decorates the no-newline line', async () => {
      await spec_helpers.waitForCondition(() => decoratedRows('github-FilePatchView-line--nonewline').length > 0);
      spec_helpers.assert.deepEqual(decoratedRows('github-FilePatchView-line--nonewline'), layerRows(multiFilePatch.getNoNewlineLayer()));
    });
  });
  describe('selection change notifications', () => {
    let view;
    let editor;
    beforeEach(async () => {
      let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.setOldFile(f => f.path('0'));
        fp.addHunk(h => h.oldRow(1).unchanged('0').added('1', '2').deleted('3').unchanged('4'));
        fp.addHunk(h => h.oldRow(10).unchanged('5').added('6', '7').deleted('8').unchanged('9'));
      }).addFilePatch(fp => {
        fp.setOldFile(f => f.path('1'));
        fp.addHunk(h => h.oldRow(1).unchanged('10').added('11', '12').deleted('13').unchanged('14'));
        fp.addHunk(h => h.oldRow(10).unchanged('15').added('16', '17').deleted('18').unchanged('19'));
      }).build().multiFilePatch;
      view = renderMFPV({
        multiFilePatch
      });
      await view.ready();
      editor = view.editor();
      view.selectedRowsChanged.reset();
    });
    let last = () => {
      let [rows, mode, multiple] = view.selectedRowsChanged.mostRecentCall.args;
      return [[...rows].sort((a, b) => a - b), mode, multiple];
    };
    // The original's spec expected 'hunk' here only because its harness never
    // re-rendered, so the initial selection's pending mode never cleared. With
    // a controller re-rendering after each report (as here), a later
    // selection change reports line mode, in the original and the port alike.
    it('reports changes to the selected rows', () => {
      editor.setSelectedBufferRange([[5, 1], [6, 2]]);
      spec_helpers.assert.deepEqual(last(), [[6], 'line', false]);
      view.selectedRowsChanged.reset();
      editor.setSelectedBufferRange([[5, 0], [6, 3]]); // Same rows.
      spec_helpers.assert.isFalse(view.selectedRowsChanged.wasCalled);
      editor.setSelectedBufferRange([[4, 0], [6, 3]]); // A different start row.
      spec_helpers.assert.deepEqual(last(), [[6], 'line', false]);
      view.selectedRowsChanged.reset();
      editor.setSelectedBufferRange([[4, 0], [7, 3]]); // A different end row.
      spec_helpers.assert.deepEqual(last(), [[6, 7], 'line', false]);
    });
    it('reports when cursors span more than one file', () => {
      editor.setSelectedBufferRanges([[[5, 0], [5, 0]], [[16, 0], [16, 0]]]);
      spec_helpers.assert.deepEqual(last(), [[16], 'line', true]);
    });
  });
  describe('commands', () => {
    let dispatch = (view, command) => atom.commands.dispatch(view.root(), command);
    let tenLineHunk = (fp, text) => fp.addHunk(h => {
      for (let i = 0; i < 10; i++) h.added(text);
    });
    let calledFor = (spy, target) => spy.argsForCall.some(([arg]) => arg === target);
    it('toggles the mode changes of the selected files', async () => {
      let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.setOldFile(f => f.path('f0'));
        tenLineHunk(fp, 'xxxxx');
      }).addFilePatch(fp => {
        fp.setOldFile(f => f.path('f1'));
        fp.setNewFile(f => f.path('f1').executable());
        tenLineHunk(fp, 'xxxxx');
      }).addFilePatch(fp => {
        fp.setOldFile(f => f.path('f2'));
        tenLineHunk(fp, 'xxxxx');
      }).addFilePatch(fp => {
        fp.setOldFile(f => f.path('f3').executable());
        fp.setNewFile(f => f.path('f3'));
        tenLineHunk(fp, 'xxxxx');
      }).addFilePatch(fp => {
        fp.setOldFile(f => f.path('f4').executable());
        tenLineHunk(fp, 'xxxxx');
      }).build().multiFilePatch;
      let toggleModeChange = jasmine.createSpy('toggleModeChange');
      let view = renderMFPV({
        toggleModeChange,
        multiFilePatch
      });
      await view.ready();
      view.editor().setSelectedBufferRanges([[[5, 0], [5, 2]], [[37, 0], [42, 0]]]);
      dispatch(view, lib_packageConfig.commandName('stage-file-mode-change'));
      let [fp0, fp1, fp2, fp3, fp4] = multiFilePatch.getFilePatches();
      spec_helpers.assert.deepEqual([fp0, fp1, fp2, fp3, fp4].map(fp => calledFor(toggleModeChange, fp)), [false, false, false, true, false]);
    });
    it('toggles the symlink changes of the selected files', async () => {
      let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.status('deleted');
        fp.setOldFile(f => f.path('f0').symlinkTo('elsewhere'));
        fp.nullNewFile();
      }).addFilePatch(fp => {
        fp.status('added');
        fp.nullOldFile();
        fp.setNewFile(f => f.path('f0'));
        tenLineHunk(fp, 'zzzzz');
      }).addFilePatch(fp => {
        fp.setOldFile(f => f.path('f1'));
        tenLineHunk(fp, 'zzzzz');
      }).addFilePatch(fp => {
        fp.status('deleted');
        fp.setOldFile(f => f.path('f2').symlinkTo('somewhere'));
        fp.nullNewFile();
      }).addFilePatch(fp => {
        fp.status('added');
        fp.nullOldFile();
        fp.setNewFile(f => f.path('f2'));
        tenLineHunk(fp, 'zzzzz');
      }).addFilePatch(fp => {
        fp.setOldFile(f => f.path('f3'));
        tenLineHunk(fp, 'zzzzz');
      }).addFilePatch(fp => {
        fp.setOldFile(f => f.path('f4').executable());
        tenLineHunk(fp, 'zzzzz');
      }).build().multiFilePatch;
      let toggleSymlinkChange = jasmine.createSpy('toggleSymlinkChange');
      let view = renderMFPV({
        toggleSymlinkChange,
        multiFilePatch
      });
      await view.ready();
      view.editor().setSelectedBufferRanges([[[0, 0], [2, 2]], [[5, 1], [6, 2]], [[37, 0], [37, 0]]]);
      dispatch(view, lib_packageConfig.commandName('stage-symlink-change'));
      let patches = multiFilePatch.getFilePatches().slice(0, 5);
      spec_helpers.assert.deepEqual(patches.map(fp => calledFor(toggleSymlinkChange, fp)), [true, false, false, false, false]);
    });
    it('offers mode and symlink commands that match the staging status', async () => {
      let multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
        fp.status('deleted');
        fp.setOldFile(f => f.path('f0').symlinkTo('elsewhere'));
        fp.nullNewFile();
      }).addFilePatch(fp => {
        fp.status('added');
        fp.nullOldFile();
        fp.setNewFile(f => f.path('f0'));
        fp.addHunk(h => h.added('0'));
      }).addFilePatch(fp => {
        fp.setOldFile(f => f.path('f1'));
        fp.setNewFile(f => f.path('f1').executable());
        fp.addHunk(h => h.added('0'));
      }).build().multiFilePatch;
      let view = renderMFPV({
        multiFilePatch,
        stagingStatus: 'unstaged'
      });
      await view.ready();
      let offered = () => {
        let names = new Set(atom.commands.findCommands({
          target: view.root()
        }).map(c => c.name));
        return ['stage-file-mode-change', 'stage-symlink-change', 'unstage-file-mode-change', 'unstage-symlink-change'].map(name => names.has(lib_packageConfig.commandName(name)));
      };
      spec_helpers.assert.deepEqual(offered(), [true, true, false, false]);
      view.setProps({
        stagingStatus: 'staged'
      });
      spec_helpers.assert.deepEqual(offered(), [false, false, true, true]);
    });
    it('stages or unstages the selection on core:confirm', async () => {
      let toggleRows = jasmine.createSpy('toggleRows');
      let view = renderMFPV({
        toggleRows
      });
      await view.ready();
      dispatch(view, 'core:confirm');
      spec_helpers.assert.isTrue(toggleRows.wasCalled);
    });
    it('undoes the last discard on core:undo', async () => {
      let undoLastDiscard = jasmine.createSpy('undoLastDiscard');
      let view = renderMFPV({
        undoLastDiscard,
        hasUndoHistory: true,
        itemType: 'ChangedFileItem'
      });
      await view.ready();
      dispatch(view, 'core:undo');
      let [filePatch] = view.props.multiFilePatch.getFilePatches();
      spec_helpers.assert.isTrue(spec_helpers.calledWith(undoLastDiscard, filePatch));
    });
    it('does nothing on core:undo when there is no discard to undo', async () => {
      let undoLastDiscard = jasmine.createSpy('undoLastDiscard');
      let view = renderMFPV({
        undoLastDiscard,
        hasUndoHistory: false
      });
      await view.ready();
      dispatch(view, 'core:undo');
      spec_helpers.assert.isFalse(undoLastDiscard.wasCalled);
    });
    it('discards the selected rows', async () => {
      let discardRows = jasmine.createSpy('discardRows');
      let view = renderMFPV({
        discardRows
      });
      await view.ready();
      view.setProps({
        selectedRows: new Set([1, 2]),
        selectionMode: 'line'
      });
      dispatch(view, lib_packageConfig.commandName('discard-selected-lines'));
      let [rows, mode] = discardRows.mostRecentCall.args;
      spec_helpers.assert.deepEqual([...rows].sort(), [1, 2]);
      spec_helpers.assert.strictEqual(mode, 'line');
    });
    describe('toggling the selection mode', () => {
      let lastReport = view => {
        let [rows, mode] = view.selectedRowsChanged.mostRecentCall.args;
        return [[...rows].sort((a, b) => a - b), mode];
      };
      it('switches from line to hunk mode', async () => {
        let view = renderMFPV();
        await view.ready();
        view.editor().setSelectedBufferRanges([[[2, 0], [2, 0]]]);
        view.setProps({
          selectedRows: new Set([2]),
          selectionMode: 'line'
        });
        view.selectedRowsChanged.reset();
        dispatch(view, lib_packageConfig.commandName('toggle-patch-selection-mode'));
        spec_helpers.assert.deepEqual(lastReport(view), [[1, 2, 3], 'hunk']);
      });
      it('switches from line to hunk mode when no changed rows are selected', async () => {
        let view = renderMFPV();
        await view.ready();
        view.editor().setSelectedBufferRanges([[[5, 0], [5, 2]]]);
        view.setProps({
          selectedRows: new Set(),
          selectionMode: 'line'
        });
        view.selectedRowsChanged.reset();
        dispatch(view, lib_packageConfig.commandName('toggle-patch-selection-mode'));
        spec_helpers.assert.deepEqual(lastReport(view), [[6, 7], 'hunk']);
      });
      it('switches from hunk to line mode', async () => {
        let view = renderMFPV();
        await view.ready();
        view.editor().setSelectedBufferRanges([[[5, 0], [8, 4]]]);
        view.setProps({
          selectedRows: new Set([6, 7]),
          selectionMode: 'hunk'
        });
        view.selectedRowsChanged.reset();
        dispatch(view, lib_packageConfig.commandName('toggle-patch-selection-mode'));
        spec_helpers.assert.deepEqual(lastReport(view), [[6], 'line']);
      });
    });
    it('surfaces focus to the Git tab', async () => {
      let surface = jasmine.createSpy('surface');
      let view = renderMFPV({
        surface
      });
      await view.ready();
      dispatch(view, lib_packageConfig.commandName('surface'));
      spec_helpers.assert.isTrue(surface.wasCalled);
    });
    describe('hunk navigation', () => {
      let multiFilePatch;
      let view;
      beforeEach(async () => {
        multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
          fp.setOldFile(f => f.path('path.txt'));
          fp.addHunk(h => h.oldRow(4).unchanged('0000').added('0001').unchanged('0002'));
          fp.addHunk(h => h.oldRow(10).unchanged('0003').deleted('0004').unchanged('0005'));
          fp.addHunk(h => h.oldRow(20).unchanged('0006').added('0007').unchanged('0008'));
          fp.addHunk(h => h.oldRow(30).unchanged('0009').added('0010').unchanged('0011'));
          fp.addHunk(h => h.oldRow(40).unchanged('0012').deleted('0013', '0014').unchanged('0015'));
        }).build().multiFilePatch;
        view = renderMFPV({
          multiFilePatch
        });
        await view.ready();
      });
      let start = (ranges, rows) => {
        view.editor().setSelectedBufferRanges(ranges);
        view.setProps({
          selectedRows: new Set(rows),
          selectionMode: 'hunk'
        });
        view.selectedRowsChanged.reset();
      };
      let lastReport = () => {
        let [rows, mode] = view.selectedRowsChanged.mostRecentCall.args;
        return [[...rows].sort((a, b) => a - b), mode];
      };
      let ranges = () => view.editor().getSelectedBufferRanges().map(r => r.serialize());
      it('advances the selection to the next hunks', () => {
        start([[[0, 0], [2, 4]], [[6, 0], [8, 4]], [[9, 0], [11, 0]]], [1, 7, 10]);
        dispatch(view, lib_packageConfig.commandName('select-next-hunk'));
        spec_helpers.assert.deepEqual(lastReport(), [[4, 10, 13, 14], 'hunk']);
        spec_helpers.assert.deepEqual(ranges(), [[[3, 0], [5, 4]], [[9, 0], [11, 4]], [[12, 0], [15, 4]]]);
      });
      it('leaves a selected hunk at the end of the patch in place', () => {
        start([[[3, 0], [5, 4]], [[12, 0], [15, 4]]], [4, 13, 14]);
        dispatch(view, lib_packageConfig.commandName('select-next-hunk'));
        spec_helpers.assert.deepEqual(lastReport(), [[7, 13, 14], 'hunk']);
        spec_helpers.assert.deepEqual(ranges(), [[[6, 0], [8, 4]], [[12, 0], [15, 4]]]);
      });
      it('retreats the selection to the previous hunks', () => {
        start([[[3, 0], [5, 4]], [[9, 0], [11, 4]], [[12, 0], [15, 4]]], [4, 10, 13, 14]);
        dispatch(view, lib_packageConfig.commandName('select-previous-hunk'));
        spec_helpers.assert.deepEqual(lastReport(), [[1, 7, 10], 'hunk']);
        spec_helpers.assert.deepEqual(ranges(), [[[0, 0], [2, 4]], [[6, 0], [8, 4]], [[9, 0], [11, 4]]]);
      });
      it('leaves a selected hunk at the start of the patch in place', () => {
        start([[[0, 0], [2, 4]], [[12, 0], [15, 4]]], [4, 10, 13, 14]);
        dispatch(view, lib_packageConfig.commandName('select-previous-hunk'));
        spec_helpers.assert.deepEqual(lastReport(), [[1, 10], 'hunk']);
        spec_helpers.assert.deepEqual(ranges(), [[[0, 0], [2, 4]], [[9, 0], [11, 4]]]);
      });
    });
    describe('jump to file', () => {
      let multiFilePatch;
      let openFile;
      let view;
      beforeEach(async () => {
        multiFilePatch = spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
          fp.setOldFile(f => f.path('path.txt'));
          fp.addHunk(h => h.oldRow(2).unchanged('0000').added('0001').unchanged('0002'));
          fp.addHunk(h => h.oldRow(10).unchanged('0003').added('0004', '0005').deleted('0006').unchanged('0007').added('0008').deleted('0009').unchanged('0010'));
        }).addFilePatch(fp => {
          fp.setOldFile(f => f.path('other.txt'));
          fp.addHunk(h => h.oldRow(10).unchanged('0011').added('0012').unchanged('0013'));
        }).build().multiFilePatch;
        openFile = jasmine.createSpy('openFile');
        view = renderMFPV({
          multiFilePatch,
          openFile
        });
        await view.ready();
      });
      /** Each `openFile` call as [filePatch, serialized positions, pending]. */
      let opened = () => openFile.argsForCall.map(([fp, positions, pending]) => [fp, positions.map(p => atom$1.Point.fromObject(p).serialize()), pending]);
      let jump = () => dispatch(view, lib_packageConfig.commandName('jump-to-file'));
      let fp0 = () => multiFilePatch.getFilePatches()[0];
      let fp1 = () => multiFilePatch.getFilePatches()[1];
      it('opens the file at an unchanged row', () => {
        view.editor().setCursorBufferPosition([7, 2]);
        jump();
        spec_helpers.assert.deepEqual(opened(), [[fp0(), [[13, 2]], true]]);
      });
      it('opens the file at an added row', () => {
        view.editor().setCursorBufferPosition([8, 3]);
        jump();
        spec_helpers.assert.deepEqual(opened(), [[fp0(), [[14, 3]], true]]);
      });
      it('opens a deleted row at the start of the nearest earlier added or unchanged row', () => {
        view.editor().setCursorBufferPosition([9, 2]);
        jump();
        spec_helpers.assert.deepEqual(opened(), [[fp0(), [[15, 0]], true]]);
      });
      it('keeps multiple cursors, merging any that land together', () => {
        let editor = view.editor();
        editor.setCursorBufferPosition([3, 2]);
        editor.addCursorAtBufferPosition([4, 2]);
        editor.addCursorAtBufferPosition([1, 3]);
        editor.addCursorAtBufferPosition([9, 2]);
        editor.addCursorAtBufferPosition([9, 3]);
        jump();
        spec_helpers.assert.deepEqual(opened(), [[fp0(), [[10, 2], [11, 2], [2, 3], [15, 0]], true]]);
      });
      it('opens editors that are not pending when opening several files', () => {
        view.editor().setSelectedBufferRanges([[[4, 0], [4, 0]], [[12, 0], [12, 0]]]);
        jump();
        spec_helpers.assert.deepEqual(opened().sort((a, b) => a[0] === fp0() ? -1 : b[0] === fp0() ? 1 : 0), [[fp0(), [[11, 0]], false], [fp1(), [[10, 0]], false]]);
      });
      describe("from a file header's Jump To File button", () => {
        let clickJump = path => view.header(path).querySelector('.github-FilePatchHeaderView-jumpToFileButton').click();
        it('opens the file at the selection within it', () => {
          view.editor().setSelectedBufferRanges([[[4, 0], [4, 0]]]);
          clickJump('path.txt');
          spec_helpers.assert.deepEqual(opened(), [[fp0(), [[11, 0]], true]]);
        });
        it('opens a file without a selection at the start of its first hunk', () => {
          view.editor().setSelectedBufferRanges([[[4, 0], [4, 0]]]);
          clickJump('other.txt');
          let firstHunkRow = fp1().getHunks()[0].getNewStartRow() - 1;
          spec_helpers.assert.deepEqual(opened(), [[fp1(), [[firstHunkRow, 0]], true]]);
        });
      });
    });
  });
});
