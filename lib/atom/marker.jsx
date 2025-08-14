import { createContext, createEffect, mergeProps, on, onCleanup, Show, splitProps, useContext } from 'solid-js';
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

  let markerRef;

  let markerSubs = new CompositeDisposable();
  let subs = new CompositeDisposable();

  createEffect(() => {
    if (!markerRef) return;
    props.handleMarker(markerRef)
  });

  createEffect(() => {
    if (!props.markable) return
    createMarker();
  })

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
    let [_, options] = splitProps(props, MARKER_PROPS);

    let marker;
    if (props.id !== undefined) {
      marker = props.markable.getMarker(props.id);
      if (!marker) {
        throw new Error(`Invalid marker ID: ${props.id}`);
      }
      marker.setProperties(options);
    } else {
      marker = props.markable.markBufferRange(props.bufferRange, options);
      markerSubs.add(
        new Disposable(() => marker.destroy())
      );
    };

    markerSubs.add(marker.onDidChange(didChange));
    markerRef = marker;
    props.handleID(marker.id);
  };

  onCleanup(() => {
    subs?.dispose();
  });

  createEffect(
    on(
      () => props.bufferRange,
      (prev, current) => {
        if (!prev.isEqual(current)) {
          markerRef?.setBufferRange(current);
        }
      }
    )
  );

  let decorable = {
    markerRef: markerRef,
    decorateMethod: 'decorateMarker'
  };

  return (
    <MarkerContext.Provider value={markerRef}>
      <DecorableContext.Provider value={decorable}>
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
  return (
    <>
      <Show when={layer}>
        <BareMarker {...props} markable={null} />
      </Show>
      <Show when={!layer}>
        <BareMarker {...props} markable={editor} />
      </Show>
    </>
  );
}
