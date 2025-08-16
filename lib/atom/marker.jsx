import {
  createContext,
  createEffect,
  createSignal,
  mergeProps,
  onCleanup,
  splitProps,
  useContext
} from 'solid-js';
import { CompositeDisposable, Disposable, Range } from 'atom';

import { TextEditorContext } from './atom-text-editor';
import { MarkerLayerContext } from './marker-layer';

import { EMPTY_FUNCTION } from '../helpers';

/**
 * @typedef NativeMarkerProps
 * @property {boolean} exclusive
 * @property {boolean} reversed
 * @property {import('atom').CopyMarkerOptions['invalidate']=} invalidate
 */

/** @type {Array<keyof NativeMarkerProps>} */
const MARKER_PROPS = ['exclusive', 'reversed', 'invalidate'];

/**
 * @type {import('solid-js').Context<import('atom').Marker>}
 */
export const MarkerContext = createContext();

/**
 * @typedef DecorableContextValue
 * @property {import('atom').DisplayMarkerLayer=} layerRef
 * @property {import('atom').DisplayMarker=} markerRef
 * @property {'decorateMarker' | 'decorateMarkerLayer'} decorateMethod
 */

/**
 * @type {import('solid-js').Context<DecorableContextValue>}
 */
export const DecorableContext = createContext();

// id?: number
// bufferRange?: Range
// markable?: Markable
// children?: element
// onDidChange?: function
// handleID?: function
// handleMarker?: function

/**
 * @typedef {import('atom').TextEditor | import('atom').DisplayMarkerLayer} Markable
 */

/**
 * @typedef {import('atom').MarkerChangedEvent} AugmentedMarkerChangedEvent
 * @property {import('atom').Range} oldRange
 * @property {import('atom').Range} newRange
 */

/**
 * @typedef BareMarkerPropsExtra
 * @property {number=} id
 * @property {import('atom').Range=} bufferRange
 * @property {Markable=} markable
 * @property {import('solid-js').JSX.Element=} children
 * @property {function(import('atom').MarkerChangedEvent): unknown} onDidChange
 * @property {function(string): unknown} handleID
 * @property {function(import('atom').Marker): unknown} handleMarker
 */

/** @typedef {BareMarkerPropsExtra & NativeMarkerProps} BareMarkerProps */


/**
 * @param {BareMarkerProps} rawProps
 */
function BareMarker(rawProps) {
  const props = mergeProps({
    onDidChange: EMPTY_FUNCTION,
    handleID: EMPTY_FUNCTION,
    handleMarker: EMPTY_FUNCTION
  }, rawProps);

  console.log('[BareMarker] props:', props);

  let markerRef;

  const [marker, setMarker] = createSignal(null);

  let markerSubs = new CompositeDisposable();
  let subs = new CompositeDisposable();

  createEffect(() => {
    if (!markerRef) return;
    props.handleMarker(markerRef)
  });

  const didChange = (event) => {
    let reversed = markerRef?.isReversed() ?? false

    let oldBufferStartPosition = reversed ? event.oldHeadBufferPosition : event.oldTailBufferPosition;
    let oldBufferEndPosition = reversed ? event.oldTailBufferPosition : event.oldHeadBufferPosition;

    let newBufferStartPosition = reversed ? event.newHeadBufferPosition : event.newTailBufferPosition;
    let newBufferEndPosition = reversed ? event.newTailBufferPosition : event.newHeadBufferPosition;

    props.onDidChange({
      oldRange: new Range(oldBufferStartPosition, oldBufferEndPosition),
      newRange: new Range(newBufferStartPosition, newBufferEndPosition),
      ...event
    });
  };

  const createMarker = () => {
    markerSubs?.dispose();
    markerSubs = new CompositeDisposable();
    subs.add(markerSubs);

    let [options] = splitProps(props, MARKER_PROPS);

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
      // No `id` property given, so we'll create a new `Marker`.
      newMarker = props.markable.markBufferRange(props.bufferRange, options);
      markerSubs.add(
        new Disposable(() => newMarker.destroy())
      );
    };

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

  /** @returns {DecorableContextValue} */
  let decorableContextValue = () => ({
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

/**
 * @typedef {BareMarkerProps} MarkerProps
 * @property {import('atom').TextEditor=} editor
 * @property {import('atom').DisplayMarkerLayer=} layer
 */

/**
 * Create a marker within the given context.
 *
 * The marker will attach to the nearest applicable ancestor — either
 * {@link AtomTextEditor} or {@link MarkerLayer}. It is invalid to
 * use this component anywhere it _does not_ eventually descend from
 * one of these two ancestors.
 *
 * @param {MarkerProps} props
 */
export default function Marker(props) {
  const layer = useContext(MarkerLayerContext);
  const editor = useContext(TextEditorContext);
  const markable = () => layer ?? editor;
  return (
    <BareMarker {...props} markable={markable()} />
  );
}
