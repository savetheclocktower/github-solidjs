import type { DisplayMarkerLayer, MarkerLayer, TextEditor } from 'atom';
import { JSX } from 'solid-js';
import { RefCallback } from '../utils/types';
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
declare function MarkerLayer(props: MarkerLayerProps): JSX.Element;
export declare const MarkerLayerContext: import("solid-js").Context<DisplayMarkerLayer | undefined>;
export default MarkerLayer;
