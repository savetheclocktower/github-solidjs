'use strict';

var atom = require('atom');
var solid = require('./solid.js');
var lib_helpers = require('./helpers.js');
var lib_atom_atomTextEditor = require('./lib/atom/atom-text-editor.js');

const MARKER_LAYER_PROPS = ['maintainHistory', 'persistent'];
function BareMarkerLayer(rawProps) {
  const props = solid.mergeProps({
    handleID: lib_helpers.EMPTY_FUNCTION,
    handleLayer: lib_helpers.EMPTY_FUNCTION
  }, rawProps);
  let [markerLayerProps] = solid.splitProps(props, MARKER_LAYER_PROPS);
  let subs = new atom.CompositeDisposable();
  let layerSub;
  let layerRef;
  const createLayer = () => {
    if (!props.editor) return;
    // TODO: Support adoption of this layer by a different `TextEditor`. Not
    // done yet because I'm not sure we need it.
    if (layerRef) return;
    if (layerSub) {
      subs.remove(layerSub);
      layerSub.dispose();
    }
    if (props.external !== undefined) {
      layerRef = props.editor.getMarkerLayer(Number(props.external.id));
      if (!layerRef) return null;
      // @ts-ignore internal property
      if (layerRef !== props.external && layerRef.bufferMarkerLayer !== props.external) {
        // Oops, same layer ID on a different TextEditor.
        return null;
      }
      layerSub = new atom.Disposable();
    } else {
      layerRef = props.editor.addMarkerLayer(markerLayerProps);
      layerSub = new atom.Disposable(() => {
        layerRef?.destroy();
        lib_helpers.assignRef(props.handleLayer, undefined);
        props.handleID(undefined);
      });
    }
    lib_helpers.assignRef(props.handleLayer, layerRef);
    props.handleID(Number(layerRef.id));
    subs.add(layerSub);
  };
  // Try creating the layer immediately just in case we have an editor
  // reference already…
  createLayer();
  // …otherwise wait until after initial render.
  solid.createEffect(() => createLayer());
  const decorableContextValue = () => ({
    layerRef,
    decorateMethod: 'decorateMarkerLayer'
  });
  return solid.createComponent(MarkerLayerContext.Provider, {
    value: layerRef,
    get children() {
      return solid.createComponent(DecorableContext.Provider, {
        get value() {
          return decorableContextValue();
        },
        get children() {
          return props.children;
        }
      });
    }
  });
}
/**
 * Create a `MarkerLayer` within the nearest `TextEditor` ancestor.
 *
 * This marker layer can be decorated in one fell swoop by including a
 * {@link Decoration} component as a direct child of this component.
 */
function MarkerLayer(props) {
  const editorContextValue = solid.useContext(lib_atom_atomTextEditor.TextEditorContext);
  if (!editorContextValue) {
    throw new Error('MarkerLayer must descend from an AtomTextEditor component');
  }
  const {
    editor
  } = editorContextValue;
  solid.createEffect(() => {
    console.log('In MarkerLayer with handleLayer value:', props.handleLayer);
  });
  return solid.createComponent(BareMarkerLayer, solid.mergeProps({
    editor: editor
  }, props));
}
const MarkerLayerContext = solid.createContext();

