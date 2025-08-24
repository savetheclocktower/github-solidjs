import {
  CommandRegistry,
  CommandRegistryListener,
  CompositeDisposable,
  type PaneItem,
  TextEditor,
  Workspace
} from 'atom';
import { Emitter } from 'event-kit';
import {
  For,
  JSX,
  createContext,
  createEffect,
  createSignal,
  onMount,
  useContext
} from 'solid-js';
import { Portal } from 'solid-js/web';

import StubItem from '../items/stub-item';

import URIPattern, { MinimalURIMatch, nonURIMatch } from './uri-pattern';

// import { createItem } from '../helpers';

export type AbstractPaneItem = OpenItem & {
  [key: string]: any;
};

class Holder<
  T extends Record<string | symbol, unknown> = Record<string | symbol, unknown>
> {
  resolver: ((value: T) => void) | null = null;
  promise: Promise<T> | null = null;

  emitter = new Emitter();
  value: T | null;

  constructor(value?: T | null) {
    this.value = value ?? null;
  }

  onDidChangeValue(callback: (newValue: T | null) => unknown) {
    return this.emitter.on('did-change-value', callback);
  }

  set(newValue: T | null) {
    this.value = newValue;
    this.emitter.emit('did-change-value', this.value);
    if (newValue !== null && this.resolver) {
      this.resolver(newValue);
    }
  }

  get() {
    return this.value;
  }

  getPromise(): Promise<T> {
    if (this.value !== null) {
      return Promise.resolve<T>(this.value);
    }
    this.promise = new Promise<T>((r) => (this.resolver = r));
    this.promise.then(() => {
      this.promise = this.resolver = null;
    });
    return this.promise;
  }
}

/**
 * Returns an object that acts like a pane item, but which also that proxies to
 * another object that can be defined later within a component.
 */
function createProxiedPaneItem(
  element: HTMLElement,
  override: Holder | Record<string | symbol, unknown> | null = null,
  openItemInstance: OpenItem,
  uri: string | null = null,
  primaryOverrides: Record<string | symbol, unknown> = {}
) {
  let handle =
    override && override instanceof Holder ? override : new Holder(override);

  /** @type {Record<string | symbol, unknown>} */
  const OVERRIDES: Record<string | symbol, unknown> = {
    getElement() {
      return element;
    },
    getRealItem() {
      return handle.get();
    },
    getRealItemPromise() {
      return handle.getPromise();
    },
    ...primaryOverrides
  };

  if (uri) {
    OVERRIDES.getURI = () => uri;
  }

  let item = new Proxy(OVERRIDES, {
    get(target, name) {
      // console.log('[createProxiedPaneItem] lookup of', name, 'on', target);

      if (Reflect.has(target, name)) {
        // console.log('[createProxiedPaneItem] target has it');
        return target[name];
      }

      let handleValue = handle.get();
      if (
        handleValue &&
        typeof handleValue === 'object' &&
        Reflect.has(handleValue, name)
      ) {
        // console.log('[createProxiedPaneItem] handle has it');
        return handleValue[name];
      } else if (Reflect.has(openItemInstance, name)) {
        // @ts-ignore
        let value = openItemInstance[name];
        if (typeof value === 'function') {
          return value.bind(openItemInstance);
        }
        return value;
      } else {
        return undefined;
      }
    },

    set(_target, name, value) {
      let handleValue = handle.get();
      if (handleValue && typeof handleValue === 'object') {
        handleValue[name] = value;
      }
      return true;
    },

    has(target, name) {
      let handleValue = handle.get();
      let handleValueHasProperty =
        handleValue && typeof handleValue === 'object'
          ? Reflect.has(handleValue, name)
          : false;
      let openItemInstanceHasProperty = Reflect.has(openItemInstance, name);
      return (
        handleValueHasProperty ||
        openItemInstanceHasProperty ||
        Reflect.has(target, name)
      );
    }
  });

  return { item: item as unknown as OpenItem, handle };
}

type OpenItemDidChangeNodeEvent = {
  item: OpenItem;
  node: HTMLElement;
};

/**
 * A subtree rendered through a portal onto a detached DOM node for use as the
 * root of a `PaneItem`.
 */
