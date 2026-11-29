import { fireEvent } from '@solidjs/testing-library';
import { TextEditor } from 'atom';

import type { EditorThread } from '../../lib/controllers/comment-decorations-controller';
import EditorCommentDecorationsController from '../../lib/controllers/editor-comment-decorations-controller';
import ReviewsItem from '../../lib/items/reviews-item';
import type { CommentTranslationBundle } from '../../lib/models/comment-position';
import { getEndpoint } from '../../lib/models/endpoint';
import { COMMENT_ICON_GUTTER } from '../../lib/package-config';

import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: threads carry their root comment's diff `position` (with no
// `line`, so the diff translation is used), and markers are read from the
// editor's decorations. "Updates rendered marker positions" edits the buffer
// instead of calling the marker's didChange.

describe('EditorCommentDecorationsController', () => {
  let editor: TextEditor;

  beforeEach(async () => {
    jasmine.useRealClock();
    editor = (await atom.workspace.open()) as TextEditor;
    editor.setText(Array.from({ length: 30 }, (_, i) => `line ${i}`).join('\n'));
    editor.addGutter({ name: COMMENT_ICON_GUTTER });
  });

  let thread = (threadID: string, position: number | null): EditorThread => ({
    threadID,
    rootCommentID: `root-${threadID}`,
    rootComment: { position, line: null },
    diffSide: 'RIGHT',
    nativeRelPath: 'file.txt'
  });
  let bundle = (entries: Array<[number, number]>, removed = false): CommentTranslationBundle => ({
    diffToFilePosition: new Map(entries),
    fileTranslations: null,
    removed,
    digest: null
  });

  function build(threads: EditorThread[], translations: CommentTranslationBundle | undefined, overrides: object = {}) {
    return renderWithPulsar(() => (
      <EditorCommentDecorationsController
        editor={editor}
        endpoint={getEndpoint('github.com')}
        owner="owner"
        repo="repo"
        number={123}
        workdir="/some/dir"
        threads={threads}
        translations={translations}
        {...overrides}
      />
    ));
  }
  let highlights = () => editor.getLineDecorations({ class: 'github-editorCommentHighlight' } as never);
  let highlightedRows = () => highlights().map((d) => d.getMarker().getBufferRange().start.row).sort((a, b) => a - b);
  let gutterRows = () =>
    editor
      .getDecorations({ type: 'gutter' } as never)
      .map((d) => d.getMarker().getBufferRange().start.row)
      .sort((a, b) => a - b);

  it('renders nothing if no position translations are available for this path', () => {
    build([thread('thread0', 4)], undefined);
    assert.lengthOf(editor.getDecorations({ class: 'github-editorCommentHighlight' } as never), 0);
    assert.lengthOf(editor.getDecorations({ type: 'block' } as never), 0);
  });

  it('creates a marker and decoration controller for each comment thread at its translated line position', () => {
    build(
      [thread('thread0', 4), thread('thread1', 10), thread('thread2', 20), thread('thread3', null)],
      bundle([[4, 7], [10, 13]])
    );
    assert.deepEqual(highlightedRows(), [6, 12]);
    assert.deepEqual(gutterRows(), [6, 12]);
  });

  it('creates a line decoration for each line with a comment', () => {
    build([thread('thread0', 4), thread('thread1', 10)], bundle([[4, 5], [10, 11]]));
    assert.lengthOf(highlights(), 2);
  });

  it('updates rendered marker positions as the underlying buffer is modified', () => {
    build([thread('thread0', 4)], bundle([[4, 4]]));
    assert.deepEqual(highlightedRows(), [3]);
    editor.setTextInBufferRange([[0, 0], [0, 0]], 'new\nlines\n');
    assert.deepEqual(highlightedRows(), [5]);
  });

  it('creates a block decoration if the diff was too large to parse', async () => {
    let item = new ReviewsItem(ReviewsItem.buildURI({ host: 'github.enterprise.horse', owner: 'some-owner', repo: 'a-repo', number: 400, workdir: '/some/dir' }));
    let jumpToThread = spyOn(item, 'jumpToThread');
    let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve(item) as never);
    build([thread('thread0', 4), thread('thread1', 10)], bundle([], true), {
      endpoint: getEndpoint('github.enterprise.horse'),
      owner: 'some-owner',
      repo: 'a-repo',
      number: 400
    });
    assert.lengthOf(highlights(), 0);
    let blocks = editor.getDecorations({ type: 'block' } as never);
    assert.lengthOf(blocks, 1);

    fireEvent.click((blocks[0].getProperties() as { item: HTMLElement }).item.querySelector('button')!);
    assert.deepEqual(open.mostRecentCall.args, [
      ReviewsItem.buildURI({ host: 'github.enterprise.horse', owner: 'some-owner', repo: 'a-repo', number: 400, workdir: '/some/dir' }),
      { searchAllPanes: true }
    ]);
    await waitForCondition(() => jumpToThread.wasCalled, 'the jump');
    assert.strictEqual(jumpToThread.mostRecentCall.args[0], 'thread0');
  });
});
