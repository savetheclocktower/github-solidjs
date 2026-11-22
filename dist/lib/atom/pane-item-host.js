'use strict';

var web = require('../../web.js');
var eventKit = require('../../event-kit.js');
var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');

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
function PaneItemHost(props) {
  const subscriptions = new eventKit.eventKitExports.CompositeDisposable();
  const [items, setItems] = solid.createSignal([]);
  const {
    workspace
  } = lib_atomEnvironment.useAtom();
  // Hint that `workspace` and `type` are stable over this component's entire
  // lifecycle.
  const ItemType = solid.untrack(() => props.type);
  // Given an item that may be owned by us, determines if it's an instance of
  // our type… and, if so, adds it to our managed collection of instances.
  const adopt = item => {
    if (!(item instanceof ItemType) || item.isDestroyed()) return;
    setItems(prev => prev.includes(item) ? prev : [...prev, item]);
  };
  // Every pane item that was already present at initialization is a candidate
  // for adoption.
  for (const item of workspace.getPaneItems()) adopt(item);
  subscriptions.add(workspace.addOpener(uri => {
    if (!ItemType.matches(uri)) return undefined;
    const item = new ItemType(uri);
    // Renders synchronously, so the view exists before Pulsar attaches the
    // item.
    adopt(item);
    return item;
  }), workspace.onDidAddPaneItem(({
    item
  }) => adopt(item)), workspace.onDidDestroyPaneItem(({
    item
  }) => {
    setItems(prev => prev.filter(each => each !== item));
  }));
  solid.onCleanup(() => subscriptions.dispose());
  return solid.createComponent(solid.For, {
    get each() {
      return items();
    },
    children: item => solid.createComponent(web.Portal, {
      get mount() {
        return item.getElement();
      },
      get children() {
        return props.children(item);
      }
    })
  });
}

module.exports = PaneItemHost;
