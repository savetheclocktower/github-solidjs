import { CompositeDisposable } from 'event-kit';
import { createSignal, For, JSX, onCleanup, untrack } from 'solid-js';
import { Portal } from 'solid-js/web';

import { useAtom } from '../atom-environment';

import BasePaneItem from './base-pane-item';

/** A pane item class that a `PaneItemHost` can manage. */
export interface PaneItemType<T extends BasePaneItem> {
  new (uri: string): T;
  /** Whether this class handles the given URI. */
  matches(uri: string): boolean;
}

interface PaneItemHostProps<T extends BasePaneItem> {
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
  const { workspace } = useAtom();

  // Hint that `workspace` and `type` are stable over this component's entire
  // lifecycle.
  const ItemType = untrack(() => props.type);

  // Given an item that may be owned by us, determines if it's an instance of
  // our type… and, if so, adds it to our managed collection of instances.
  const adopt = (item: unknown) => {
    if (!(item instanceof ItemType) || item.isDestroyed()) return;
    setItems((prev) => (prev.includes(item) ? prev : [...prev, item]));
  };

  // Every pane item that was already present at initialization is a candidate
  // for adoption.
  for (const item of workspace.getPaneItems()) adopt(item);

  subscriptions.add(
    workspace.addOpener((uri: string) => {
      if (!ItemType.matches(uri)) return undefined;
      const item = new ItemType(uri);
      // Renders synchronously, so the view exists before Pulsar attaches the
      // item.
      adopt(item);
      return item;
    }),
    workspace.onDidAddPaneItem(({ item }) => adopt(item)),
    workspace.onDidDestroyPaneItem(({ item }) => {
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
