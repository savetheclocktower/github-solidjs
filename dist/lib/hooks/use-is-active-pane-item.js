'use strict';

var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');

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
function useIsActivePaneItem(predicate) {
  const {
    workspace
  } = lib_atomEnvironment.useAtom();
  // Pulsar's active items aren't reactive; bump this when they change.
  const [activeItemsChanged, setActiveItemsChanged] = solid.createSignal(0, {
    equals: false
  });
  const subscription = workspace.getCenter().onDidChangeActivePaneItem(() => setActiveItemsChanged(0));
  solid.onCleanup(() => subscription.dispose());
  return solid.createMemo(() => {
    activeItemsChanged();
    return workspace.getPanes().some(pane => predicate(pane.getActiveItem()));
  });
}

module.exports = useIsActivePaneItem;
