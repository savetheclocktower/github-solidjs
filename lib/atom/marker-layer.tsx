import type { DisplayMarkerLayer, MarkerLayer, TextEditor } from 'atom';
import {
  createContext,
  createEffect,
  JSX,
  onCleanup,
  untrack,
  useContext
} from 'solid-js';

import { RefCallback } from '../utils/types';

import { TextEditorContext } from './atom-text-editor';
import type Decoration from './decoration';
import { DecorableContext, DecorableContextValue } from './marker';

interface ExtraBareMarkerLayerProps {
  editor?: TextEditor;
  external?: DisplayMarkerLayer | MarkerLayer;
  children?: JSX.Element;
  handleID?(id?: number): void;
  handleLayer?: RefCallback<DisplayMarkerLayer | undefined>;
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

function pickLayerOptions(source: NativeMarkerLayerProps) {
  const options: NativeMarkerLayerProps = {};
  for (const key of MARKER_LAYER_PROPS) {
    if (source[key] !== undefined) options[key] = source[key];
  }
  return options;
}

function BareMarkerLayer(props: BareMarkerLayerProps) {
  const layer = untrack(() => {
    let editor = props.editor;
    if (!editor) return undefined;

    if (props.external !== undefined) {
      let found = editor.getMarkerLayer(props.external.id);
      let internal = found as DisplayMarkerLayer | undefined;

      if (
        !found ||
        (found !== props.external &&
          // @ts-ignore Undocumented.
          internal?.bufferMarkerLayer !== props.external)
      ) {
        return undefined;
      }

      // Adopted, not ours. Don't destroy it.
      return found;
    }

    const created = editor.addMarkerLayer(pickLayerOptions(props));
    onCleanup(() => {
      created.destroy();
      props.handleLayer?.(undefined);
      props.handleID?.(undefined);
    });
    return created;
  });

  if (layer) {
    untrack(() => {
      props.handleLayer?.(layer);
      props.handleID?.(Number(layer.id));
    });
  }

  const decorableContextValue: DecorableContextValue = {
    layerRef: layer,
    decorateMethod: 'decorateMarkerLayer'
  };

  return (
    <MarkerLayerContext.Provider value={layer}>
      <DecorableContext.Provider value={decorableContextValue}>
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
