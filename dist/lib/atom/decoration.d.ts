import { type DecorationOptions, DisplayMarker, DisplayMarkerLayer, TextEditor } from 'atom';
import { JSX } from 'solid-js';
/**
 * Props that don't map directly to options that can be specified in
 * `decorateMarker` or `decorateMarkerLayer`.
 */
interface ExtraDecorationProps {
    gutterName?: string;
    children?: JSX.Element;
}
type DecorationProps = DecorationOptions & ExtraDecorationProps & {
    editor?: TextEditor;
    decorable?: DisplayMarker | DisplayMarkerLayer;
};
/**
 * Apply decorations to the nearest ancestor {@link DisplayMarker} or
 * {@link DisplayMarkerLayer}.
 *
 * You may also apply a decoration to a pre-existing {@link DisplayMarker} or
 * {@link DisplayMarkerLayer} by passing it as the `decorable` prop.
 */
export default function Decoration(props: DecorationProps): JSX.Element;
export {};
