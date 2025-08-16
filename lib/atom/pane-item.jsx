import { Emitter } from 'event-kit';
import { For, createContext, createEffect, createSignal, on, onMount, useContext } from 'solid-js';
import { Portal, render } from 'solid-js/web';
import { CompositeDisposable } from 'atom';
import URIPattern, { nonURIMatch } from './uri-pattern';
import StubItem from '../items/stub-item';
// import { createItem } from '../helpers';

/**
 * @template T
 */
class Holder {
  /** @type {(value: T | PromiseLike<T>) => void | null} */
  resolver = null;

  /** @type {Promise<T> | null} */
  promise = null;

  emitter = new Emitter();

  constructor(value) {
    this.value = value;
  }

  onDidChangeValue(callback) {
    return this.emitter.on('did-change-value', callback);
  }

  /**
   * @param {T | null} newValue
   */
  set(newValue) {
    this.promise = this.resolver = null;
    this.value = newValue;
    this.emitter.emit('did-change-value', this.value);
  }

  /** @returns {T | null} */
  get() {
    return this.value;
  }

  /**
   * @returns {Promise<T>}
   */
  getPromise() {
    if (this.value !== null) {
      return Promise.resolve(this.value);
    }
    /** @type {Promise<T>} */
    this.promise = new Promise((r) => this.resolver = r);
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
function createProxiedPaneItem(element, override = null, openItemInstance, uri = null, primaryOverrides = {}) {
  let handle = override instanceof Holder ? override : new Holder(override);

  // console.log('[createProxiedPaneItem] Real item is:', handle.get(), handle);
  // console.log('[createProxiedPaneItem] primaryOverrides', primaryOverrides);

  /** @type {Record<string | symbol, unknown>} */
  const OVERRIDES = {
    getElement() { return element },
    getRealItem() {
      return handle.get();
    },
    getRealItemPromise() {
      return handle.getPromise();
    },
    ...primaryOverrides
  };

  if (uri) {
    OVERRIDES.getURI = () => uri
  };

  let item = new Proxy(
    OVERRIDES,
    {
      get(target, name) {
        // console.log('[createProxiedPaneItem] lookup of', name, 'on', target);

        if (Reflect.has(target, name)) {
          // console.log('[createProxiedPaneItem] target has it');
          return target[name];
        }

        let handleValue = handle.get();
        if (handleValue && typeof handleValue === 'object' && Reflect.has(handleValue, name)) {
          // console.log('[createProxiedPaneItem] handle has it');
          return handleValue[name];
        } else if (Reflect.has(openItemInstance, name)) {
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
        let handleValueHasProperty = (handleValue && typeof handleValue === 'object') ?
          Reflect.has(handleValue, name) : false;
        let openItemInstanceHasProperty = Reflect.has(openItemInstance, name);
        return handleValueHasProperty ||
          openItemInstanceHasProperty ||
          Reflect.has(target, name);
      }
    }
  );

  console.log('[PaneItem] ITEM returned from factory function is:', item);

  return { item, handle };
}

/**
 * @typedef {import('solid-js').Accessor<T>} Accessor
 * @template T
 */

/**
 * @typedef {import('solid-js').Setter<T>} Setter
 * @template T
 */

/**
 * @typedef {[Accessor<T>, Setter<T>]} Signal
 * @template T
 */

/**
 * A subtree rendered through a portal onto a detached DOM node for use as the
 * root of a `PaneItem`.
 */
export class OpenItem {
  static nextId = 0;
  static NODES_FOR_ITEMS = new Map();
  static emitter = new Emitter();

  /** @type {function(): import('solid-js').JSX.Element=} */ renderFn;

  static setNodeForItem(item, node) {
    let existing = this.getNodeForItem(item);
    let willFire = existing !== node;
    let result = OpenItem.NODES_FOR_ITEMS.set(item, node);
    if (willFire) {
      this.emitter.emit('did-change-node-for-item', { item, node });
    }
    return result;
  }

  static onDidChangeNodeForItem(callback) {
    return this.emitter.on('did-change-node-for-item', callback);
  }

  static getNodeForItem(item) {
    return OpenItem.NODES_FOR_ITEMS.get(item);
  }

  handle = new Holder();
  paneItem = null;

  isOpenItem = true;

  constructor(match, element = null, stub = null) {
    this.id = OpenItem.nextId++;
    this.emitter = new Emitter();

    this.element = element ?? document.createElement('div');
    this.subscriptions = new CompositeDisposable();

    this.setElement(this.element);

    this.match = match;

    this.stubItem = stub;
    this.stubProps = stub ? stub.props : {};
  }

  registerCommands (commandRegistry, commands) {
    commandRegistry ??= atom.commands;
    return commandRegistry.add(this.getElement(), commands);
  }

  hydrateStub(extra = {}) {
    if (!this.stubItem) return;
    this.stubItem.setRealItem(this.create(extra));
    this.stubItem = null;
  }

  setOverrides (rawOverrides) {
    let overrides = typeof rawOverrides === 'function' ?
      rawOverrides(this) : rawOverrides;
    console.log('[OpenItem] Setting handle overrides to', overrides);
    return this.handle.set(overrides);
  }

  getStubProps() {
    let override = this.handle.get() ?? {};
    let itemProps = {
      title: override.getTitle?.() ?? null,
      iconName: override.getIconName?.() ?? null
    };

    return {
      ...this.stubProps,
      ...itemProps
    };
  }

  create(extra = {}) {
    console.log('[OpenItem] Creating proxied pane item with handle:', this.handle, 'and handle value:', this.handle.get());
    let { item } = createProxiedPaneItem(this.element, this.handle, this, this.match.getURI(), extra);
    return item;
  }

  getElement() {
    return this.element;
  }

  setElement(node) {
    this.element = node;
    this.element.tabIndex = -1;
    this.element.classList.add('github-PaneItem');
    this.element.onfocus ??= this.onFocus.bind(this);
    OpenItem.setNodeForItem(this, node);
  }

  onDidChangeNode(callback) {
    let wrapped = ({ item, node }) => {
      if (item !== this) return;
      callback(node);
    };
    return OpenItem.onDidChangeNodeForItem(wrapped);
  }

  destroy () {
    this.subscriptions.dispose();
  }

  getURI() {
    return this.match.getURI();
  }

  getTitle() {
    return typeof this.title === 'function' ? this.title(this) : this.title;
  }

  setTitle(newTitle) {
    this.title = newTitle;
    this.emitter.emit('did-change-title', newTitle);
    // TODO: Trigger did-change-title?
  }

  onDidChangeTitle (callback) {
    return this.emitter.on('did-change-title', callback);
  }

  addClassName(className) {
    this.element.classList.add(className);
  }

  getKey() {
    return this.id;
  }

  onFocus() {
    // Try to proxy this to the override in case it implements a `focus`
    // method.
    return this.handle.get()?.focus?.();
  }

  render() {
    // if (this.renderFn) {
    //   console.log('RENDERING PANE ITEM!');
    //   render(
    //     this.renderFn,
    //     this.element
    //   );
    // }
  }

  setSerialize(serializer) {
    this.serializer = serializer;
  }
}

// workspace: Workspace
// children: func (??)
// uriPattern: string
// className?: string

/**
 * @typedef PaneItemContextValue
 * @property {OpenItem} openItem
 * @property {OpenItem} item
 * @property {Record<string, string>} params
 * @property {Record<string | symbol, unknown> | function(): Record<string | symbol, unknown> | undefined | null} initialOverrides
 */

/** @type {import('solid-js').Context<PaneItemContextValue>} */
export const PaneItemContext = createContext(null);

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

// What does a `PaneItem` component do?
//
// * Given a workspace and a URI pattern, it defines an opener on the
//   workspace.
// * It manages all the views that are created by the opener.

// workspace: PropTypes.object.isRequired,
// children: PropTypes.func.isRequired,
// uriPattern: PropTypes.string.isRequired,
// class: string,

/**
 * @typedef SimplePaneItem
 * @property {function(): HTMLElement} getElement
 * @property {function(): string=} getURI
 */

/**
 * @param {unknown} item
 * @returns {item is SimplePaneItem}
 */
function isSimplePaneItem (item) {
  if (typeof item !== 'object' || item == null) return false;
  return ('getElement' in item) && (typeof item.getElement === 'function');
}

/**
 * @typedef BasicPaneItem
 * @property {function(): HTMLElement} getElement
 * @property {function(): string=} getURI
 * @property {function(): string} getTitle
 */

/**
 * @param {unknown} item
 * @returns {item is BasicPaneItem}
 */
function isBasicPaneItem (item) {
  if (typeof item !== 'object' || item == null) return false;
  if (!('getElement' in item) || (typeof item.getElement !== 'function')) {
    return false;
  }
  if (!('getTitle' in item) || (typeof item.getTitle !== 'function')) {
    return false;
  }
  return true;
}

/**
 * @typedef {HTMLElement | function(HTMLElement): void} SolidDomRef
 */

/**
 * @typedef {object} PaneItemProps
 * @property {import('atom').Workspace} workspace
 * @property {import('solid-js').JSX.Element} children
 * @property {string=} memo
 * @property {string=} class
 * @property {URIPattern | string} uriPattern
 * @property {Record<string | symbol, unknown> | function(): Record<string | symbol, unknown>=} overrides
 * @constructor
 */

/**
 * @param {PaneItemProps} props
 */
export default function PaneItem(props) {
  console.error('[PaneItem] IN PaneItem', props.class, 'at', performance.now(), 'with memo:', props.memo);
  // /** @type {BasePaneItem[]} */
  let initialPaneItems = props.workspace.getPaneItems();

  createEffect(() => {
    console.log('[PaneItem] props.memo:', props.memo);
  });

  if (typeof props.uriPattern !== 'string') {
    console.error('[PaneItem] INVALID props:', props);
  }

  const uriPattern = () => {
    return typeof props.uriPattern === 'string' ?
      new URIPattern(props.uriPattern) :
      props.uriPattern;
  };

  // Surveys all the pane items in the workspace on instantiation to see if it
  // should claim any of them as its own.
  let rawInitialCurrentlyOpenValue = initialPaneItems.reduce(
    /**
     * @param {OpenItem[]} arr
     * @param {unknown} item
     * @returns {OpenItem[]}
     */
    (arr, item) => {
      if (!isSimplePaneItem(item)) return arr;

      let element = item.getElement?.() ?? null;
      let match = item.getURI ? uriPattern().matches(item.getURI()) : nonURIMatch;
      let stub = StubItem.is(item) ? item : null;

      if (element && match.ok()) {
        let openItem = new OpenItem(match, element, stub);
        arr.push(openItem);
      }

      return arr;
    },
    /** @type {OpenItem[]} */ ([])
  );

  // TODO: No idea why it's getting so confused about the type of
  // `initialCurrentlyOpenValue` here.
  const initialCurrentlyOpenValue =  /** @type {OpenItem[]} */ (
    /** @type {unknown} */ (rawInitialCurrentlyOpenValue)
  );

  const subscriptions = new CompositeDisposable();

  /** @type {Signal<OpenItem[]>} */
  const [currentlyOpen, setCurrentlyOpen] = createSignal(initialCurrentlyOpenValue);

  // The opener function that runs against all URIs that Pulsar requests to
  // open. Will match against the given `uriPattern` and respond to the opener
  // if the URI matches.
  const opener = (uri) => {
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
    setCurrentlyOpen(
      (prevCurrentlyOpen) => {
        return [...prevCurrentlyOpen, openItem];
      }
    );

    let paneItem = openItem.create({
      copy: () => copyOpenItem(openItem)
    });

    registerCloseListener(paneItem, openItem);

    console.log('[PaneItem] Returning item:', openItem, 'with element:', openItem.element);
    if (!isBasicPaneItem(paneItem)) {
      console.error(`[PaneItem] Pane item failed sanity check:`, paneItem);
      console.warn(
        '[PaneItem] Sanity check: ',
        paneItem,
        {
          title: paneItem.getTitle?.(),
          element: paneItem.getElement?.(),
          // @ts-ignore
          defaultLocation: paneItem.getDefaultLocation?.(),
          // @ts-ignore
          preferredWidth: paneItem.getPreferredWidth?.()
        }
      );
      return undefined;
    }
    return paneItem;
  };

  console.error('[PaneItem] Adding opener for pane item:', props.class);

  // In React, this was done on mount. But we don't need to wait that long, and
  // it's better to get this in place sooner rather than later.
  subscriptions.add(props.workspace.addOpener(opener));


  const copyOpenItem = (openItem) => {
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

  const registerCloseListener = (paneItem, openItem) => {
    let sub = props.workspace.onDidDestroyPaneItem(
      ({ item }) => {
        if (item !== paneItem) return;
        sub.dispose();
        subscriptions.remove(sub);
        setCurrentlyOpen((prevCurrentlyOpen) => {
          return prevCurrentlyOpen.filter(o => o !== openItem);
        });
      }
    );

    subscriptions.add(sub);
  };

  // TODO: Figure out how to communicate from this parent component to each of
  // the possible children.

  onMount(() => {
    console.log('[PaneItem] Mounted! Adding opener…', props.class, opener);

    // When we mount, we'll add an opener for this pane item's URI pattern.
    subscriptions.add(
      props.workspace.onDidAddPaneItem(
        ({ item }) => {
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

          registerCloseListener(item);
          setCurrentlyOpen((prevCurrentlyOpen) => {
            return [...prevCurrentlyOpen, openItem];
          });
        }
      )
    );

    for (let openItem of currentlyOpen()) {
      registerCloseListener(openItem.stubItem, openItem);
      openItem.hydrateStub({
        copy: () => this.copyOpenItem(openItem)
      });

      if (props.class) {
        openItem.addClassName(props.class);
      }
    }
  });

  // const forceUpdate = () => setCurrentlyOpen(prev => [...prev]);
  //
  // createEffect(
  //   on(
  //      () => props,
  //      () => {
  //        console.log('[PaneItem] Props changed, hence forcing update!');
  //        forceUpdate();
  //      }
  //   )
  // );

  return (
    <For each={currentlyOpen()}>
      {
        (item) => {
          let match = item.getURI ? uriPattern().matches(item.getURI()) :
           nonURIMatch;

          console.log('Rendering item:', item, 'into element:', item.element);

          // Use context to hand certain values to the child component. The
          // child within `PaneItem` will be used to render each of what may be
          // multiple of a given kind of pane item, so context is used for the
          // values that will vary between instances.
          const contextValue = {
            item: item.paneItem,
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
        }
      }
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
 *
 * @returns {Signal<Record<string, unknown> | null | undefined>}
 */
export function useOverridePaneItem (initialOverrides) {
  const { openItem, initialOverrides: originalOverrides } = useContext(PaneItemContext);
  const tuple = createSignal(initialOverrides ?? originalOverrides);
  const [overrides] = tuple;
  const handle = openItem.handle;

  // Keep the proxied item in sync with the overrides.
  createEffect(() => handle.set(overrides()));
  handle.set(overrides);

  return tuple;
}

export function usePaneItemTitle(paneItem) {

}
