import { DisplayMarkerLayer, MarkerLayer as BufferMarkerLayer, TextBuffer, TextEditor } from 'atom';
import { createSignal, JSX, Show, useContext } from 'solid-js';

import AtomTextEditor, { TextEditorContext } from '../../lib/atom/atom-text-editor';
import MarkerLayer from '../../lib/atom/marker-layer';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: MarkerLayer takes its editor only from an enclosing
// AtomTextEditor (no `editor` prop), so every case renders inside one and
// builds external layers on that editor. The adopted layer is read from
// `handleLayer` instead of the instance's `layerHolder`.

/** Hands the enclosing AtomTextEditor's editor to `children`. */
function InEditor(props: { children: (editor: TextEditor) => JSX.Element }) {
  let context = useContext(TextEditorContext)!;
  return <>{props.children(context.editor)}</>;
}

describe('MarkerLayer', () => {
  let layer: DisplayMarkerLayer | undefined;
  let layerID: number | undefined;
  let setLayer = (l: DisplayMarkerLayer | undefined) => (layer = l);
  let setLayerID = (id?: number) => (layerID = id);
  let internals = (l: DisplayMarkerLayer) =>
    (l as unknown as { bufferMarkerLayer: { maintainHistory: boolean; persistent: boolean } }).bufferMarkerLayer;

  beforeEach(() => {
    layer = undefined;
    layerID = undefined;
  });

  /** Renders `children(editor)` in an AtomTextEditor; returns the editor. */
  function inEditor(children: (editor: TextEditor) => JSX.Element) {
    let editor: TextEditor | undefined;
    let result = renderWithPulsar(() => (
      <AtomTextEditor refModel={(e) => (editor = e)}>
        <InEditor>{children}</InEditor>
      </AtomTextEditor>
    ));
    return { ...result, editor: () => editor! };
  }

  it('adds its layer on mount', () => {
    let { editor } = inEditor(() => (
      <MarkerLayer maintainHistory={true} persistent={true} handleID={setLayerID} handleLayer={setLayer} />
    ));
    let theLayer = editor().getMarkerLayer(String(layerID))!;
    assert.strictEqual(theLayer, layer);
    assert.isTrue(internals(theLayer).maintainHistory);
    assert.isTrue(internals(theLayer).persistent);
  });

  it('removes its layer on unmount', () => {
    let { editor, unmount } = inEditor(() => <MarkerLayer handleID={setLayerID} handleLayer={setLayer} />);
    let id = layerID;
    assert.isDefined(editor().getMarkerLayer(String(id)));
    assert.isDefined(layer);
    unmount();
    assert.isUndefined(editor().getMarkerLayer(String(id)));
    assert.isUndefined(layer);
  });

  it('inherits an editor from a parent node', () => {
    let { editor } = inEditor(() => <MarkerLayer handleID={setLayerID} />);
    assert.isDefined(editor().getMarkerLayer(String(layerID)));
  });

  describe('with an externally managed layer', () => {
    it('locates a display marker layer', () => {
      let external: DisplayMarkerLayer | undefined;
      inEditor((editor) => {
        external = editor.addMarkerLayer();
        return <MarkerLayer external={external} handleLayer={setLayer} />;
      });
      assert.strictEqual(layer, external);
    });

    it('locates a marker layer on the buffer', () => {
      let external: BufferMarkerLayer | undefined;
      inEditor((editor) => {
        external = editor.getBuffer().addMarkerLayer();
        return <MarkerLayer external={external} handleLayer={setLayer} />;
      });
      assert.strictEqual((layer as unknown as { bufferMarkerLayer: unknown }).bufferMarkerLayer, external);
    });

    it('does nothing if the marker layer is not found', () => {
      let external = new TextBuffer().addMarkerLayer();
      inEditor(() => <MarkerLayer external={external} handleLayer={setLayer} />);
      assert.isUndefined(layer);
    });

    it('does nothing if the marker layer is on a different editor', () => {
      inEditor((editor) => {
        // A layer elsewhere whose ID matches one on this editor.
        let otherBuffer = new TextBuffer();
        let nextId = (editor.getBuffer() as unknown as { nextMarkerLayerId: number }).nextMarkerLayerId;
        let external = otherBuffer.addMarkerLayer();
        while (parseInt(external.id, 10) < nextId) external = otherBuffer.addMarkerLayer();
        let oops = editor.addMarkerLayer();
        assert.strictEqual(oops.id, external.id);
        return <MarkerLayer external={external} handleLayer={setLayer} />;
      });
      assert.isUndefined(layer);
    });

    it('does not destroy its layer on unmount', () => {
      // Unmount only the MarkerLayer; destroying the editor would take the
      // layer with it.
      let [shown, setShown] = createSignal(true);
      let external: DisplayMarkerLayer | undefined;
      inEditor((editor) => {
        external = editor.addMarkerLayer();
        return (
          <Show when={shown()}>
            <MarkerLayer external={external} />
          </Show>
        );
      });
      setShown(false);
      assert.isFalse(external!.isDestroyed());
    });
  });
});