export class OpenItem {
  static nextId = 0;
  static NODES_FOR_ITEMS = new Map<OpenItem, HTMLElement>();
  static emitter = new Emitter();

  static setNodeForItem(item: OpenItem, node: HTMLElement) {
    let existing = this.getNodeForItem(item);
    let willFire = existing !== node;
    let result = OpenItem.NODES_FOR_ITEMS.set(item, node);
    if (willFire) {
      this.emitter.emit('did-change-node-for-item', { item, node });
    }
    return result;
  }

  static onDidChangeNodeForItem(
    callback: (event: OpenItemDidChangeNodeEvent) => unknown
  ) {
    return this.emitter.on('did-change-node-for-item', callback);
  }

  static getNodeForItem(item: OpenItem) {
    return OpenItem.NODES_FOR_ITEMS.get(item);
  }

  static didChangePaneItems() {
    console.log('[???!!!] didChangePaneItems');
    return this.emitter.emit('did-change-pane-items', [
      ...OpenItem.NODES_FOR_ITEMS.values()
    ]);
  }

  static onDidChangePaneItems(callback: (openItems: OpenItem[]) => unknown) {
    console.log('[???!!!] onDidChangePaneItems', callback);
    return this.emitter.on('did-change-pane-items', callback);
  }

  handle = new Holder();
  paneItem: AbstractPaneItem | null = null;

  isOpenItem = true;
  destroyed = false;

  embeddedEditor?: TextEditor;

  public id: number;
  emitter: Emitter = new Emitter();

  element: HTMLElement;
  subscriptions: CompositeDisposable;
  match: MinimalURIMatch;
  title?: string | ((item: OpenItem) => string);
  serializer?: () => Record<string, unknown>;

  stubItem: StubItem | null = null;
  stubProps: StubItem['props'] = {};

  constructor(
    match: MinimalURIMatch,
    element: HTMLElement | null = null,
    stub: StubItem | null = null
  ) {
    this.id = OpenItem.nextId++;

    this.element = element ?? document.createElement('div');
    this.subscriptions = new CompositeDisposable();

    this.setElement(this.element);

    this.match = match;

    this.stubItem = stub;
    this.stubProps = stub ? stub.props : {};
  }

  registerCommands(
    commandRegistry: CommandRegistry,
    commands: Record<string, CommandRegistryListener<HTMLElement>>
  ) {
    commandRegistry ??= atom.commands;
    return commandRegistry.add(this.getElement(), commands);
  }

  hydrateStub(extra = {}) {
    if (!this.stubItem) return;
    this.stubItem.setRealItem(this.create(extra));
    this.stubItem = null;
  }

  getPaneItem() {
    return this.paneItem;
  }

  setPaneItem(item: AbstractPaneItem) {
    this.paneItem = item;
    this.emitter.emit('did-change-pane-item', item);
    OpenItem.didChangePaneItems();
  }

  onDidChangePaneItem(callback: (item: AbstractPaneItem) => unknown) {
    return this.emitter.on('did-change-pane-item', callback);
  }

  isDestroyed() {
    return this.destroyed;
  }

  setOverrides(rawOverrides: PaneItemContextValue['initialOverrides']) {
    let overrides =
      typeof rawOverrides === 'function' ? rawOverrides(this) : rawOverrides;
    console.log('[OpenItem] Setting handle overrides to', overrides);
    return this.handle.set(overrides ?? null);
  }

  getStubProps() {
    let override = this.handle.get() ?? {};
    let itemProps = {
      // @ts-ignore
      title: override.getTitle?.() ?? null,
      // @ts-ignore
      iconName: override.getIconName?.() ?? null
    };

    return {
      ...this.stubProps,
      ...itemProps
    };
  }

  create(extra = {}) {
    let { item } = createProxiedPaneItem(
      this.element,
      this.handle,
      this,
      this.match.getURI(),
      extra
    );
    return item;
  }

  getElement() {
    return this.element;
  }

  setElement(node: HTMLElement) {
    this.element = node;
    this.element.tabIndex = -1;
    this.element.classList.add('github-PaneItem');
    this.element.onfocus ??= this.onFocus.bind(this);
    OpenItem.setNodeForItem(this, node);
  }

