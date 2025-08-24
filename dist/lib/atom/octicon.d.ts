import { JSX } from 'solid-js';
/**
 * Props accepted by the {@link Octicon} component. In addition to those
 * listed, all attributes valid on a `span` element are also accepted.
 */
type OcticonProps = {
    /** The name of the icon to use. Do not prepend `icon-`. */
    icon: string;
    /** Any additional class names you wish to add to the element. */
    class?: string;
} & JSX.HTMLAttributes<HTMLSpanElement>;
/**
 * Render an Octicon.
 */
export default function Octicon(props: OcticonProps): JSX.Element;
export {};
