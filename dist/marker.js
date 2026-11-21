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
      layerRef = props.editor.getMarkerLayer(props.external.id);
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
// Given a bundle of props, pick out the ones that matter to marker
// construction and put them in a plain object.
function pickMarkerOptions(props) {
  const options = {};
  const stableProps = solid.untrack(() => props);
  for (const key of MARKER_PROPS) {
    if (stableProps[key] !== undefined) options[key] = stableProps[key];
  }
  return options;
}
const MarkerContext = solid.createContext();
const DecorableContext = solid.createContext();
function BareMarker(rawProps) {
  const props = solid.mergeProps({
    onDidChange: lib_helpers.EMPTY_FUNCTION,
    handleID: lib_helpers.EMPTY_FUNCTION,
    handleMarker: lib_helpers.EMPTY_FUNCTION
  }, rawProps);
  const didChange = (m, event) => {
    const reversed = m.isReversed() ?? false;
    const oldBufferStartPosition = reversed ? event.oldHeadBufferPosition : event.oldTailBufferPosition;
    const oldBufferEndPosition = reversed ? event.oldTailBufferPosition : event.oldHeadBufferPosition;
    const newBufferStartPosition = reversed ? event.newHeadBufferPosition : event.newTailBufferPosition;
    const newBufferEndPosition = reversed ? event.newTailBufferPosition : event.newHeadBufferPosition;
    props.onDidChange({
      oldRange: new atom.Range(oldBufferStartPosition, oldBufferEndPosition),
      newRange: new atom.Range(newBufferStartPosition, newBufferEndPosition),
      ...event
    });
  };
  const marker = solid.createMemo(() => {
    const markable = props.markable;
    if (!markable) return undefined;
    return solid.untrack(() => {
      const options = pickMarkerOptions(props);
      let m;
      let created = false;
      if (props.id !== undefined) {
        m = markable.getMarker(props.id);
        if (!m) throw new Error(`Invalid marker ID: ${props.id}`);
        m.setProperties(options);
      } else {
        if (!props.bufferRange) return undefined;
        m = markable.markBufferRange(props.bufferRange, options);
        created = true;
      }
      const marker = m;
      if (created) {
        solid.onCleanup(() => marker.destroy());
      }
      // eslint-disable-next-line solid/reactivity -- runs when Pulsar fires the event
      const sub = marker.onDidChange(event => didChange(marker, event));
      solid.onCleanup(() => sub.dispose());
      props.handleID(m.id);
      return m;
    });
  });
  // Invoke the `handleMarker` callback whenever the marker changes.
  solid.createEffect(() => {
    const m = marker();
    if (m) props.handleMarker(m);
  });
  // Synchronize the marker with the passed `bufferRange`.
  solid.createEffect(() => {
    const m = marker();
    if (m && props.bufferRange) m.setBufferRange(props.bufferRange);
  });
  const decorableContextValue = {
    markerRef: marker,
    decorateMethod: 'decorateMarker'
  };
  return solid.createComponent(MarkerContext.Provider, {
    value: marker,
    get children() {
      return solid.createComponent(DecorableContext.Provider, {
        value: decorableContextValue,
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
  const {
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
