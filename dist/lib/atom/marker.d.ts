import { CopyMarkerOptions, type DisplayMarker, type DisplayMarkerChangedEvent, type DisplayMarkerLayer, Range, TextEditor } from 'atom';
import { Accessor, JSX } from 'solid-js';
interface NativeMarkerProps {
    exclusive?: CopyMarkerOptions['exclusive'];
    reversed?: CopyMarkerOptions['reversed'];
    invalidate?: CopyMarkerOptions['invalidate'];
}
export declare const MarkerContext: import("solid-js").Context<Accessor<DisplayMarker | undefined> | undefined>;
export interface DecorableContextValue {
    layerRef?: DisplayMarkerLayer;
    markerRef?: Accessor<DisplayMarker | undefined>;
    decorateMethod: 'decorateMarker' | 'decorateMarkerLayer';
}
export declare const DecorableContext: import("solid-js").Context<DecorableContextValue | undefined>;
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
