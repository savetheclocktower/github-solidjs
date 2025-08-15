import { createContext, createEffect, createSignal, mergeProps, on, onCleanup, Show, splitProps, useContext } from 'solid-js';
import { CompositeDisposable, Disposable, Range } from 'atom';

import { TextEditorContext } from './atom-text-editor';
import { MarkerLayerContext } from './marker-layer';

// MARKER PROPS
// exclusive?: boolean
// reversed?: boolean
// invalidate?: 'never' | 'surround' | 'overlap' | 'inside' | 'touch'

const EMPTY_FUNC = () => {};

const MARKER_PROPS = ['exclusive', 'reversed', 'invalidate'];

export const MarkerContext = createContext();
export const DecorableContext = createContext();

// id?: number
// bufferRange?: Range
// markable?: Markable
// children?: element
// onDidChange?: function
// handleID?: function
// handleMarker?: function

function BareMarker(rawProps) {
  const props = mergeProps({
    onDidChange: EMPTY_FUNC,
    handleID: EMPTY_FUNC,
    handleMarker: EMPTY_FUNC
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
    console.log('[BareMarker] createMarker', props.markable, props.bufferRange.toString());
    markerSubs?.dispose();
    markerSubs = new CompositeDisposable();
    subs.add(markerSubs);
    let [options] = splitProps(props, MARKER_PROPS);

    console.log('[BareMarker] options', options);

    let newMarker;
    if (props.id !== undefined) {
      newMarker = props.markable.getMarker(props.id);
      if (!newMarker) {
        throw new Error(`Invalid marker ID: ${props.id}`);
      }
      newMarker.setProperties(options);
    } else {
      newMarker = props.markable.markBufferRange(props.bufferRange, options);
      markerSubs.add(
        new Disposable(() => newMarker.destroy())
      );
    };

    markerSubs.add(newMarker.onDidChange(didChange));
    markerRef = newMarker;
    setMarker(newMarker);
    console.log('[BareMarker] set marker to', newMarker);
    props.handleID(newMarker.id);
  };

  if (props.markable) createMarker();

  // createEffect(() => {
  //   if (!props.markable) return;
  //   createMarker();
  // });

  onCleanup(() => subs?.dispose());

  createEffect(() => {
    console.log('[BareMarker] markerRef:', markerRef, 'setting buffer range:', props.bufferRange.toString());
    markerRef?.setBufferRange(props.bufferRange);
  });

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

  let decorableContextValue = () => ({
    markerRef: marker(),
    decorateMethod: 'decorateMarker'
  });

  createEffect(() => {
    console.log('[BareMarker] Decorable context value is:', decorableContextValue());
  });

  return (
    <MarkerContext.Provider value={marker()}>
      <DecorableContext.Provider value={decorableContextValue()}>
        {props.children}
      </DecorableContext.Provider>
    </MarkerContext.Provider>
  );
}

// editor?: Markable
// layer?: Markable

export default function Marker(props) {
  const layer = useContext(MarkerLayerContext);
  const editor = useContext(TextEditorContext);
  console.log('[Marker] props:', props, 'layer:', layer, 'editor:', editor);
  const markable = () => layer ?? editor;
  return (
    <BareMarker {...props} markable={markable()} />
  );
}
