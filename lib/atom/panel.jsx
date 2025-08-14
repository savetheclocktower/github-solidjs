import { mergeProps, onCleanup, onMount } from 'solid-js';
import { Portal } from 'solid-js/web';
import { CompositeDisposable } from 'atom';
import { createItem } from '../helpers';

// workspace: object
// location: 'top' | 'bottom' | 'left' | 'right' | 'header' | 'footer' | 'modal'
// children: element
// options?: object
// onDidClosePanel?: function
// itemHolder?: RefHolder

export default function Panel(rawProps) {
  const props = mergeProps({
    options: {},
    onDidClosePanel: _panel => {}
  }, rawProps);

  let panel;
  let refRoot;
  let didCloseItem = false;
  const portalContainer = document.createElement('div');
  portalContainer.classList.add('atom-panel');

  const subscriptions = new CompositeDisposable();
  onMount(() => {
    const location = props.location.substr(0, 1).toUpperCase() + props.location.substr(1);
    let methodName = `add${location}Panel`;
    let item = createItem(refRoot, props.itemHolder);
    let options = mergeProps(props.options, { item });
    panel = props.workspace[methodName](options);

    subscriptions.add(
      panel.onDidDestroy(() => {
        didCloseItem = true;
        props.onDidClosePanel(panel);
      })
    );
  });

  onCleanup(() => {
    subscriptions?.dispose();
    panel?.destroy();
  });

  return (
    <Portal mount={portalContainer}>{props.children}</Portal>
  );
}
