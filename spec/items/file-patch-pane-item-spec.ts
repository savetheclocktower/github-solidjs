import { TextEditor } from 'atom';

import FilePatchPaneItem from '../../lib/items/file-patch-pane-item';
import { assert, waitForCondition } from '../helpers';

class TestItem extends FilePatchPaneItem {
  getTitle() {
    return 'Test';
  }
  getWorkingDirectory() {
    return '/tmp/repo';
  }
}

describe('FilePatchPaneItem', () => {
  let item: TestItem;
  let editor: TextEditor;
  let hasFocus = () => editor.getElement().contains(document.activeElement);
  let nextFrame = () =>
    new Promise((resolve) => requestAnimationFrame(resolve));

  // The view reports the editor before its element is attached, the way
  // `AtomTextEditor` does; this attaches it afterward.
  let embedThenAttach = () => {
    item.didEmbedTextEditor(editor);
    jasmine.attachToDOM(editor.getElement());
  };

  beforeEach(() => {
    jasmine.useRealClock();
    item = new TestItem('atom-github://test');
    editor = new TextEditor();
  });

  afterEach(() => {
    item.destroy();
    editor.destroy();
  });

  it('focuses an editor that is already embedded', () => {
    embedThenAttach();

    item.focus();

    assert.isTrue(hasFocus());
  });

  // Regression: the focus was requested before the editor was on the page,
  // so diving into a diff left keyboard focus behind.
  it('focuses the editor once it is embedded, if asked to earlier', async () => {
    item.focus();
    embedThenAttach();

    await waitForCondition(hasFocus, 'the editor to have focus', 2000);
  });

  it('does not focus the editor if focus was not requested', async () => {
    embedThenAttach();

    await nextFrame();
    await nextFrame();
    assert.isFalse(hasFocus());
  });

  it('honors `preventFocus` called right after the editor is embedded', async () => {
    item.focus();
    embedThenAttach();
    item.preventFocus();

    await nextFrame();
    await nextFrame();
    assert.isFalse(hasFocus());
  });
});