  onDidChangeNode(callback: (node: HTMLElement) => unknown) {
    let wrapped: (event: OpenItemDidChangeNodeEvent) => unknown = ({
      item,
      node
    }) => {
      if (item !== this) return;
      callback(node);
    };
    return OpenItem.onDidChangeNodeForItem(wrapped);
  }

  destroy() {
    this.subscriptions.dispose();
    this.destroyed = true;
  }

  getURI() {
    return this.match.getURI() ?? '';
  }

  getTitle() {
    return typeof this.title === 'function'
      ? this.title(this)
      : this.title ?? '';
  }

  setTitle(newTitle: string) {
    this.title = newTitle;
    this.emitter.emit('did-change-title', newTitle);
    // TODO: Trigger did-change-title?
  }

  onDidChangeTitle(callback: (newTitle: string) => unknown) {
    return this.emitter.on('did-change-title', callback);
  }

  addClassName(className: string) {
    this.element.classList.add(className);
  }

  getKey() {
    return this.id;
  }

  onFocus() {
    // Try to proxy this to the override in case it implements a `focus`
    // method.
    let handleValue = this.handle.get();
    if (implementsFocusMethod(handleValue)) {
      return handleValue.focus();
    }
  }

  // TODO
  setSerialize(serializer: any) {
    this.serializer = serializer;
  }
}

type PaneItemOverrides = Record<string | symbol, unknown>;

interface PaneItemContextValue {
  /**
   * The base {@link OpenItem} that spawned a given pane item.
   */
  openItem: OpenItem;
  /**
   * The augmented pane item that inherits most of its members from `OpenItem`.
   */
  item: AbstractPaneItem | null;

  /**
   * Any URL params that were present in the pane's URI.
   * @type {[type]}
   */
  params: Record<string, string>;

  /**
   * Any overrides that were known at build time.
   */
  initialOverrides:
    | PaneItemOverrides
    | ((item: OpenItem) => PaneItemOverrides)
    | undefined;
}

export const PaneItemContext = createContext<PaneItemContextValue>();

// What does a `PaneItem` component do?
//
// * Given a workspace and a URI pattern, it defines an opener on the
//   workspace.
// * It manages all the views that are created by the opener.

// workspace: PropTypes.object.isRequired,
// children: PropTypes.func.isRequired,
// uriPattern: PropTypes.string.isRequired,
// class: string,

type ObjectPaneItem = Exclude<PaneItem, HTMLElement>;
// type MinimalPaneItem = Pick<ObjectPaneItem, 'getElement' | 'getURI'>;

function isObjectPaneItem(item: any): item is ObjectPaneItem {
  if (typeof item !== 'object' || item == null) return false;
  return ['getElement', 'getURI', 'getTitle'].every((name) => {
    return name in item && item[name] && typeof item[name] === 'function';
  });
}

// function isMinimalPaneItem (item: any): item is MinimalPaneItem {
//   if (typeof item !== 'object' || item == null) return false;
//   return ('getElement' in item) && (typeof item.getElement === 'function');
// }

interface PaneItemProps {
  /**
   * The {@link Workspace}; will typically be `atom.workspace`.
   */
  workspace: Workspace;

  /**
   * Any content to render within each pane item that responds to the given
   * URI.
   */
  children: JSX.Element;

  /** Any extra class names to add to the root element of the pane item. */
  class?: string;

  /**
   * The URI pattern that indicates which URIs this `PaneItem` should respond
   * to.
   */
  uriPattern: URIPattern | string;

  /**
   * Any overrides that are known at build time or creation time. These will be
   * mixed into the returned `PaneItem` via `Proxy`.
   */
  overrides?: PaneItemOverrides | ((item: OpenItem) => PaneItemOverrides);
}

