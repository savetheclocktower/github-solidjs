import { JSX } from 'solid-js';
import { CopyMarkerOptions, type DisplayMarker, type DisplayMarkerLayer, type MarkerChangedEvent, Range, TextEditor } from 'atom';
interface NativeMarkerProps {
    exclusive?: CopyMarkerOptions['exclusive'];
    reversed?: CopyMarkerOptions['reversed'];
    invalidate?: CopyMarkerOptions['invalidate'];
}
export declare const MarkerContext: import("solid-js").Context<DisplayMarker | undefined>;
export interface DecorableContextValue {
    layerRef?: DisplayMarkerLayer;
    markerRef?: DisplayMarker;
    decorateMethod: 'decorateMarker' | 'decorateMarkerLayer';
}
export declare const DecorableContext: import("solid-js").Context<DecorableContextValue | undefined>;
type Markable = TextEditor | DisplayMarkerLayer;
type AugmentedMarkerChangedEvent = MarkerChangedEvent & {
    oldRange: Range;
    newRange: Range;
};
interface BareMarkerPropsExtra {
    id?: number;
    bufferRange: Range;
    markable?: Markable;
    children?: JSX.Element;
    onDidChange?(event: AugmentedMarkerChangedEvent): unknown;
    handleID?(id: string): unknown;
    handleMarker?(marker: DisplayMarker): unknown;
}
type BareMarkerProps = BareMarkerPropsExtra & NativeMarkerProps;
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
export default function Marker(props: MarkerProps): JSX.Element;
export {};
