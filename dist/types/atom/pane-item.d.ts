export = PaneItem;
/**
 * Registers an opener with the current Atom workspace as long as this
 * component is mounted. The opener will trigger on URIs that match a specified
 * pattern and render a subtree returned by a render prop.
 *
 * The render prop can receive three arguments:
 *
 * * ref: A SolidJS ref. If used as the target for a ref, the referenced
 *   component will be used as the "item" of the pane item - its `getTitle()`,
 *   `getIconName()`, and other methods will be used by the pane.
 * * params: An object containing the named parameters captured by the URI
 *   pattern.
 * * uri: The exact, matched URI used to launch this item.
 *
 * render() {
 *   return (
 *     <PaneItem workspace={props.workspace} uriPattern='atom-github://host/{id}'>
 *       {(ref, params) => (
 *         <ItemComponent ref={ref} id={params.id} />
 *       )}
 *     </PaneItem>
 *   );
 * }
 */
declare function PaneItem(props: any): import("solid-js").JSX.Element;
