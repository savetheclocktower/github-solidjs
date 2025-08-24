'use strict';

var eventKit = require('../../event-kit-C8-2dERA.js');

let key = 0;
/**
 * A class that exists to implement the pane item interface and to proxy to an
 * "actual" item that will be rendered later via the `PaneItem` view component.
 */
class StubItem {
  static onDidChangeItems(callback) {
    return this.emitter.on('did-change-items', callback);
  }
  /**
   * Returns true if the given object is a `StubItem`; false otherwise.
   *
   * Because of proxying, this is a more reliable method than using
   * `instanceof`.
   */
  static is(item) {
    if (typeof item !== 'object' || item == null) return false;
    return 'isStub' in item;
  }
  static destroy(item) {
    this.REGISTRY.delete(item);
    this.didChangeItems();
  }
  static didChangeItems() {
    let items = [...this.REGISTRY.values()];
    this.emitter.emit('did-change-items', items);
  }
  /**
   * Create a new `StubItem`.
   *
   * Always instantiate via `StubItem.create`; do not use `new StubItem`.
   */
  static create(name, props = {}, uri = '') {
    const stub = new StubItem(name, props, uri);
    // For bookkeeping purposes, these functions must always be available and
    // cannot be proxied to the real item.
    const override = {
      isStub: true,
      _getStub: () => stub,
      getElement: () => stub.getElement(),
      destroy: stub.destroy.bind(stub)
    };
    // Moderate access to `override` via a proxy.
    const proxy = new Proxy(override, {
      get(target, propName) {
        // Wherever possible, lookups should be considered in this order:
        const item = stub.getRealItem();
        if (Reflect.has(target, propName)) {
          // Favor anything defined on `override` itself…
          // @ts-ignore
          return target[propName];
        } else if (item && Reflect.has(item, propName)) {
          // …then favor anything defined on the real item…
          // @ts-ignore
          let val = item[propName];
          if (typeof val === 'function') {
            val = val.bind(item);
          }
          return val;
        } else {
          // …then anything defined on the stub item.
          // @ts-ignore
          let val = stub[propName];
          // For convenience, make all functions auto-binding.
          if (typeof val === 'function') {
            val = val.bind(stub);
          }
          return val;
        }
      }
    });
    // Trick TypeScript into recognizing that this will abide by the `StubItem`
    // interface.
    let stubItemProxy = proxy;
    StubItem.REGISTRY.set(stub, stubItemProxy);
    // Defer the firing of this callback for just a moment.
    Promise.resolve().then(() => this.didChangeItems());
    return stubItemProxy;
  }
  constructor(name, props = {}, uri = '') {
    this.emitter = new eventKit.eventKitExports.Emitter();
    this.subscriptions = new eventKit.eventKitExports.CompositeDisposable();
    /** The "real" item to which we're proxying. */
    this.realItem = null;
    console.log('new StubItem!', name, props, uri);
    this.name = name;
    this.props = props;
    this.uri = uri;
    this.key = ++key;
    this.element = document.createElement('div');
    this.element.dataset.stub = 'true';
    this.element.classList.add(`github-StubItem-${name}`);
    this.realItem = null;
    this.realItemPromise = new Promise(res => {
      this.resolveRealItemPromise = res;
    });
  }
  /**
   * Set the "real" item meant to live in this slot.
   */
  setRealItem(item) {
    this.realItem = item;
    if (StubItem.is(this.realItem) && this.realItem.getRealItemPromise) {
      this.realItem.getRealItemPromise().then(this.resolveRealItemPromise);
    } else {
      this.resolveRealItemPromise(this.realItem);
    }
    this.emitter.emit('did-change-title');
    this.emitter.emit('did-change-icon');
    if (item.onDidChangeTitle) {
      this.subscriptions.add(item.onDidChangeTitle(newTitle => this.emitter.emit('did-change-title', newTitle)));
    }
    if (item.onDidChangeIcon) {
      this.subscriptions.add(item.onDidChangeIcon(newIcon => this.emitter.emit('did-change-icon', newIcon)));
    }
    if (item.onDidDestroy) {
      this.subscriptions.add(item.onDidDestroy(() => {
        this.realItem = null;
        this.emitter.emit('did-destroy');
      }));
    }
  }
  getRealItemPromise() {
    return this.realItemPromise;
  }
  getRealItem() {
    return this.realItem;
  }
  _getStub() {
    // Will be overridden; put here to trick the language server.
    return StubItem.create('never', {});
  }
  getURI() {
    return this.uri;
  }
  getTitle() {
    return this.props.title || null;
  }
  getIconName() {
    return this.props.iconName || null;
  }
  onDidChangeTitle(cb) {
    return this.emitter.on('did-change-title', cb);
  }
  onDidChangeIcon(cb) {
    return this.emitter.on('did-change-icon', cb);
  }
  getElement() {
    return this.element;
  }
  onDidDestroy(cb) {
    return this.emitter.on('did-destroy', cb);
  }
  destroy() {
    StubItem.destroy(this);
    this.resolveRealItemPromise(null);
    this.subscriptions.dispose();
    this.emitter.dispose();
    this.realItem?.destroy?.();
  }
}
StubItem.emitter = new eventKit.eventKitExports.Emitter();
StubItem.REGISTRY = new Map();

module.exports = StubItem;
