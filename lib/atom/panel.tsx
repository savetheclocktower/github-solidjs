import type { Panel, Workspace } from 'atom';
import { CompositeDisposable, Disposable } from 'atom';
import { createEffect, JSX, mergeProps, onCleanup, onMount } from 'solid-js';
import { Portal } from 'solid-js/web';

import { useAtom } from '../atom-environment';

import { EMPTY_FUNCTION } from '../helpers';

type PanelLocation =
  'top' | 'bottom' | 'left' | 'right' | 'header' | 'footer' | 'modal';

type AddPanelOptions<T> = {
  item: T;
  visible?: boolean | undefined;
  priority?: number | undefined;
};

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

interface PanelProps {
  location: PanelLocation;
  options?: AddPanelOptions<unknown>;
  onDidClosePanel?(panel: Panel): Disposable;

  children: JSX.Element;
}

export default function Panel(rawProps: PanelProps) {
  const props = mergeProps(
    {
      options: {},
      onDidClosePanel: EMPTY_FUNCTION
    },
    rawProps
  );
  const { workspace } = useAtom();

  const node = document.createElement('div');
  node.classList.add('atom-panel');

  let panel: Panel<typeof node>;

  let didDestroyDisposable = new Disposable();

  const subscriptions = new CompositeDisposable();

  const addOnDidDestroy = () => {
    didDestroyDisposable?.dispose();
    const onDidClosePanel = props.onDidClosePanel;
    didDestroyDisposable = panel.onDidDestroy(() => onDidClosePanel(panel));
    subscriptions.add(didDestroyDisposable);
  };

  const createPanel = () => {
    let item = node;
    let options = mergeProps(props.options, { item });

    panel = addPanelForLocation<typeof node>(
      workspace,
      props.location,
      options
    );

    addOnDidDestroy();
  };

  onMount(() => createPanel());

  createEffect(() => {
    if (!panel) return;
    addOnDidDestroy();
  });

  onCleanup(() => {
    subscriptions?.dispose();
    panel?.destroy();
  });

  return <Portal mount={node}>{props.children}</Portal>;
}
