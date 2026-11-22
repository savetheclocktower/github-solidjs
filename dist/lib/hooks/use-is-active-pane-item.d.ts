/**
 * Returns an accessor for whether any pane's active item satisfies
 * `predicate`:
 *
 * ```ts
 * const isPreviewActive = useIsActivePaneItem((item) =>
 *   item instanceof CommitPreviewItem &&
 *   item.getWorkingDirectory() === props.workingDirectory
 * );
 * ```
 *
 * Updates when the active pane item changes, and when any signal or prop the
 * predicate reads changes.
 */
export default function useIsActivePaneItem(predicate: (item: unknown) => boolean): import("solid-js").Accessor<boolean>;