const MARKER_PROPS = ['exclusive', 'reversed', 'invalidate'];
const MarkerContext = solid.createContext();
const DecorableContext = solid.createContext();
function BareMarker(rawProps) {
  const props = solid.mergeProps({
    onDidChange: lib_helpers.EMPTY_FUNCTION,
    handleID: lib_helpers.EMPTY_FUNCTION,
    handleMarker: lib_helpers.EMPTY_FUNCTION
  }, rawProps);
  console.log('[BareMarker] props:', props);
  let markerRef;
  const [marker, setMarker] = solid.createSignal(undefined);
  let markerSubs = new atom.CompositeDisposable();
  let subs = new atom.CompositeDisposable();
  solid.createEffect(() => {
    if (!markerRef) return;
    props.handleMarker(markerRef);
  });
  const didChange = event => {
    let reversed = markerRef?.isReversed() ?? false;
    let oldBufferStartPosition = reversed ? event.oldHeadBufferPosition : event.oldTailBufferPosition;
    let oldBufferEndPosition = reversed ? event.oldTailBufferPosition : event.oldHeadBufferPosition;
    let newBufferStartPosition = reversed ? event.newHeadBufferPosition : event.newTailBufferPosition;
    let newBufferEndPosition = reversed ? event.newTailBufferPosition : event.newHeadBufferPosition;
    props.onDidChange({
      oldRange: new atom.Range(oldBufferStartPosition, oldBufferEndPosition),
      newRange: new atom.Range(newBufferStartPosition, newBufferEndPosition),
      ...event
    });
  };
  const createMarker = () => {
    if (!props.markable) return;
    markerSubs?.dispose();
    markerSubs = new atom.CompositeDisposable();
    subs.add(markerSubs);
    let [options] = solid.splitProps(props, MARKER_PROPS);
    let newMarker;
    if (props.id !== undefined) {
      // The `id` property references an existing marker. So we'll look it up…
      newMarker = props.markable.getMarker(props.id);
      // …but if it doesn't exist, we can't proceed.
      if (!newMarker) {
        throw new Error(`Invalid marker ID: ${props.id}`);
      }
      newMarker.setProperties(options);
    } else {
      if (!props.bufferRange) return;
      // No `id` property given, so we'll create a new `Marker`.
      newMarker = props.markable.markBufferRange(props.bufferRange, options);
      markerSubs.add(new atom.Disposable(() => newMarker?.destroy()));
    }
    markerSubs.add(newMarker.onDidChange(didChange));
    markerRef = newMarker;
    setMarker(newMarker);
    // @ts-ignore
    props.handleID(newMarker.id);
  };
  if (props.markable) {
    // We don't need to wait until mount in order to attach this marker.
    createMarker();
  }
  // This will run every time `props.markable` changes on or after mount. We
  // can use this as another chance to create the marker if `props.markable`
  // wasn't ready before mount. It's also our chance to recreate the marker if
  // `props.markable` changes later on.
  solid.createEffect(() => {
    if (marker()) return;
    if (!props.markable) return;
    createMarker();
  });
  solid.onCleanup(() => subs?.dispose());
  // Keep the marker itself in sync if `props.bufferRange` changes
  // later.
  solid.createEffect(() => markerRef?.setBufferRange(props.bufferRange));
  // createEffect(
  //   on(
  //     () => props.bufferRange,
  //     (current, prev) => {
  //       if (!prev || !current.isEqual(prev)) {
  //         markerRef?.setBufferRange(current);
  //       }
  //     }
  //   )
  // );
  let decorableContextValue = () => ({
    markerRef: marker(),
    decorateMethod: 'decorateMarker'
  });
  return solid.createComponent(MarkerContext.Provider, {
    get value() {
      return marker();
    },
    get children() {
      return solid.createComponent(DecorableContext.Provider, {
        get value() {
          return decorableContextValue();
        },
        get children() {
          return props.children;
        }
      });
    }
  });
}
/**
 * Create a marker within the given context.
 *
 * The marker will attach to the nearest applicable ancestor — either
 * {@link AtomTextEditor} or {@link MarkerLayer}. It is invalid to
 * use this component anywhere it _does not_ eventually descend from
 * one of these two ancestors.
 */
function Marker(props) {
  const layer = solid.useContext(MarkerLayerContext);
  const editorContextValue = solid.useContext(lib_atom_atomTextEditor.TextEditorContext);
  if (!editorContextValue) {
    throw new Error(`Marker must descend from AtomTextEditor component`);
  }
  let {
    editor
  } = editorContextValue;
  const markable = () => layer ?? editor;
  return solid.createComponent(BareMarker, solid.mergeProps(props, {
    get markable() {
      return markable();
    }
  }));
}

exports.DecorableContext = DecorableContext;
exports.Marker = Marker;
exports.MarkerContext = MarkerContext;
exports.MarkerLayer = MarkerLayer;
exports.MarkerLayerContext = MarkerLayerContext;
