import { DisplayMarker, Range, TextEditor } from 'atom';

import AtomTextEditor from '../../lib/atom/atom-text-editor';
import Marker from '../../lib/atom/marker';
import MarkerLayer from '../../lib/atom/marker-layer';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: a `layer` prop needs an `editor` prop too (the component
// can't tell which editor a bare layer belongs to), so "locates its marker on
// a parent MarkerLayer" passes both. The external-marker cases read the marker
// from `handleMarker` instead of the instance's `markerHolder`. An invalid ID
// throws during render, so that case checks the render throws.

type BufferMarker = { invalidate: string };

describe('Marker', () => {
  let editor: TextEditor;
  let marker: DisplayMarker | undefined;
  let markerID: number | undefined;
  let setMarker = (m: DisplayMarker) => (marker = m);
  let setMarkerID = (id: string | number) => (markerID = Number(id));
  let bufferMarker = (m: DisplayMarker) => (m as unknown as { bufferMarker: BufferMarker }).bufferMarker;

  beforeEach(async () => {
    jasmine.useRealClock();
    marker = undefined;
    markerID = undefined;
    // Lines long enough for every range below.
    editor = (await atom.workspace.open()) as TextEditor;
    editor.setText(Array.from({ length: 12 }, (_, i) => `line ${i} has some text`).join('\n'));
  });

  it('adds its marker on mount with default properties', () => {
    renderWithPulsar(() => (
      <Marker editor={editor} bufferRange={Range.fromObject([[0, 0], [10, 0]])} handleID={setMarkerID} handleMarker={setMarker} />
    ));
    let theMarker = editor.getMarker(markerID!)!;
    assert.strictEqual(theMarker, marker);
    assert.isTrue(theMarker.getBufferRange().isEqual([[0, 0], [10, 0]]));
    assert.strictEqual(bufferMarker(theMarker).invalidate, 'overlap');
    assert.isFalse(theMarker.isReversed());
  });

  it('configures its marker', () => {
    renderWithPulsar(() => (
      <Marker
        editor={editor}
        handleID={setMarkerID}
        bufferRange={Range.fromObject([[1, 2], [4, 5]])}
        reversed={true}
        invalidate="never"
        exclusive={true}
      />
    ));
    let theMarker = editor.getMarker(markerID!)!;
    assert.isTrue(theMarker.getBufferRange().isEqual([[1, 2], [4, 5]]));
    assert.isTrue(theMarker.isReversed());
    assert.strictEqual(bufferMarker(theMarker).invalidate, 'never');
  });

  it('prefers marking a MarkerLayer to a TextEditor', () => {
    let layer = editor.addMarkerLayer();
    renderWithPulsar(() => (
      <Marker editor={editor} layer={layer} handleID={setMarkerID} bufferRange={Range.fromObject([[0, 0], [1, 0]])} />
    ));
    let theMarker = layer.getMarker(markerID!);
    assert.isDefined(theMarker);
    assert.strictEqual((theMarker as unknown as { layer: unknown }).layer, layer);
  });

  it('destroys its marker on unmount', () => {
    let { unmount } = renderWithPulsar(() => (
      <Marker editor={editor} handleID={setMarkerID} bufferRange={Range.fromObject([[0, 0], [0, 0]])} />
    ));
    assert.isDefined(editor.getMarker(markerID!));
    unmount();
    assert.isUndefined(editor.getMarker(markerID!));
  });

  it('marks an editor from a parent node', () => {
    let theEditor: TextEditor | undefined;
    renderWithPulsar(() => (
      <AtomTextEditor refModel={(e) => (theEditor = e)}>
        <Marker handleID={setMarkerID} bufferRange={Range.fromObject([[0, 0], [0, 0]])} />
      </AtomTextEditor>
    ));
    assert.isTrue(theEditor!.getMarker(markerID!)!.getBufferRange().isEqual([[0, 0], [0, 0]]));
  });

  it('marks a marker layer from a parent node', () => {
    let theEditor: TextEditor | undefined;
    let layerID: number | undefined;
    renderWithPulsar(() => (
      <AtomTextEditor refModel={(e) => (theEditor = e)}>
        <MarkerLayer handleID={(id) => (layerID = id)}>
          <Marker handleID={setMarkerID} bufferRange={Range.fromObject([[0, 0], [0, 0]])} />
        </MarkerLayer>
      </AtomTextEditor>
    ));
    let layer = theEditor!.getMarkerLayer(String(layerID!))!;
    assert.isTrue(layer.getMarker(markerID!)!.getBufferRange().isEqual([[0, 0], [0, 0]]));
  });

  describe('with an externally managed marker', () => {
    it('locates its marker by ID', () => {
      let external = editor.markBufferRange([[0, 0], [0, 5]]);
      renderWithPulsar(() => <Marker editor={editor} id={external.id} bufferRange={undefined as never} handleMarker={setMarker} />);
      assert.strictEqual(marker, external);
    });

    it('locates its marker on a parent MarkerLayer', () => {
      let layer = editor.addMarkerLayer();
      let external = layer.markBufferRange([[0, 0], [0, 5]]);
      renderWithPulsar(() => (
        <Marker editor={editor} layer={layer} id={external.id} bufferRange={undefined as never} handleMarker={setMarker} />
      ));
      assert.strictEqual(marker, external);
    });

    it('fails on construction if its ID is invalid', () => {
      assert.throws(
        () => renderWithPulsar(() => <Marker editor={editor} id={67} bufferRange={undefined as never} />),
        /Invalid marker ID: 67/
      );
    });

    it('does not destroy its marker on unmount', () => {
      let external = editor.markBufferRange([[0, 0], [0, 5]]);
      let { unmount } = renderWithPulsar(() => <Marker editor={editor} id={external.id} bufferRange={undefined as never} />);
      unmount();
      assert.isFalse(external.isDestroyed());
    });
  });
});
