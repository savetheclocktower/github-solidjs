import { DisplayMarker, DisplayMarkerLayer, Range, TextEditor } from 'atom';
import { createSignal, JSX, useContext } from 'solid-js';

import AtomTextEditor, { TextEditorContext } from '../../lib/atom/atom-text-editor';
import Decoration from '../../lib/atom/decoration';
import Marker from '../../lib/atom/marker';
import MarkerLayer from '../../lib/atom/marker-layer';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: a Decoration's editor and type are fixed for its lifetime (a
// different editor or type means a new Decoration), so "destroys and
// re-creates its decoration" changes the class instead of the type.
// Dropped: "creates a new decoration on a different TextEditor and marker"
// and "does not create a decoration when the Marker is not on the
// TextEditor", which change the editor of a live Decoration. MarkerLayer
// takes its editor from an enclosing AtomTextEditor only, so the "parent
// MarkerLayer on a prop-provided TextEditor" case passes the layer as
// `decorable` instead. An invalid `gutterName` throws during render.

type DecorationManager = { layerDecorationsByMarkerLayer: Map<DisplayMarkerLayer, Set<unknown>> };

/** Hands the enclosing AtomTextEditor's editor to `children`. */
function InEditor(props: { children: (editor: TextEditor) => JSX.Element }) {
  let context = useContext(TextEditorContext)!;
  return <>{props.children(context.editor)}</>;
}

