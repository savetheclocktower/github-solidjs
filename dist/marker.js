'use strict';

var atom = require('atom');
var solid = require('./solid.js');
var lib_helpers = require('./helpers.js');
var lib_atom_atomTextEditor = require('./lib/atom/atom-text-editor.js');

const MARKER_LAYER_PROPS = ['maintainHistory', 'persistent'];
function pickLayerOptions(source) {
  const options = {};
  for (const key of MARKER_LAYER_PROPS) {
    if (source[key] !== undefined) options[key] = source[key];
  }
  return options;
}
function BareMarkerLayer(props) {
  const layer = solid.untrack(() => {
    let editor = props.editor;
    if (!editor) return undefined;
    if (props.external !== undefined) {
      let found = editor.getMarkerLayer(props.external.id);
      let internal = found;
      if (!found || found !== props.external &&
      // @ts-ignore Undocumented.
      internal?.bufferMarkerLayer !== props.external) {
        return undefined;
      }
      // Adopted, not ours. Don't destroy it.
      return found;
    }
    const created = editor.addMarkerLayer(pickLayerOptions(props));
    solid.onCleanup(() => {
      created.destroy();
      props.handleLayer?.(undefined);
      props.handleID?.(undefined);
    });
    return created;
  });
  if (layer) {
    solid.untrack(() => {
      props.handleLayer?.(layer);
      props.handleID?.(Number(layer.id));
    });
  }
  const decorableContextValue = {
    layerRef: layer,
    decorateMethod: 'decorateMarkerLayer'
  };
  return solid.createComponent(MarkerLayerContext.Provider, {
    value: layer,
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
function pickMarkerOptions(source) {
  const options = {};
  for (const key of MARKER_PROPS) {
    if (source[key] !== undefined) options[key] = source[key];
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
 * {@link AtomTextEditor} or {@link MarkerLayer}.
 *
 * You may also specify either `editor` or `layer` as a prop in order to have
 * this marker act on an arbitrary editor or layer that already exists.
 */
function Marker(props) {
  const layerContextValue = solid.useContext(MarkerLayerContext);
  // This is complicated. We can do one of two things in practice:
  //
  // * Allow `Marker` to infer both a layer (when it exists) and an editor from
  //   context.
  // * Specify both `editor` and `layer` as props (the latter only when
  //   applicable).
  //
  // Things we can't do:
  //
  // * User specifies a `layer` but not an `editor`.
  // * User specifies an `editor` as a prop in a context where we also have a
  //   layer present in context.
  //
  // We have no good way of associating a marker with an editor. In the first
  // case, we can't derive the correct editor given only the layer. In the
  // second case, we have no guarantee that the layer relates to the editor —
  // and a strong hint that it _doesn't_, or else we could infer `editor` from
  // context and the prop wouldn't be needed.
  //
  // When both `layer` and `editor` are specified via prop, we technically are
  // vulnerable to the same layer/editor mismatch hazard, but we'll allow it as
  // better than nothing.
  const layer = solid.untrack(() => {
    if (props.layer) {
      if (!props.editor) {
        throw new Error("If 'layer' is specified as a prop, 'editor' must also be specified");
      }
      return props.layer;
    }
    return layerContextValue ?? null;
  });
  const editor = solid.untrack(() => {
    if (props.editor && !props.layer && layerContextValue) {
      throw new Error("Marker inside a MarkerLayer can't take an 'editor' prop; pass 'layer' too, or move it outside the MarkerLayer");
    }
    if (props.editor) return props.editor;
    const editorContextValue = solid.useContext(lib_atom_atomTextEditor.TextEditorContext);
    if (!editorContextValue) {
      throw new Error(`Marker must descend from AtomTextEditor component when the 'editor' prop is omitted`);
    }
    return editorContextValue.editor;
  });
  const editorFromProp = solid.untrack(() => props.editor !== undefined);
  const renderMarker = () => solid.createComponent(BareMarker, solid.mergeProps(props, {
    markable: layer ?? editor
  }));
  // When the editor came from a prop, we must declare a context in order to
  // allow any child `Decoration` component to omit `editor` in turn.
  return solid.createComponent(solid.Show, {
    when: editorFromProp,
    get fallback() {
      return renderMarker();
    },
    get children() {
      return solid.createComponent(lib_atom_atomTextEditor.TextEditorContext.Provider, {
        value: {
          editor: editor
        },
        get children() {
          return renderMarker();
        }
      });
    }
  });
}

exports.DecorableContext = DecorableContext;
exports.Marker = Marker;
exports.MarkerContext = MarkerContext;
exports.MarkerLayer = MarkerLayer;
exports.MarkerLayerContext = MarkerLayerContext;
