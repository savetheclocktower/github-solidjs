import { createContext, createEffect, mergeProps, on, splitProps, useContext } from 'solid-js';
import { CompositeDisposable, Disposable } from 'atom';
import { TextEditorContext } from './atom-text-editor';
import { DecorableContext } from './marker';

// MARKER LAYER PROPS
// maintainHistory?: boolean
// persistent?: boolean

// editor?: TextEditor
// external?: { id: string }
// children?: element
// handleID?: function
// handleLayer?: function

const EMPTY_FUNC = () => {};

/**
 * @typedef BareMarkerLayerProps
 * @property {import('atom').TextEditor=} editor
 * @property {import('atom').DisplayMarkerLayer | import('atom').MarkerLayer=} external
 * @property {import('solid-js').JSX.Element=} children
 * @property {function(number): void=} handleID
 * @property {function(import('atom').DisplayMarkerLayer=): void} handleLayer
 * @property {string=} memo
 *
 * @property {boolean=} maintainHistory
 * @property {boolean=} persistent
 * @constructor
 */

/** @type {Array<keyof BareMarkerLayerProps>} */
const MARKER_LAYER_PROPS = ['maintainHistory', 'persistent'];

/**
 * @param {BareMarkerLayerProps} rawProps
 */
function BareMarkerLayer(rawProps) {
  const props = mergeProps({
    handleID: EMPTY_FUNC,
    handleLayer: EMPTY_FUNC
  }, rawProps);

  let [markerLayerProps] = splitProps(props, MARKER_LAYER_PROPS);

  let subs = new CompositeDisposable();
  let layerSub = null;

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
      layerSub = new Disposable();
    } else {
      layerRef = props.editor.addMarkerLayer(markerLayerProps);
      console.log('[BareMarkerLayer] Created marker layer:', layerRef);
      layerSub = new Disposable(() => {
        layerRef.destroy();
        props.handleLayer(undefined);
        props.handleID(undefined);
      });
    }
    props.handleLayer(layerRef);
    props.handleID(Number(layerRef.id));
    subs.add(layerSub);
  };

  // Try creating the layer immediately just in case we have an editor
  // reference already…
  createLayer();
  // …otherwise wait until after initial render.
  createEffect(() => createLayer());

  /** @returns {import('./marker').DecorableContextValue} */
  const decorableContextValue = () => ({
    layerRef,
    decorateMethod: 'decorateMarkerLayer'
  });

  return (
    <MarkerLayerContext.Provider value={layerRef}>
      <DecorableContext.Provider value={decorableContextValue()}>
        {props.children}
      </DecorableContext.Provider>
    </MarkerLayerContext.Provider>
  );
}

/**
 * The props that are suitable to pass to `MarkerLayer`.
 *
 * @typedef {Omit<BareMarkerLayerProps, 'editor'>} MarkerLayerProps
 */

/**
 * Create a `MarkerLayer` within the nearest `TextEditor` ancestor.
 *
 * This marker layer can be decorated in one fell swoop by including a
 * {@link Decoration} component as a direct child of this component.
 *
 * @param {MarkerLayerProps} props
 */
function MarkerLayer(props) {
  const editor = useContext(TextEditorContext);
  return (
    <BareMarkerLayer editor={editor} {...props} />
  );
}

/** @typedef {import('atom').DisplayMarkerLayer} MarkerLayerContextValue */

/** @type {import('solid-js').Context<MarkerLayerContextValue>} */
export const MarkerLayerContext = createContext();

export default MarkerLayer;
