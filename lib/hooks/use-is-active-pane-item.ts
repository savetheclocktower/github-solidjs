import { createMemo, createSignal, onCleanup } from 'solid-js';

import { useAtom } from '../atom-environment';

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
export default function useIsActivePaneItem(
  predicate: (item: unknown) => boolean
) {
  const { workspace } = useAtom();
  // Pulsar's active items aren't reactive; bump this when they change.
  const [activeItemsChanged, setActiveItemsChanged] = createSignal(0, {
    equals: false
  });

  const subscription = workspace
    .getCenter()
    .onDidChangeActivePaneItem(() => setActiveItemsChanged(0));
  onCleanup(() => subscription.dispose());

  return createMemo(() => {
    activeItemsChanged();
    return workspace.getPanes().some((pane) => predicate(pane.getActiveItem()));
  });
}
