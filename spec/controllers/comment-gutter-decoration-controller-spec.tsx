import { fireEvent } from '@solidjs/testing-library';
import { Decoration, TextEditor } from 'atom';

import CommentGutterDecorationController from '../../lib/controllers/comment-gutter-decoration-controller';
import ReviewsItem from '../../lib/items/reviews-item';
import { getEndpoint } from '../../lib/models/endpoint';
import { COMMENT_ICON_GUTTER } from '../../lib/package-config';

import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the decoration is read from the editor, and the reviews item
// returned by `workspace.open` is a real ReviewsItem. Dropped: the
// "open-review-thread" event (telemetry).

describe('CommentGutterDecorationController', () => {
  let editor: TextEditor;

  beforeEach(async () => {
    jasmine.useRealClock();
    editor = (await atom.workspace.open()) as TextEditor;
    editor.setText(Array.from({ length: 500 }, (_, i) => `line ${i}`).join('\n'));
  });

  let build = () =>
    renderWithPulsar(() => (
      <CommentGutterDecorationController
        editor={editor}
        commentRow={420}
        threadId="my-thread-will-go-on"
        extraClasses={['celine', 'dion']}
        endpoint={getEndpoint('github.com')}
        owner="owner"
        repo="repo"
        number={1337}
        workdir="dir/path"
      />
    ));
  let gutterDecoration = () =>
    editor.getDecorations({ type: 'gutter' } as never).find((d: Decoration) => (d.getProperties() as { gutterName?: string }).gutterName === COMMENT_ICON_GUTTER);

  it('decorates the comment gutter', () => {
    build();
    editor.addGutter({ name: COMMENT_ICON_GUTTER });
    let decoration = gutterDecoration()!;
    // Pulsar clips the marker's Infinity column to the line's length.
    let range = decoration.getMarker().getBufferRange();
    assert.deepEqual([range.start.toArray(), range.end.row], [[420, 0], 420]);
    let properties = decoration.getProperties() as { class: string; item: HTMLElement };
    for (let name of ['celine', 'dion', 'github-editorCommentGutterIcon']) {
      assert.include(properties.class.split(' '), name);
    }
    assert.lengthOf(properties.item.querySelectorAll('button.icon.icon-comment'), 1);
  });

  it('opens review dock and jumps to thread when clicked', async () => {
    let item = new ReviewsItem(ReviewsItem.buildURI({ host: 'github.com', owner: 'owner', repo: 'repo', number: 1337, workdir: 'dir/path' }));
    let jumpToThread = spyOn(item, 'jumpToThread');
    let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve(item) as never);
    build();
    editor.addGutter({ name: COMMENT_ICON_GUTTER });
    fireEvent.click((gutterDecoration()!.getProperties() as { item: HTMLElement }).item.querySelector('button.icon-comment')!);
    assert.deepEqual(open.mostRecentCall.args, [
      ReviewsItem.buildURI({ host: 'github.com', owner: 'owner', repo: 'repo', number: 1337, workdir: 'dir/path' }),
      { searchAllPanes: true }
    ]);
    await waitForCondition(() => jumpToThread.wasCalled, 'the jump');
    assert.strictEqual(jumpToThread.mostRecentCall.args[0], 'my-thread-will-go-on');
  });
});
