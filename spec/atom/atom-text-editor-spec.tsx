import { TextBuffer, TextEditor, TextEditorElement } from 'atom';
import { createSignal } from 'solid-js';

import AtomTextEditor from '../../lib/atom/atom-text-editor';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: refs are callbacks (`refModel` for the TextEditor, `ref` for
// its element) instead of RefHolders, and there's no component instance.
// "Focuses its editor element" focuses the element the `ref` reports.
// Dropped: "returns undefined if the current model is unavailable" (a
// RefHolder API) and "detects DOM node membership" (an instance method).

describe('AtomTextEditor', () => {
  let isTextEditor = (value: unknown) => atom.workspace.isTextEditor(value as never);

  /** Renders an editor; returns the model and element it reported. */
  function build(props: Partial<Parameters<typeof AtomTextEditor>[0]> = {}) {
    let model: TextEditor | undefined;
    let element: TextEditorElement | undefined;
    let result = renderWithPulsar(() => (
      <AtomTextEditor refModel={(m) => (model = m)} ref={(e) => (element = e)} {...props} />
    ));
    return { ...result, model: () => model!, element: () => element! };
  }

  it('creates a text editor element', () => {
    let { container, model } = build();
    let children = container.querySelector('.github-AtomTextEditor-container')!.children;
    assert.lengthOf(children, 1);
    let child = children[0] as TextEditorElement;
    assert.isTrue(isTextEditor(child.getModel()));
    assert.strictEqual(child.getModel(), model());
  });

  it('reports its model through refModel', () => {
    let { model } = build();
    assert.isTrue(isTextEditor(model()));
  });

  it('reports its element through ref', () => {
    let { model, element } = build();
    assert.strictEqual(element(), model().getElement());
    assert.strictEqual(element().getModel(), model());
  });

  it('works without any refs', () => {
    let { container } = renderWithPulsar(() => <AtomTextEditor />);
    let child = container.querySelector<TextEditorElement>('atom-text-editor')!;
    assert.isTrue(isTextEditor(child.getModel()));
  });

  it('configures the created text editor with props', () => {
    let { model } = build({
      mini: true,
      readOnly: true,
      placeholderText: 'hooray',
      lineNumberGutterVisible: false,
      autoWidth: true,
      autoHeight: false
    });
    let editor = model() as TextEditor & {
      isMini(): boolean;
      lineNumberGutter: { isVisible(): boolean };
      getAutoWidth(): boolean;
      getAutoHeight(): boolean;
    };
    assert.isTrue(editor.isMini());
    assert.isTrue(editor.isReadOnly());
    assert.strictEqual(editor.getPlaceholderText(), 'hooray');
    assert.isFalse(editor.lineNumberGutter.isVisible());
    assert.isTrue(editor.getAutoWidth());
    assert.isFalse(editor.getAutoHeight());
  });

  it('accepts a precreated buffer', () => {
    let buffer = new TextBuffer();
    buffer.setText('precreated');
    let { model } = build({ buffer });
    assert.strictEqual(model().getText(), 'precreated');
    buffer.setText('changed');
    assert.strictEqual(model().getText(), 'changed');
  });

  it('mounts with all text preselected on request', () => {
    let buffer = new TextBuffer();
    buffer.setText('precreated\ntwo lines\n');
    let { model } = build({ buffer, preselect: true });
    assert.strictEqual(model().getText(), 'precreated\ntwo lines\n');
    assert.strictEqual(model().getSelectedText(), 'precreated\ntwo lines\n');
  });

  it('updates changed attributes on re-render', () => {
    let [readOnly, setReadOnly] = createSignal(true);
    let model: TextEditor | undefined;
    renderWithPulsar(() => <AtomTextEditor refModel={(m) => (model = m)} readOnly={readOnly()} />);
    assert.isTrue(model!.isReadOnly());
    setReadOnly(false);
    assert.isFalse(model!.isReadOnly());
  });

  it('destroys its text editor on unmount', () => {
    let { model, unmount } = build({ readOnly: true });
    let destroy = spyOn(model(), 'destroy').andCallThrough();
    unmount();
    assert.isTrue(destroy.wasCalled);
  });

  describe('event subscriptions', () => {
    let handler: jasmine.Spy;
    let buffer: TextBuffer;

    beforeEach(() => {
      handler = jasmine.createSpy('handler');
      buffer = new TextBuffer({ text: 'one\ntwo\nthree\nfour\nfive\n' });
    });

    it('defaults to no-op handlers', () => {
      let { model } = build({ buffer });
      let editor = model();
      editor.setCursorBufferPosition([2, 3]);
      editor.addSelectionForBufferRange([[1, 0], [3, 3]]);
      let [selection] = editor.getSelections();
      selection.setBufferRange([[2, 2], [2, 3]]);
      editor.setSelectedBufferRange([[1, 0], [1, 2]]);
    });

    it('triggers didChangeCursorPosition when the cursor position changes', () => {
      let { model } = build({ buffer, didChangeCursorPosition: handler });
      model().setCursorBufferPosition([2, 3]);
      assert.isTrue(handler.wasCalled);
      assert.deepEqual(handler.mostRecentCall.args[0].newBufferPosition.serialize(), [2, 3]);

      handler.reset();
      model().setCursorBufferPosition([2, 3]);
      assert.isFalse(handler.wasCalled);
    });

    it('triggers didAddSelection when a selection is added', () => {
      let { model } = build({ buffer, didAddSelection: handler });
      model().addSelectionForBufferRange([[1, 0], [3, 3]]);
      assert.isTrue(handler.wasCalled);
      assert.deepEqual(handler.mostRecentCall.args[0].getBufferRange().serialize(), [[1, 0], [3, 3]]);
    });

    it("triggers didChangeSelectionRange when an existing selection's range is altered", () => {
      let { model } = build({ buffer, didChangeSelectionRange: handler });
      model().setSelectedBufferRange([[2, 0], [2, 1]]);
      let [selection] = model().getSelections();
      assert.isTrue(handler.wasCalled);

      handler.reset();
      selection.setBufferRange([[2, 2], [2, 3]]);
      assert.isTrue(handler.wasCalled);
      let payload = handler.mostRecentCall.args[0];
      assert.deepEqual(payload.oldBufferRange.serialize(), [[2, 0], [2, 1]]);
      assert.deepEqual(payload.oldScreenRange.serialize(), [[2, 0], [2, 1]]);
      assert.deepEqual(payload.newBufferRange.serialize(), [[2, 2], [2, 3]]);
      assert.deepEqual(payload.newScreenRange.serialize(), [[2, 2], [2, 3]]);
      assert.strictEqual(payload.selection, selection);
    });

    it('triggers didDestroySelection when an existing selection is destroyed', () => {
      let { model } = build({ buffer, didDestroySelection: handler });
      model().setSelectedBufferRanges([
        [[2, 0], [2, 1]],
        [[3, 0], [3, 1]]
      ]);
      let selection1 = model().getSelections()[1];
      assert.isFalse(handler.wasCalled);
      model().setSelectedBufferRange([[1, 0], [1, 2]]);
      assert.isTrue(handler.wasCalled);
      assert.strictEqual(handler.mostRecentCall.args[0], selection1);
    });
  });

  describe('hideEmptiness', () => {
    let EMPTY = 'github-AtomTextEditor-empty';

    it('adds the github-AtomTextEditor-empty class when constructed with an empty TextBuffer', () => {
      let { element } = build({ buffer: new TextBuffer(), hideEmptiness: true });
      assert.isTrue(element().classList.contains(EMPTY));
    });

    it('removes the github-AtomTextEditor-empty class when constructed with a non-empty TextBuffer', () => {
      let { element } = build({ buffer: new TextBuffer({ text: 'nonempty\n' }), hideEmptiness: true });
      assert.isFalse(element().classList.contains(EMPTY));
    });

    it('adds and removes the github-AtomTextEditor-empty class as its TextBuffer becomes empty and non-empty', () => {
      let buffer = new TextBuffer({ text: 'nonempty\n...to start with\n' });
      let { element } = build({ buffer, hideEmptiness: true });
      assert.isFalse(element().classList.contains(EMPTY));
      buffer.setText('');
      assert.isTrue(element().classList.contains(EMPTY));
      buffer.setText('asdf\n');
      assert.isFalse(element().classList.contains(EMPTY));
    });
  });

  it('focuses its editor element', () => {
    let { element, model } = build();
    element().focus();
    assert.isTrue(element().hasFocus());
    assert.strictEqual(element().getModel(), model());
  });
});
