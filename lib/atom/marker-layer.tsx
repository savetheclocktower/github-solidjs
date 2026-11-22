import type { DisplayMarkerLayer, MarkerLayer, TextEditor } from 'atom';
import { CompositeDisposable, Disposable } from 'atom';
import {
  createContext,
  createEffect,
  JSX,
  mergeProps,
  Ref,
  splitProps,
  useContext
} from 'solid-js';

import { assignRef, EMPTY_FUNCTION } from '../helpers';

import { TextEditorContext } from './atom-text-editor';
import type Decoration from './decoration';
import { DecorableContext, DecorableContextValue } from './marker';

interface ExtraBareMarkerLayerProps {
  editor?: TextEditor;
  external?: DisplayMarkerLayer | MarkerLayer;
  children?: JSX.Element;
  handleID?(id?: number): void;
  handleLayer?: Ref<DisplayMarkerLayer | undefined>;
}

interface NativeMarkerLayerProps {
  maintainHistory?: boolean;
  persistent?: boolean;
}

type BareMarkerLayerProps = NativeMarkerLayerProps & ExtraBareMarkerLayerProps;

const MARKER_LAYER_PROPS: Array<keyof NativeMarkerLayerProps> = [
  'maintainHistory',
  'persistent'
];

function BareMarkerLayer(rawProps: BareMarkerLayerProps) {
  const props = mergeProps(
    {
      handleID: EMPTY_FUNCTION,
      handleLayer: EMPTY_FUNCTION
    },
    rawProps
  );

  let [markerLayerProps] = splitProps(props, MARKER_LAYER_PROPS);

  let subs = new CompositeDisposable();

  let layerSub: Disposable | undefined;
  let layerRef: DisplayMarkerLayer | undefined;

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
      if (
        layerRef !== props.external &&
        layerRef.bufferMarkerLayer !== props.external
      ) {
        // Oops, same layer ID on a different TextEditor.
        return null;
      }
      layerSub = new Disposable();
    } else {
      layerRef = props.editor.addMarkerLayer(markerLayerProps);
      layerSub = new Disposable(() => {
        layerRef?.destroy();
        assignRef(props.handleLayer, undefined);
        props.handleID(undefined);
      });
    }
    assignRef(props.handleLayer, layerRef);
    props.handleID(Number(layerRef.id));
    subs.add(layerSub);
  };

  // Try creating the layer immediately just in case we have an editor
  // reference already…
  createLayer();

  // …otherwise wait until after initial render.
  createEffect(() => createLayer());

  const decorableContextValue = (): DecorableContextValue => ({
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
 */
type MarkerLayerProps = Omit<BareMarkerLayerProps, 'editor'>;

/**
 * Create a `MarkerLayer` within the nearest `TextEditor` ancestor.
 *
 * This marker layer can be decorated in one fell swoop by including a
 * {@link Decoration} component as a direct child of this component.
 */
function MarkerLayer(props: MarkerLayerProps) {
  const editorContextValue = useContext(TextEditorContext);
  if (!editorContextValue) {
    throw new Error(
      'MarkerLayer must descend from an AtomTextEditor component'
    );
  }
  const { editor } = editorContextValue;
  createEffect(() => {
    console.log('In MarkerLayer with handleLayer value:', props.handleLayer);
  });
  return <BareMarkerLayer editor={editor} {...props} />;
}

export const MarkerLayerContext = createContext<DisplayMarkerLayer>();

export default MarkerLayer;
