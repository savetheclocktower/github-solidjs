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

  // // When the `editor` prop changes, create/adopt the layer.
  // createEffect(() => {
  //   if (!props.editor) return;
  //   subs.remove(layerSub);
  //   layerSub.dispose();
  //   if (props.external !== undefined) {
  //   }
  // });
  // createEffect(
  //   on(
  //     () => props.editor,
  //     () => {
  //       if (!props.editor) return;
  //       subs.remove(layerSub);
  //       layerSub.dispose();
  //
  //       if (props.external !== undefined) {
  //         layerRef = props.editor.getMarkerLayer(props.external.id);
  //         if (!layerRef) return null;
  //         if (layerRef !== props.external && layerRef.bufferMarkerLayer !== props.external) {
  //           // Oops, same layer ID on a different TextEditor.
  //           return null;
  //         }
  //         layerSub = new Disposable();
  //       } else {
  //         layerRef = props.editor.addMarkerLayer(markerLayerProps);
  //         layerSub = new Disposable(() => {
  //           layerRef.destroy();
  //           props.handleLayer(undefined);
  //           props.handleID(undefined);
  //         });
  //       }
  //       props.handleLayer(layerRef);
  //       props.handleID(layerRef.id);
  //       subs.add(layerSub);
  //     }
  //   )
  // );

  const decorableContextValue = () => ({
    layerRef,
    decorateMethod: 'decorateMarkerLayer'
  })

  createEffect(() => {
    console.log('[BareMarkerLayer] Using decorable context value:', decorableContextValue());
  });


  return (
    <MarkerLayerContext.Provider value={layerRef}>
      <DecorableContext.Provider value={decorableContextValue()}>
        {props.children}
      </DecorableContext.Provider>
    </MarkerLayerContext.Provider>
  );
}

function MarkerLayer(props) {
  const editor = useContext(TextEditorContext);
  console.log('[MarkerLayer] editor:', editor, 'props:', props);
  return (
    <BareMarkerLayer editor={editor} {...props} />
  );
}

export const MarkerLayerContext = createContext();
export default MarkerLayer;