/**
 * Registers an opener with the current Atom workspace as long as this
 * component is mounted. The opener will trigger on URIs that match a specified
 * pattern and render a subtree returned by a render prop.
 *
 * The render prop can receive three arguments:
 *
 * * ref: A SolidJS ref. If used as the target for a ref, the referenced
 *   component will be used as the "item" of the pane item - its `getTitle()`,
 *   `getIconName()`, and other methods will be used by the pane.
 * * params: An object containing the named parameters captured by the URI
 *   pattern.
 * * uri: The exact, matched URI used to launch this item.
 *
 * render() {
 *   return (
 *     <PaneItem workspace={props.workspace} uriPattern='atomx-github-solidjs://host/{id}'>
 *       {(ref, params) => (
 *         <ItemComponent ref={ref} id={params.id} />
 *       )}
 *     </PaneItem>
 *   );
 * }
 */
export default function PaneItem(props: PaneItemProps) {
  let initialPaneItems = props.workspace.getPaneItems();

  if (typeof props.uriPattern !== 'string') {
    console.error('[PaneItem] INVALID props:', props);
  }

  const uriPattern = () => {
    return typeof props.uriPattern === 'string'
      ? new URIPattern(props.uriPattern)
      : props.uriPattern;
  };

  // Surveys all the pane items in the workspace on instantiation to see if it
  // should claim any of them as its own.
  let initialCurrentlyOpenValue = initialPaneItems.reduce<OpenItem[]>(
    (arr, item) => {
      if (!isObjectPaneItem(item)) return arr;

      let element = item.getElement?.() ?? null;
      let match = item.getURI
        ? uriPattern().matches(item.getURI())
        : nonURIMatch;
      let stub = StubItem.is(item) ? item : null;

      if (element && match.ok()) {
        let openItem = new OpenItem(match, element, stub);
        arr.push(openItem);
      }

      return arr;
    },
    []
  );

  const subscriptions = new CompositeDisposable();

  // One instance of `PaneItem` managers an arbitrary number of the same kind
  // of view. When this collection changes, we re-render.
  const [currentlyOpen, setCurrentlyOpen] = createSignal<OpenItem[]>(
    initialCurrentlyOpenValue
  );

  const handleDidChangePaneItems = (_openItems: OpenItem[]) => {
    console.log('[???!!!] handleDidChangePaneItems:', _openItems);
    setCurrentlyOpen((prev) => [...prev]);
    forceUpdate();
  };

  const [_key, setKey] = createSignal<number>(0);

  const forceUpdate = () => setKey((prev) => prev + 1);

  subscriptions.add(OpenItem.onDidChangePaneItems(handleDidChangePaneItems));

  // The opener function that runs against all URIs that Pulsar requests to
  // open. Will match against the given `uriPattern` and respond to the opener
  // if the URI matches.
  const opener = (uri: string) => {
    let matches = uriPattern().matches(uri);
    if (!matches.ok()) return undefined;

    let openItem = new OpenItem(matches);
    if (props.overrides) {
      openItem.setOverrides(props.overrides);
    }
    if (props.class) {
      openItem.addClassName(props.class);
    }

    // Adding the new item to this collection triggers a synchronous render. By
    // the time we're done, `openItem.element` exists and is whatever we
    // assigned the `ref` to.
    setCurrentlyOpen((prevCurrentlyOpen) => {
      return [...prevCurrentlyOpen, openItem];
    });

    let paneItem = openItem.create({
      copy: () => copyOpenItem(openItem)
    });

    console.warn(
      '[???!!!] setting paneItem',
      paneItem,
      'on OpenItem',
      openItem.id,
      openItem
    );
    openItem.setPaneItem(paneItem);

    registerCloseListener(paneItem, openItem);

    console.log(
      '[PaneItem] Returning item:',
      openItem,
      'with element:',
      openItem.element
    );
    if (!isObjectPaneItem(paneItem)) {
      console.error(`[PaneItem] Pane item failed sanity check:`, paneItem);
      console.warn('[PaneItem] Sanity check: ', paneItem, {
        // @ts-ignore
        title: paneItem.getTitle?.(),
        // @ts-ignore
        element: paneItem.getElement?.(),
        // @ts-ignore
        defaultLocation: paneItem.getDefaultLocation?.(),
        // @ts-ignore
        preferredWidth: paneItem.getPreferredWidth?.()
      });
      return undefined;
    }
    return paneItem;
  };

  // In React, this was done on mount. But we don't need to wait that long, and
  // it's better to get this in place sooner rather than later.
  subscriptions.add(props.workspace.addOpener(opener));

  const copyOpenItem = (openItem: OpenItem) => {
    const matches = uriPattern().matches(openItem.getURI());
    if (!matches.ok()) return null;

    const stub = StubItem.create(
      'generic',
      openItem.getStubProps(),
      openItem.getURI()
    );

    let copy = new OpenItem(matches, stub.getElement(), stub);
    setCurrentlyOpen((prevCurrentlyOpen) => {
      return [...prevCurrentlyOpen, copy];
    });
    registerCloseListener(stub, copy);
    copy.hydrateStub({
      copy: () => copyOpenItem(copy)
    });
    return stub;
  };

  const registerCloseListener = (paneItem: any, openItem: OpenItem) => {
    let sub = props.workspace.onDidDestroyPaneItem(({ item }) => {
      if (item !== paneItem) return;
      sub.dispose();
      subscriptions.remove(sub);
      setCurrentlyOpen((prevCurrentlyOpen) => {
        return prevCurrentlyOpen.filter((o) => o !== openItem);
      });
    });

    subscriptions.add(sub);
  };

  // TODO: Figure out how to communicate from this parent component to each of
  // the possible children.

  onMount(() => {
    // When we mount, we add an opener for this pane item's URI pattern.
    subscriptions.add(
      props.workspace.onDidAddPaneItem(({ item }) => {
        if (!StubItem.is(item)) return;
        let match = uriPattern().matches(item.getURI());
        if (!match.ok()) return;

        let stub = item._getStub();

        if (stub.getRealItem() !== null) {
          // This stub has already been de-stubbed. No further intervention
          // is needed.
          return;
        }

        let openItem = new OpenItem(match, item.element, stub);
        openItem.hydrateStub({
          copy: () => copyOpenItem(openItem)
        });

        if (props.class) {
          openItem.addClassName(props.class);
        }

        registerCloseListener(item, openItem);
        setCurrentlyOpen((prevCurrentlyOpen) => {
          return [...prevCurrentlyOpen, openItem];
        });
      })
    );

    for (let openItem of currentlyOpen()) {
      registerCloseListener(openItem.stubItem, openItem);
      openItem.hydrateStub({
        copy: () => copyOpenItem(openItem)
      });

      if (props.class) {
        openItem.addClassName(props.class);
      }
    }
  });

  return (
    <For each={currentlyOpen()}>
      {(item) => {
        let match = item.getURI
          ? uriPattern().matches(item.getURI())
          : nonURIMatch;

        // Use context to hand certain values to the child component. The
        // child within `PaneItem` will be used to render each of what may be
        // multiple of a given kind of pane item, so context is used for the
        // values that will vary between instances.
        const contextValue = {
          item: item.getPaneItem(),
          openItem: item,
          initialOverrides: props.overrides,
          params: match.getParams()
        };

        return (
          <Portal mount={item.element}>
            <PaneItemContext.Provider value={contextValue}>
              {props.children}
            </PaneItemContext.Provider>
          </Portal>
        );
      }}
    </For>
  );
}

/**
 * A hook that allows any component within a `PaneItem` to override the
 * interface exposed by the pane item.
 *
 * Acts like {@link createEffect}, returning a getter/setter tuple. If you need
 * to change the interface after creation, invoke the setter; the proxied pane
 * item will be updated to reflect the newly injected object.
 */
export function useOverridePaneItem(initialOverrides: PaneItemOverrides) {
  const { openItem, initialOverrides: originalOverrides } = useContext(
    PaneItemContext
  ) ?? {
    openItem: undefined,
    initialOverrides: undefined
  };
  const tuple = createSignal<Record<string, unknown>>(
    initialOverrides ?? originalOverrides
  );
  const [overrides] = tuple;

  // Keep the proxied item in sync with the overrides.
  createEffect(() => openItem?.handle.set(overrides()));

  return tuple;
}

// export function usePaneItemTitle(_paneItem) {
//   // TODO
// }

function implementsFocusMethod(item: unknown): item is { focus: () => void } {
  if (typeof item !== 'object' || item == null) return false;
  if (!('focus' in item)) return false;
  return typeof item.focus === 'function';
}
