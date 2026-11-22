import { onMount } from 'solid-js';

/** @type {WeakMap<HTMLElement, Record<string, symbol>>} */
let STATES_FOR_ELEMENTS = new WeakMap();

export class FocusManager {
  /** @type {WeakMap<HTMLElement, FocusManager>} */
  static MANAGERS_FOR_ELEMENTS = new WeakMap();

  static register(instance) {
    // this.MANAGERS_FOR_ELEMENTS.set(instance.root, instance);
  }

  static retrieve(element) {
    return this.MANAGERS_FOR_ELEMENTS.get(element);
  }

  /** @type {Record<string, symbol>} */
  states = {};

  /** @type {symbol | null} */
  defaultFocus = null;

  root = null;

  /**
   * @param {HTMLElement} root
   */
  constructor(
    root,
    {
      firstFocus = undefined,
      lastFocus = undefined,
      defaultFocus = undefined
    } = {}
  ) {
    this.root = root;
    if (defaultFocus) {
      this.defaultFocus = defaultFocus;
    }
    FocusManager.register(this);
  }

  /**
   * @param {Record<string, function(): unknown>} overrides  [description]
   */
  setOverrides(overrides) {
    this.overrides = overrides;
  }

  hasOverride(name) {
    return name in this.overrides;
  }

  applyOverride(name, ...args) {
    if (!this.hasOverride(name)) {
      throw new Error(`No such override: ${name}`);
    }
    let fn = this.overrides[name].bind(this);
    return fn(...args);
  }

  /**
   * @param {HTMLElement} element
   * @returns {symbol | false}
   */
  getFocus(element) {
    if (this.hasOverride('getFocus')) {
      return this.applyOverride('getFocus', element);
    }
    if (!this.root.contains(element)) return false;

    if (this.defaultFocus) return this.defaultFocus;
    return false;
  }

  /**
   * @param {symbol} focus
   * @returns {HTMLElement | false}
   */
  setFocus(focus) {
    if (this.hasOverride('setFocus')) {
      return this.applyOverride('setFocus', focus);
    }
    if (focus === this.defaultFocus) {
      return this.root;
    }
    return false;
  }

  /**
   * @param {symbol} symbol
   * @returns {Promise<symbol | false>}
   */
  async advanceFocusFrom(symbol) {
    if (this.hasOverride('advanceFocusFrom')) {
      return this.applyOverride('advanceFocusFrom', symbol);
    }
    // TODO: Override.
    return this.defaultFocus;
  }

  /**
   * @param {symbol} symbol
   * @returns {Promise<symbol | false>}
   */
  async retreatFocusFrom(symbol) {
    if (this.hasOverride('retreatFocusFrom')) {
      return this.applyOverride('retreatFocusFrom', symbol);
    }
    // TODO: Override.
    return this.defaultFocus;
  }
}

export default function useFocusManagement(debugName, refNode, states) {
  onMount(() => {
    if (!refNode) {
      console.error(`[useFocusManagement] No ref available on mount!`);
    }
    STATES_FOR_ELEMENTS.set(refNode, states);
  });

  const resolve = (element) => {
    let currentElement = element;
    while (currentElement) {
      if (STATES_FOR_ELEMENTS.has(currentElement)) {
      }
    }
  };
}

export function getFocusManagerForElement(element) {
  return FocusManager.retrieve(element);
}
