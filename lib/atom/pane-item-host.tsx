import { Workspace } from 'atom';
import { CompositeDisposable } from 'event-kit';
import { For, JSX, createSignal, onCleanup } from 'solid-js';
import { Portal } from 'solid-js/web';

import BasePaneItem from './base-pane-item';

/** A pane item class that a `PaneItemHost` can manage. */
export interface PaneItemType<T extends BasePaneItem> {
  new (uri: string): T;
  /** Whether this class handles the given URI. */
  matches(uri: string): boolean;
}

interface PaneItemHostProps<T extends BasePaneItem> {
  workspace: Workspace;
  type: PaneItemType<T>;
  /** Renders the view for one item. */
  children: (item: T) => JSX.Element;
}

/**
 * Renders views for every pane item of a given class, for as long as this
 * component is mounted.
 *
 * Items come from three places:
 *
 * - an opener that this component registers for URIs the class matches;
 * - items that already exist when this component mounts (e.g., ones that were
 *   deserialized at startup, before the package activated);
 * - items added to the workspace later by other means (e.g., copies made when
 *   a pane is split).
 */
export default function PaneItemHost<T extends BasePaneItem>(
  props: PaneItemHostProps<T>
) {
  const subscriptions = new CompositeDisposable();
  const [items, setItems] = createSignal<T[]>([]);

  // Given an item that may be owned by us, determines if it's an instance of
  // our type… and, if so, adds it to our managed collection of instances.
  const adopt = (item: unknown) => {
    if (!(item instanceof props.type) || item.isDestroyed()) return;
    setItems((prev) => (prev.includes(item) ? prev : [...prev, item]));
  };

  for (let item of props.workspace.getPaneItems()) adopt(item);

  subscriptions.add(
    props.workspace.addOpener((uri: string) => {
      if (!props.type.matches(uri)) return undefined;
      let item = new props.type(uri);
      // Renders synchronously, so the view exists before Pulsar attaches the
      // item.
      adopt(item);
      return item;
    }),
    props.workspace.onDidAddPaneItem(({ item }) => adopt(item)),
    props.workspace.onDidDestroyPaneItem(({ item }) => {
      setItems((prev) => prev.filter((each) => each !== item));
    })
  );

  onCleanup(() => subscriptions.dispose());

  return (
    <For each={items()}>
      {(item) => (
        <Portal mount={item.getElement()}>{props.children(item)}</Portal>
      )}
    </For>
  );
}
