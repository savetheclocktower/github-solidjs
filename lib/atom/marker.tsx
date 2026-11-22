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
function pickMarkerOptions(props: NativeMarkerProps): CustomMarkerProperties {
  const options: CustomMarkerProperties = {};
  const stableProps = untrack(() => props);
  for (const key of MARKER_PROPS) {
    if (stableProps[key] !== undefined)
      (options as any)[key] = stableProps[key];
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
 * {@link AtomTextEditor} or {@link MarkerLayer}. It is invalid to
 * use this component anywhere it _does not_ eventually descend from
 * one of these two ancestors.
 */
export default function Marker(props: MarkerProps) {
  const layer = useContext(MarkerLayerContext);
  const editorContextValue = useContext(TextEditorContext);
  if (!editorContextValue) {
    throw new Error(`Marker must descend from AtomTextEditor component`);
  }
  const { editor } = editorContextValue;
  const markable = () => layer ?? editor;
  return <BareMarker {...props} markable={markable()} />;
}
