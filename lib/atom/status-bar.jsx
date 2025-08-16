import { mergeProps, onCleanup, onMount } from 'solid-js';
import { Portal } from 'solid-js/web';

// children: nodes,
// statusBar: object,
// onConsumeStatusBar: func,
// className?: string

export default function StatusBar (rawProps) {
  const props = mergeProps({
    onConsumeStatusBar: (_) => {}
  }, rawProps);

  const node = document.createElement('div');
  node.classList.add('github-status-bar');

  let tile = null;

  const consumeStatusBar = () => {
    if (tile) return;
    if (!props.statusBar) return;

    console.log('status bar is:', props.statusBar);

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
