import { createEffect, mergeProps, onCleanup, onMount } from 'solid-js';
import { Portal } from 'solid-js/web';
import { CompositeDisposable, Disposable } from 'atom';
import { EMPTY_FUNCTION } from '../helpers';

import type { Panel, Workspace } from 'atom';

type PanelLocation = 'top' | 'bottom' | 'left' | 'right' | 'header' | 'footer' | 'modal';
type AddPanelOptions<T> = {
  item: T;
  visible?: boolean | undefined;
  priority?: number | undefined
};

// workspace: object
// location: 'top' | 'bottom' | 'left' | 'right' | 'header' | 'footer' | 'modal'
// children: element
// options?: object
// onDidClosePanel?: function
// itemHolder?: RefHolder

function addPanelForLocation<T>(
  workspace: Workspace,
  location: PanelLocation,
  options: AddPanelOptions<T>
): Panel<T> {
  switch (location) {
    case 'top':
      return workspace.addTopPanel<T>(options);
    case 'bottom':
      return workspace.addBottomPanel<T>(options);
    case 'left':
      return workspace.addLeftPanel<T>(options);
    case 'right':
      return workspace.addRightPanel<T>(options);
    case 'header':
      return workspace.addHeaderPanel<T>(options);
    case 'footer':
      return workspace.addFooterPanel<T>(options);
    case 'modal':
      return workspace.addModalPanel<T>(options);
    default:
      throw new Error('Unrecognized panel location');
  }
}

export default function Panel(rawProps) {
  const props = mergeProps({
    options: {},
    onDidClosePanel: EMPTY_FUNCTION
  }, rawProps);

  const node = document.createElement('div');
  node.classList.add('atom-panel');

  let panel: Panel<typeof node>;

  let didDestroyDisposable = new Disposable();

  const subscriptions = new CompositeDisposable();

  const addOnDidDestroy = () => {
    didDestroyDisposable?.dispose();
    didDestroyDisposable = panel.onDidDestroy(
      () => props.onDidClosePanel(panel)
    );
    subscriptions.add(didDestroyDisposable);
  };

  const createPanel = () => {
    let item = node;
    let options = mergeProps(props.options, { item });

    panel = addPanelForLocation<typeof node>(props.workspace, props.location, options);

    addOnDidDestroy();
  };

  onMount(() => createPanel());

  createEffect(() => {
    if (!panel) return;
    if (props.onDidClosePanel) {
      addOnDidDestroy();
    }
  });

  onCleanup(() => {
    subscriptions?.dispose();
    panel?.destroy();
  });

  return (
    <Portal mount={node}>{props.children}</Portal>
  );
}
