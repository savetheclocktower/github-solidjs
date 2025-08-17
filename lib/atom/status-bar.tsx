import { JSX, mergeProps, onCleanup, onMount } from 'solid-js';
import { Portal } from 'solid-js/web';

import type { StatusBar, Tile } from 'atom/status-bar';
import { EMPTY_FUNCTION } from '../helpers';

interface StatusBarProps {
  statusBar: StatusBar;
  onConsumeStatusBar: (statusBar: StatusBar) => unknown;
  class?: string;
  children: JSX.Element;
}

export default function StatusBar (rawProps: StatusBarProps) {
  const props = mergeProps({
    onConsumeStatusBar: EMPTY_FUNCTION
  }, rawProps);

  const node = document.createElement('div');
  node.classList.add('github-status-bar');

  let tile: Tile | undefined;

  const consumeStatusBar = () => {
    if (tile) return;
    if (!props.statusBar) return;

    tile = props.statusBar.addRightTile({
      item: node,
      priority: -50
    });

    props.onConsumeStatusBar(props.statusBar);
  };

  onCleanup(() => tile?.destroy());
  onMount(() => consumeStatusBar());

  return (
    <Portal mount={node}>
      {props.children}
    </Portal>
  );
}
