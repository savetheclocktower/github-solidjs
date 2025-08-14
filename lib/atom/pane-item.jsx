import { Emitter } from 'event-kit';
import { createContext, createSignal, onMount, For } from 'solid-js';
import { Portal, render } from 'solid-js/web';
import { CompositeDisposable } from 'atom';
import URIPattern, { nonURIMatch } from './uri-pattern';
// import StubItem from '../items/stub-item';

// TODO: REVISIT! I don't love this.

/**
 * A subtree rendered through a portal onto a detached DOM node for use as the
 * root of a `PaneItem`. */
export class BasePaneItem {
  static nextId = 0;
  static NODES_FOR_ITEMS = new Map();
  static emitter = new Emitter();

  /** @type {function(): import('solid-js').JSX.Element=} */ renderFn;

  static setNodeForItem(item, node) {
    let existing = this.getNodeForItem(item);
    let willFire = existing !== node;
    let result = BasePaneItem.NODES_FOR_ITEMS.set(item, node);
    if (willFire) {
      this.emitter.emit('did-change-node-for-item', { item, node });
    }
    return result;
  }

  static onDidChangeNodeForItem(callback) {
    return this.emitter.on('did-change-node-for-item', callback);
  }

  static getNodeForItem(item) {
    return BasePaneItem.NODES_FOR_ITEMS.get(item);
  }

  static copy(_other) {
    // TODO
  }

  getElement() {
    return this.element;
    // return BasePaneItem.getNodeForItem(this);
  }

  setElement(node) {
    this.element = node;
    this.element.tabIndex = -1;
    this.element.onfocus ??= this.onFocus.bind(this);
    BasePaneItem.setNodeForItem(this, node);
  }

  constructor(match, element = null, title) {
    this.id = BasePaneItem.nextId++;

    this.element = element ?? document.createElement('div');
    this.setElement(this.element);

    this.match = match;
    this.title = title;
  }

  onDidChangeNode(callback) {
    let wrapped = ({ item, node }) => {
      if (item !== this) return;
      callback(node);
    };
    return BasePaneItem.onDidChangeNodeForItem(wrapped);
  }

  getURI() {
    return this.match.getURI();
  }

  getTitle() {
    return typeof this.title === 'function' ? this.title(this) : this.title;
  }

  setTitle(newTitle) {
    this.title = newTitle;
    // TODO: Trigger did-change-title?
  }

  addClassName(className) {
    this.element.classList.add(className);
  }

  getKey() {
    return this.id;
  }

  onFocus() {
    // TODO: Custom event? Emitter passed to child?
    // return this.itemHolder.map(item => item.focus?.());
  }

  renderPortal() {
    // ???
  }

  render () {
    if (this.renderFn) {
      console.log('RENDERING PANE ITEM!');
      render(
        this.renderFn,
        this.element
      );
    }
  }

  setSerialize(serializer) {
    this.serializer = serializer;
  }

  copy() {
    return BasePaneItem.copy(this);
  }
}

// workspace: Workspace
// children: func (??)
// uriPattern: string
// className?: string
export const PaneItemContext = createContext({});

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

