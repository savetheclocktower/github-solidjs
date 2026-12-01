import { TextEditor } from 'atom';
import dedent from 'dedent';
import { createSignal } from 'solid-js';

import MultiFilePatch from '../../lib/models/patch/multi-file-patch';
import { configKey } from '../../lib/package-config';
import PatchPreviewView from '../../lib/views/patch-preview-view';

import { multiFilePatchBuilder } from '../builder/patch';
import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the original read the component's `previewPatchBuffer` state
// and its `Decoration`/`Gutter` children; these read the rendered editor's
// buffer, decorations, and gutters.

/** The (screen) rows covered by decorations matching `match`, layers included. */
function decoratedRows(editor: TextEditor, match: { type: string; class?: string; gutterName?: string }) {
  let state = (editor as unknown as {
    decorationsStateForScreenRowRange(
      start: number,
      end: number
    ): Record<string, { properties: Record<string, unknown>; screenRange: { start: { row: number }; end: { row: number } } }>;
  }).decorationsStateForScreenRowRange(0, editor.getScreenLineCount());
  let rows = new Set<number>();
  for (let { properties, screenRange } of Object.values(state)) {
    if (Object.entries(match).some(([key, value]) => properties[key] !== value)) continue;
    for (let row = screenRange.start.row; row <= screenRange.end.row; row++) rows.add(row);
  }
  return [...rows].sort((a, b) => a - b);
}

function buildPatch(line2 = '002') {
  return multiFilePatchBuilder()
    .addFilePatch((fp) => {
      fp.setOldFile((f) => f.path('file.txt'));
      fp.addHunk((h) => h.unchanged('000').added('001', line2).deleted('003', '004'));
      fp.addHunk((h) => h.unchanged('005').deleted('006').added('007').unchanged('008'));
    })
    .build().multiFilePatch;
}

describe('PatchPreviewView', () => {
  function build({ diffRow = 3, maxRowCount = 4, multiFilePatch = buildPatch() } = {}) {
    let [patch, setPatch] = createSignal<MultiFilePatch>(multiFilePatch);
    let result = renderWithPulsar(() => (
      <PatchPreviewView multiFilePatch={patch()} fileName="file.txt" diffRow={diffRow} maxRowCount={maxRowCount} />
    ));
    let editor = () =>
      (result.container.querySelector('atom-text-editor') as unknown as { getModel(): TextEditor }).getModel();
    return { ...result, editor, setPatch };
  }

  it('builds and renders sub-PatchBuffer content within a TextEditor', () => {
    let { editor } = build({ diffRow: 5, maxRowCount: 4 });
    assert.strictEqual(
      editor().getText(),
      dedent`
        001
        002
        003
        004
      `
    );
  });

  it('retains its buffer, adopting new content if the MultiFilePatch changes', () => {
    let { editor, setPatch } = build({ diffRow: 4, maxRowCount: 4 });
    let buffer = editor().getBuffer();
    assert.strictEqual(
      buffer.getText(),
      dedent`
        000
        001
        002
        003
      `
    );

    setPatch(buildPatch('changed'));
    assert.strictEqual(editor().getBuffer(), buffer);
    assert.strictEqual(
      buffer.getText(),
      dedent`
        000
        001
        changed
        003
      `
    );
  });

  it('decorates the addition and deletion marker layers', () => {
    let { editor } = build({ diffRow: 5, maxRowCount: 4 });
    assert.deepEqual(decoratedRows(editor(), { type: 'line', class: 'github-FilePatchView-line--added' }), [0, 1]);
    assert.deepEqual(decoratedRows(editor(), { type: 'line', class: 'github-FilePatchView-line--deleted' }), [2, 3]);
  });

  it('includes a diff icon gutter when enabled', () => {
    atom.config.set(configKey('showDiffIconGutter'), true);
    let { editor } = build({ diffRow: 5, maxRowCount: 4 });

    let gutter = editor().gutterWithName('diff-icons')!;
    assert.isNotNull(gutter);
    assert.strictEqual((gutter as any).type, 'line-number');
    assert.strictEqual((gutter as any).className, 'icons');
    assert.strictEqual((gutter as any).labelFn(), ' ');
    assert.deepEqual(
      decoratedRows(editor(), {
        type: 'line-number',
        gutterName: 'diff-icons',
        class: 'github-FilePatchView-line--added'
      }),
      [0, 1]
    );
  });

  it('omits the diff icon gutter when disabled', () => {
    atom.config.set(configKey('showDiffIconGutter'), false);
    let { editor } = build();
    assert.isNull(editor().gutterWithName('diff-icons'));
  });
});
