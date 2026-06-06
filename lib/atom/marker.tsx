import {
  CompositeDisposable,
  CopyMarkerOptions,
  type DisplayMarker,
  type DisplayMarkerChangedEvent,
  type DisplayMarkerLayer,
  Disposable,
  type Marker,
  Range,
  TextEditor
} from 'atom';
import {
  JSX,
  createContext,
  createEffect,
  createSignal,
  mergeProps,
  onCleanup,
  splitProps,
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

export const MarkerContext = createContext<DisplayMarker>();

export interface DecorableContextValue {
  layerRef?: DisplayMarkerLayer;
  markerRef?: DisplayMarker;
  decorateMethod: 'decorateMarker' | 'decorateMarkerLayer';
}

export const DecorableContext = createContext<DecorableContextValue>();

// id?: number
// bufferRange?: Range
// markable?: Markable
// children?: element
// onDidChange?: function
// handleID?: function
// handleMarker?: function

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
  handleID?(id: string): unknown;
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

  console.log('[BareMarker] props:', props);

  let markerRef: DisplayMarker | undefined;

  const [marker, setMarker] = createSignal<DisplayMarker | undefined>(
    undefined
  );

  let markerSubs = new CompositeDisposable();
  let subs = new CompositeDisposable();

  createEffect(() => {
    if (!markerRef) return;
    props.handleMarker(markerRef);
  });

  const didChange = (event: DisplayMarkerChangedEvent) => {
    let reversed = markerRef?.isReversed() ?? false;

    let oldBufferStartPosition = reversed
      ? event.oldHeadBufferPosition
      : event.oldTailBufferPosition;
    let oldBufferEndPosition = reversed
      ? event.oldTailBufferPosition
      : event.oldHeadBufferPosition;

    let newBufferStartPosition = reversed
      ? event.newHeadBufferPosition
      : event.newTailBufferPosition;
    let newBufferEndPosition = reversed
      ? event.newTailBufferPosition
      : event.newHeadBufferPosition;

    props.onDidChange({
      oldRange: new Range(oldBufferStartPosition, oldBufferEndPosition),
      newRange: new Range(newBufferStartPosition, newBufferEndPosition),
      ...event
    });
  };

  const createMarker = () => {
    if (!props.markable) return;
    markerSubs?.dispose();
    markerSubs = new CompositeDisposable();
    subs.add(markerSubs);

    let [options] = splitProps(props, MARKER_PROPS);

    let newMarker: DisplayMarker | undefined;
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
      markerSubs.add(new Disposable(() => newMarker?.destroy()));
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
  createEffect(() => {
    if (marker()) return;
    if (!props.markable) return;
    createMarker();
  });

  onCleanup(() => subs?.dispose());

  // Keep the marker itself in sync if `props.bufferRange` changes
  // later.
  createEffect(() => markerRef?.setBufferRange(props.bufferRange));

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

  let decorableContextValue = (): DecorableContextValue => ({
    markerRef: marker(),
    decorateMethod: 'decorateMarker'
  });

  return (
    <MarkerContext.Provider value={marker()}>
      <DecorableContext.Provider value={decorableContextValue()}>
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
  let { editor } = editorContextValue;
  const markable = () => layer ?? editor;
  return <BareMarker {...props} markable={markable()} />;
}