export default function PaneItem(props) {
  console.error('[PaneItem] IN PaneItem', props.class, 'at', performance.now());
  let initialPaneItems = props.workspace.getPaneItems();

  console.log('[PaneItem] paneClass:', props.paneClass);
  const PaneItemClass = props.paneClass ?? BasePaneItem;

  if (typeof props.uriPattern !== 'string') {
    console.error('[PaneItem] INVALID props:', props);
  }
  const uriPattern = () => new URIPattern(props.uriPattern);

  // Surveys all the pane items in the workspace on instantiation to see if it
  // should claim any of them as its own.
  let initialCurrentlyOpenValue = initialPaneItems.reduce((arr, item) => {
    let element = item.getElement?.() ?? null;
    let match = item.getURI ? uriPattern().matches(item.getURI()) : nonURIMatch;
    let stub = item.setRealItem ? item : null;

    if (element && match.ok()) {
      let openItem = new BasePaneItem(match, element, stub);
      arr.push(openItem);
    }

    return arr;
  }, []);

  const subscriptions = new CompositeDisposable();

  const [currentlyOpen, setCurrentlyOpen] = createSignal(initialCurrentlyOpenValue);

  // The opener function that runs against all URIs that Pulsar requests to
  // open. Will match against the given `uriPattern` and respond to the opener
  // if the URI matches.
  const opener = (uri) => {
    let m = uriPattern().matches(uri);
    if (!m.ok()) return undefined;

    let openItem = new PaneItemClass(m, null, '');
    if (props.class) {
      openItem?.addClassName?.(props.class);
    }

    // Adding the new item to this collection triggers a synchronous render. By
    // the time we're done, `openItem.element` exists and is whatever we
    // assigned the `ref` to.
    setCurrentlyOpen((prevCurrentlyOpen) => {
      return [...prevCurrentlyOpen, openItem];
    });

    registerCloseListener(openItem);

    console.log('[PaneItem] Returning item:', openItem, 'with element:', openItem.element);
    return openItem;
  };

  console.error('[PaneItem] Adding opener for pane item:', props.class);
  subscriptions.add(props.workspace.addOpener(opener));


  const copyOpenItem = (openItem) => {
    const m = uriPattern().matches(openItem.getURI());
    if (!m.ok()) return null;

    let copy = openItem.copy();

    setCurrentlyOpen((prevCurrentlyOpen) => {
      return [...prevCurrentlyOpen, copy];
    });
    registerCloseListener(copy);
    return copy;
  };

  const registerCloseListener = (paneItem) => {
    let sub = props.workspace.onDidDestroyPaneItem(
      ({ item }) => {
        if (item !== paneItem) return;
        sub.dispose();
        subscriptions.remove(sub);
        setCurrentlyOpen((prevCurrentlyOpen) => {
          return prevCurrentlyOpen.filter(o => o !== paneItem)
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
          // if (!item._getStub) return;
          // let stub = item._getStub();
          // if (stub.getRealItem() !== null) return;
          let match = uriPattern().matches(item.getURI());
          if (!match.ok()) return;

          console.error('WOULD HYDRATE EXISTING ITEM?!?', item, uriPattern(), match.ok());

          return; // TEMP

          let openItem = new BasePaneItem(match, item.element, '');
          // openItem.hydrateStub({
          //   copy: () => copyOpenItem(openItem)
          // });

          if (props.className) {
            openItem.addClassName(props.className);
          }

          registerCloseListener(item);
          setCurrentlyOpen((prevCurrentlyOpen) => {
            return [...prevCurrentlyOpen, openItem];
          });
        }
      )
    );

    for (let openItem of currentlyOpen()) {
      registerCloseListener(openItem.stubItem);
      // openItem.hydrateStub({
      //   copy: () => this.copyOpenItem(openItem)
      // });

      if (props.className) {
        openItem.addClassName(props.className);
      }
    }
  });

  return (
    <For each={currentlyOpen()}>
      {
        (item) => {
          // TODO
          let ref = (node) => {
            console.log('[ref-quest] REF invoked!', node, item);
            // item.setElement(node);
          };

          let itemRef;

          onMount(() => {
            console.log('[ref-quest] Mounted item:', item, 'and ref:', itemRef, ref);
          })

          // We used to use a `Portal` component here to reuse the same render
          // cycle, but `Portal` intentionally wraps all child content within a
          // `div`. SolidJS docs state: “This is so events propagate through
          // the Portal according to the component hierarchy instead of the
          // elements hierarchy.”
          //
          // There are a few ways around this, but the one we're using right
          // now is to treat the render cycle simply as an opportunity to
          // trigger a separate call to `render` for each pane item. Hence each
          // pane item's content is captured in a different `render` call and
          // the component trees are distinct from one another, rather than
          // technically all belonging to the same component tree that we're
          // currently in.
          //
          // This is fine because we don't have any specific need to reuse the
          // same component tree. For instance, as far as I know, we don't have
          // any need for event propagation to travel from within a pane item
          // all the way up to the root controller.
          let match = item.getURI ? uriPattern().matches(item.getURI()) : nonURIMatch
          let options = {
            params: match.getParams(),
            paneItem: item
          };
          item.renderFn = () => props.children(ref, item.id, options)
          item.render();
          console.log('Rendering item:', item, 'into element:', item.element);
          return null;
        }
      }
    </For>
  )

}


// function PaneOpenItem() {
//   const paneItemContext = useContext(PaneItemContext);
// }
