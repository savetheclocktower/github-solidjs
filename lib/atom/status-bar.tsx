import type { StatusBar, Tile } from 'atom/status-bar';
import { createEffect, JSX, mergeProps, onCleanup, untrack } from 'solid-js';
import { Portal } from 'solid-js/web';

import { EMPTY_FUNCTION } from '../helpers';

interface StatusBarProps {
  statusBar?: StatusBar;
  onConsumeStatusBar: (statusBar: StatusBar) => unknown;
  class?: string;
  children: JSX.Element;

  position?: 'left' | 'right';
  priority?: number;
}

export default function StatusBar(rawProps: StatusBarProps) {
  const props = mergeProps(
    { onConsumeStatusBar: EMPTY_FUNCTION, position: 'right', priority: -50 },
    rawProps
  );

  const node = document.createElement('div');
  node.classList.add('github-status-bar');

  // The status bar service usually arrives after this component mounts
  // (Pulsar connects services after `activate`), so add the tile whenever a
  // status bar shows up. Changing the side or priority moves the tile.
  createEffect(() => {
    const statusBar = props.statusBar;
    if (!statusBar) return;
    const options = { item: node, priority: props.priority };
    const tile: Tile =
      props.position === 'left'
        ? statusBar.addLeftTile(options)
        : statusBar.addRightTile(options);
    untrack(() => props.onConsumeStatusBar(statusBar));
    onCleanup(() => tile.destroy());
  });

  createEffect(() => {
    // Read once: the cleanup runs after `class` has changed, so reading the
    // prop there would remove the new class instead of the old one.
    let className = props.class;
    if (!className) return;
    node.classList.add(className);
    onCleanup(() => node.classList.remove(className));
  });

  return <Portal mount={node}>{props.children}</Portal>;
}
