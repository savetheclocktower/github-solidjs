import { createContext, createEffect, mergeProps, on, splitProps, useContext } from 'solid-js';
import { CompositeDisposable, Disposable } from 'atom';
import { TextEditorContext } from './atom-text-editor';

// MARKER LAYER PROPS
// maintainHistory?: boolean
// persistent?: boolean

const MARKER_LAYER_PROPS = ['maintainHistory', 'persistent'];

// editor?: TextEditor
// external?: { id: string }
// children?: element
// handleID?: function
// handleLayer?: function

const EMPTY_FUNC = () => {};

function BareMarkerLayer(rawProps) {
  const props = mergeProps({
    handleID: EMPTY_FUNC,
    handleLayer: EMPTY_FUNC
  }, rawProps);

  let [_, markerLayerProps] = splitProps(props, MARKER_LAYER_PROPS);

  let subs = new CompositeDisposable();
  let layerSub = new Disposable();

  let layerRef;

  // When the `editor` prop changes, create/adopt the layer.
  createEffect(on(props.editor, () => {
    if (!props.editor) return;
    subs.remove(layerSub);
    layerSub.dispose();

    if (props.external !== undefined) {
      layerRef = props.editor.getMarkerLayer(props.external.id);
      if (!layerRef) return null;
      if (layerRef !== props.external && layerRef.bufferMarkerLayer !== props.external) {
        // Oops, same layer ID on a different TextEditor.
        return null;
      }
      layerSub = new Disposable();
    } else {
      layerRef = props.editor.addMarkerLayer(markerLayerProps);
      layerSub = new Disposable(() => {
        layerRef.destroy();
        props.handleLayer(undefined);
        props.handleID(undefined);
      });
    }
    props.handleLayer(layerRef);
    props.handleID(layerRef.id);
    subs.add(layerSub);
  }));

  return (
    <MarkerLayerContext.Provider value={layerRef}>
      {props.children}
    </MarkerLayerContext.Provider>
  );
}

function MarkerLayer(props) {
  const editor = useContext(TextEditorContext);
  return (
    <BareMarkerLayer editor={editor} {...props} />
  );
}

export const MarkerLayerContext = createContext();
export default MarkerLayer;
