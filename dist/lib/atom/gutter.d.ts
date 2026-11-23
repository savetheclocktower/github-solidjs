import { type GutterOptions, TextEditor } from 'atom';
type GutterProps = GutterOptions & {
    editor?: TextEditor;
};
/**
 * A component that represents a gutter for an `AtomTextEditor`.
 *
 * Declare a gutter in order to add one of the given name to an editor — either
 * derived from context (when declared as a descendant of the `AtomTextEditor`
 * SolidJS component) or via the `editor` prop (when you need to add a gutter
 * to a preexisting editor).
 *
 * Unlike other components that act on text editors, this one accepts no
 * children. You may target a gutter from a `Decoration` component via its
 * name, not via parent/child relationship. A good pattern is to declare a
 * `Gutter`, then declare any associated `Marker`s as siblings. The `Marker`s
 * could then have child `Decoration` components that target the gutter by
 * name.
 *
 * @example
 * ```tsx
 * <>
 *   <Gutter name="github-comment-icon" type="decorated" />
 *   <Marker bufferRange={range}>
 *     <Decoration type="gutter" gutterName="github-comment-icon" />
 *   </Marker>
 * </>
 * ```
 */
export default function Gutter(props: GutterProps): import("solid-js").JSX.Element;
export {};
