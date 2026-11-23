import {
  CopyMarkerOptions,
  CustomMarkerProperties,
  type DisplayMarker,
  type DisplayMarkerChangedEvent,
  type DisplayMarkerLayer,
  type Marker,
  Range,
  TextEditor
} from 'atom';
import {
  Accessor,
  createContext,
  createEffect,
  createMemo,
  JSX,
  mergeProps,
  onCleanup,
  Show,
  untrack,
  useContext
} from 'solid-js';

import { EMPTY_FUNCTION } from '../helpers';

import { TextEditorContext } from './atom-text-editor';
import { MarkerLayerContext } from './marker-layer';

interface NativeMarkerProps {
  exclusive?: CopyMarkerOptions['exclusive'];
  reversed?: CopyMarkerOptions['reversed'];
  invalidate?: CopyMarkerOptions['invalidate'];
}

const MARKER_PROPS: Array<keyof NativeMarkerProps> = [
  'exclusive',
  'reversed',
  'invalidate'
];

// Given a bundle of props, pick out the ones that matter to marker
// construction and put them in a plain object.
function pickMarkerOptions(source: NativeMarkerProps): CustomMarkerProperties {
  const options: CustomMarkerProperties = {};
  for (const key of MARKER_PROPS) {
    if (source[key] !== undefined) options[key] = source[key];
  }
  return options;
}

export const MarkerContext =
  createContext<Accessor<DisplayMarker | undefined>>();

export interface DecorableContextValue {
  layerRef?: DisplayMarkerLayer;
  markerRef?: Accessor<DisplayMarker | undefined>;
  decorateMethod: 'decorateMarker' | 'decorateMarkerLayer';
}

export const DecorableContext = createContext<DecorableContextValue>();

type Markable = TextEditor | DisplayMarkerLayer;

type AugmentedDisplayMarkerChangedEvent = DisplayMarkerChangedEvent & {
  oldRange: Range;
  newRange: Range;
};

interface BareMarkerPropsExtra {
  id?: number;
  bufferRange: Range;
  markable?: Markable;
  children?: JSX.Element;
  onDidChange?(event: AugmentedDisplayMarkerChangedEvent): unknown;
  handleID?(id: string | number): unknown;
  handleMarker?(marker: DisplayMarker): unknown;
}

type BareMarkerProps = BareMarkerPropsExtra & NativeMarkerProps;

function BareMarker(rawProps: BareMarkerProps) {
  const props = mergeProps(
    {
      onDidChange: EMPTY_FUNCTION,
      handleID: EMPTY_FUNCTION,
      handleMarker: EMPTY_FUNCTION
    },
    rawProps
  );

  const didChange = (m: DisplayMarker, event: DisplayMarkerChangedEvent) => {
    const reversed = m.isReversed() ?? false;

    const oldBufferStartPosition = reversed
      ? event.oldHeadBufferPosition
      : event.oldTailBufferPosition;
    const oldBufferEndPosition = reversed
      ? event.oldTailBufferPosition
      : event.oldHeadBufferPosition;

    const newBufferStartPosition = reversed
      ? event.newHeadBufferPosition
      : event.newTailBufferPosition;
    const newBufferEndPosition = reversed
      ? event.newTailBufferPosition
      : event.newHeadBufferPosition;

    props.onDidChange({
      oldRange: new Range(oldBufferStartPosition, oldBufferEndPosition),
      newRange: new Range(newBufferStartPosition, newBufferEndPosition),
      ...event
    });
  };

  const marker = createMemo(() => {
    const markable = props.markable;
    if (!markable) return undefined;

    return untrack(() => {
      const options = pickMarkerOptions(props);
      let m: DisplayMarker | undefined;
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
        onCleanup(() => marker.destroy());
      }
      // eslint-disable-next-line solid/reactivity -- runs when Pulsar fires the event
      const sub = marker.onDidChange((event) => didChange(marker, event));
      onCleanup(() => sub.dispose());
      props.handleID(m.id);
      return m;
    });
  });

  // Invoke the `handleMarker` callback whenever the marker changes.
  createEffect(() => {
    const m = marker();
    if (m) props.handleMarker(m);
  });

  // Synchronize the marker with the passed `bufferRange`.
  createEffect(() => {
    const m = marker();
    if (m && props.bufferRange) m.setBufferRange(props.bufferRange);
  });

  const decorableContextValue: DecorableContextValue = {
    markerRef: marker,
    decorateMethod: 'decorateMarker'
  };

  return (
    <MarkerContext.Provider value={marker}>
      <DecorableContext.Provider value={decorableContextValue}>
        {props.children}
      </DecorableContext.Provider>
    </MarkerContext.Provider>
  );
}

type MarkerProps = BareMarkerProps & {
  editor?: TextEditor;
  layer?: DisplayMarkerLayer;
};

/**
 * Create a marker within the given context.
 *
 * The marker will attach to the nearest applicable ancestor — either
 * {@link AtomTextEditor} or {@link MarkerLayer}.
 *
 * You may also specify either `editor` or `layer` as a prop in order to have
 * this marker act on an arbitrary editor or layer that already exists.
 */
export default function Marker(props: MarkerProps) {
  const layerContextValue = useContext(MarkerLayerContext);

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
  const layer = untrack(() => {
    if (props.layer) {
      if (!props.editor) {
        throw new Error(
          "If 'layer' is specified as a prop, 'editor' must also be specified"
        );
      }
      return props.layer;
    }
    return layerContextValue ?? null;
  });

  const editor = untrack(() => {
    if (props.editor && !props.layer && layerContextValue) {
      throw new Error(
        "Marker inside a MarkerLayer can't take an 'editor' prop; pass 'layer' too, or move it outside the MarkerLayer"
      );
    }
    if (props.editor) return props.editor;
    const editorContextValue = useContext(TextEditorContext);
    if (!editorContextValue) {
      throw new Error(
        `Marker must descend from AtomTextEditor component when the 'editor' prop is omitted`
      );
    }
    return editorContextValue.editor;
  });

  const editorFromProp = untrack(() => props.editor !== undefined);

  const renderMarker = () => (
    <BareMarker {...props} markable={layer ?? editor!} />
  );
  // When the editor came from a prop, we must declare a context in order to
  // allow any child `Decoration` component to omit `editor` in turn.
  return (
    <Show when={editorFromProp} fallback={renderMarker()}>
      <TextEditorContext.Provider value={{ editor: editor! }}>
        {renderMarker()}
      </TextEditorContext.Provider>
    </Show>
  );
}