describe('Decoration', () => {
  let editor: TextEditor;
  let marker: DisplayMarker;

  beforeEach(async () => {
    jasmine.useRealClock();
    editor = (await atom.workspace.open()) as TextEditor;
    editor.setText(Array.from({ length: 12 }, (_, i) => `line ${i}`).join('\n'));
    marker = editor.markBufferRange([[2, 0], [6, 0]]);
  });

  it('decorates its marker on render', () => {
    renderWithPulsar(() => <Decoration editor={editor} decorable={marker} type="line" position="head" class="something" />);
    assert.lengthOf(editor.getLineDecorations({ position: 'head', class: 'something' } as never), 1);
  });

  describe('with a subtree', () => {
    let decorateMarker: jasmine.Spy;

    beforeEach(() => {
      decorateMarker = spyOn(editor, 'decorateMarker').andCallThrough();
    });

    it('creates a block decoration', () => {
      renderWithPulsar(() => (
        <Decoration editor={editor} decorable={marker} type="block" class="parent">
          <div class="decoration-subtree">This is a subtree</div>
        </Decoration>
      ));
      let [target, options] = decorateMarker.calls[0].args;
      assert.strictEqual(target, marker);
      assert.strictEqual(options.type, 'block');
      let element = options.item as HTMLElement;
      assert.strictEqual(element.className, 'react-atom-decoration parent');
      let child = element.querySelector('.decoration-subtree')!;
      assert.strictEqual(child.textContent, 'This is a subtree');
    });

    it('creates an overlay decoration', () => {
      renderWithPulsar(() => (
        <Decoration editor={editor} decorable={marker} type="overlay">
          <div class="decoration-subtree">This is a subtree</div>
        </Decoration>
      ));
      let [target, options] = decorateMarker.calls[0].args;
      assert.strictEqual(target, marker);
      assert.strictEqual(options.type, 'overlay');
      assert.strictEqual((options.item as HTMLElement).querySelector('.decoration-subtree')!.textContent, 'This is a subtree');
    });

    it('decorates a gutter after it has been created in the editor', () => {
      let gutterName = 'rubin-starset-memorial-gutter';
      renderWithPulsar(() => (
        <Decoration editor={editor} decorable={marker} type="gutter" gutterName={gutterName}>
          <div class="decoration-subtree">This is a subtree</div>
        </Decoration>
      ));
      assert.isNull(editor.gutterWithName(gutterName));
      assert.isFalse(decorateMarker.wasCalled);

      editor.addGutter({ name: gutterName });
      assert.isTrue(decorateMarker.wasCalled);
      let [target, options] = decorateMarker.calls[0].args;
      assert.strictEqual(target, marker);
      assert.strictEqual(options.type, 'gutter');
      assert.strictEqual(options.gutterName, gutterName);
      assert.strictEqual((options.item as HTMLElement).querySelector('.decoration-subtree')!.textContent, 'This is a subtree');
    });

    it('does not decorate a non-existent gutter', () => {
      let gutterName = 'rubin-starset-memorial-gutter';
      renderWithPulsar(() => (
        <Decoration editor={editor} decorable={marker} type="gutter" gutterName={gutterName}>
          <div class="decoration-subtree">This is a subtree</div>
        </Decoration>
      ));
      editor.addGutter({ name: 'another-gutter-name' });
      assert.isFalse(decorateMarker.wasCalled);
      assert.isNull(editor.gutterWithName(gutterName));
    });

    it('throws an error if `gutterName` prop is not supplied for gutter decorations', () => {
      assert.throws(
        () =>
          renderWithPulsar(() => (
            <Decoration editor={editor} decorable={marker} type="gutter">
              <div class="decoration-subtree">This is a subtree</div>
            </Decoration>
          )),
        /You are trying to decorate a gutter but did not supply/
      );
    });
  });

  describe('when props update', () => {
    it('creates a new decoration on a different Marker', () => {
      let [decorable, setDecorable] = createSignal(marker);
      renderWithPulsar(() => <Decoration editor={editor} decorable={decorable()} type="line" class="pretty" />);
      let [original] = editor.getLineDecorations({ class: 'pretty' } as never);
      assert.isDefined(original);

      let newMarker = editor.markBufferRange([[1, 0], [3, 0]]);
      setDecorable(newMarker);
      assert.isTrue(original.isDestroyed());
      let decorations = editor.getLineDecorations({ class: 'pretty' } as never);
      assert.lengthOf(decorations, 1);
      assert.strictEqual(decorations[0].getMarker(), newMarker);
    });

    it('destroys and re-creates its decoration', () => {
      let [className, setClassName] = createSignal('pretty');
      renderWithPulsar(() => <Decoration editor={editor} decorable={marker} type="line" class={className()} />);
      let [original] = editor.getLineDecorations({ class: 'pretty' } as never);
      setClassName('prettier');
      assert.isTrue(original.isDestroyed());
      assert.lengthOf(editor.getLineDecorations({ class: 'prettier' } as never), 1);
    });
  });

  it('destroys its decoration on unmount', () => {
    let { unmount } = renderWithPulsar(() => <Decoration editor={editor} decorable={marker} type="line" class="whatever" />);
    assert.lengthOf(editor.getLineDecorations({ class: 'whatever' } as never), 1);
    unmount();
    assert.lengthOf(editor.getLineDecorations({ class: 'whatever' } as never), 0);
  });

  it('decorates a parent Marker on a parent TextEditor', () => {
    let theEditor: TextEditor | undefined;
    renderWithPulsar(() => (
      <AtomTextEditor refModel={(e) => (theEditor = e)}>
        <Marker bufferRange={Range.fromObject([[0, 0], [0, 0]])}>
          <Decoration type="line" class="whatever" position="head" />
        </Marker>
      </AtomTextEditor>
    ));
    assert.lengthOf(theEditor!.getLineDecorations({ position: 'head', class: 'whatever' } as never), 1);
  });

  it('decorates a parent MarkerLayer on a parent TextEditor', () => {
    let theEditor: TextEditor | undefined;
    let layerID: number | undefined;
    renderWithPulsar(() => (
      <AtomTextEditor refModel={(e) => (theEditor = e)}>
        <MarkerLayer handleID={(id) => (layerID = id)}>
          <Marker bufferRange={Range.fromObject([[0, 0], [0, 0]])} />
          <Decoration type="line" class="something" />
        </MarkerLayer>
      </AtomTextEditor>
    ));
    let theLayer = theEditor!.getMarkerLayer(String(layerID))!;
    let manager = (theEditor as unknown as { decorationManager: DecorationManager }).decorationManager;
    assert.strictEqual(manager.layerDecorationsByMarkerLayer.get(theLayer)!.size, 1);
  });

  it('decorates a parent Marker on a prop-provided TextEditor', () => {
    renderWithPulsar(() => (
      <Marker editor={editor} bufferRange={Range.fromObject([[0, 0], [1, 0]])}>
        <Decoration editor={editor} type="line" class="something" />
      </Marker>
    ));
    assert.lengthOf(editor.getLineDecorations({ class: 'something' } as never), 1);
  });

  it('decorates a MarkerLayer on a prop-provided TextEditor', () => {
    let layer = editor.addMarkerLayer();
    layer.markBufferRange([[0, 0], [0, 0]]);
    renderWithPulsar(() => <Decoration editor={editor} decorable={layer} type="line" class="something" />);
    let manager = (editor as unknown as { decorationManager: DecorationManager }).decorationManager;
    assert.strictEqual(manager.layerDecorationsByMarkerLayer.get(layer)?.size, 1);
  });

  it('does not attempt to decorate a destroyed Marker', () => {
    marker.destroy();
    let decorateMarker = spyOn(editor, 'decorateMarker').andCallThrough();
    renderWithPulsar(() => <Decoration editor={editor} decorable={marker} type="line" class="pretty" />);
    assert.isFalse(decorateMarker.wasCalled);
  });

  it('does not attempt to decorate a destroyed TextEditor', () => {
    editor.destroy();
    let decorateMarker = spyOn(editor, 'decorateMarker').andCallThrough();
    renderWithPulsar(() => <Decoration editor={editor} decorable={marker} type="line" class="pretty" />);
    assert.isFalse(decorateMarker.wasCalled);
  });

  it('decorates inside an editor given by context', () => {
    // A Decoration under an AtomTextEditor, decorating a marker made on it.
    let made: DisplayMarker | undefined;
    let theEditor: TextEditor | undefined;
    renderWithPulsar(() => (
      <AtomTextEditor refModel={(e) => (theEditor = e)}>
        <InEditor>
          {(e) => {
            made = e.markBufferRange([[0, 0], [0, 0]]);
            return <Decoration decorable={made} type="line" class="from-context" />;
          }}
        </InEditor>
      </AtomTextEditor>
    ));
    assert.lengthOf(theEditor!.getLineDecorations({ class: 'from-context' } as never), 1);
  });
});
