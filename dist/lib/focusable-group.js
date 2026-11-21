'use strict';

var solid = require('../solid.js');

class FocusableGroup {
  constructor(options) {
    this.options = options;
    this.stops = new Set();
    /** The ID of the stop that most recently received focus, if any. */
    this.lastFocusedId = null;
  }
  /** Adds a stop. Returns a function that removes it. */
  register(stop) {
    this.stops.add(stop);
    return () => {
      this.stops.delete(stop);
    };
  }
  /**
   * Stops in document order. Computed on demand rather than at registration
   * time, because elements may register before they're attached to the DOM,
   * and because conditionally rendered elements can appear anywhere.
   */
  ordered() {
    return [...this.stops].sort((a, b) => a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  }
  stopContaining(node) {
    if (!node) return undefined;
    for (let stop of this.stops) {
      if (stop.element.contains(node)) return stop;
    }
    return undefined;
  }
  stopWithId(id) {
    for (let stop of this.stops) {
      if (stop.id === id) return stop;
    }
    return undefined;
  }
  /** Whether the given node is inside one of this group's stops. */
  owns(node) {
    return !!this.stopContaining(node);
  }
  /**
   * Records which stop (if any) contains `target`. Call this from a `focusin`
   * listener on the group's root element.
   *
   * Ignores targets outside every stop, so `lastFocusedId` keeps the last stop
   * that had focus.
   */
  noteFocus(target) {
    if (!(target instanceof Node)) return;
    let stop = this.stopContaining(target);
    if (stop) this.lastFocusedId = stop.id;
  }
  /**
   * Tries to focus a stop. Counts as successful only if focus actually lands
   * within the stop's element.
   */
  async enter(stop, direction) {
    if (stop.focus) {
      await stop.focus(stop.element, direction);
    } else {
      stop.element.focus();
    }
    return stop.element.contains(document.activeElement);
  }
  /**
   * Focuses the first of the given stops that will accept focus. Returns
   * whether any of them did.
   */
  async focus(...ids) {
    for (let id of ids) {
      let stop = this.stopWithId(id);
      if (stop && (await this.enter(stop, null))) return true;
    }
    return false;
  }
  /**
   * Moves focus to the next (or previous) stop that will accept it. If the
   * group doesn't wrap and there's nowhere to go, focus stays put.
   */
  async move(direction) {
    let from = this.stopContaining(document.activeElement)?.id ?? null;
    await this.moveInternal(direction);
    // TEMPORARY: focus debugging.
    {
      let active = document.activeElement;
      console.debug(`[FocusableGroup] ${direction}: ${from} → ${this.stopContaining(active)?.id ?? '(not a stop)'}`, active);
    }
  }
  async moveInternal(direction) {
    let current = this.stopContaining(document.activeElement);
    if (!current) return;
    if (current.move && (await current.move(direction))) return;
    let stops = this.ordered();
    if (direction === 'backward') stops.reverse();
    let start = stops.indexOf(current);
    for (let step = 1; step < stops.length; step++) {
      let index = start + step;
      if (index >= stops.length) {
        if (!this.options.wrap) return;
        index -= stops.length;
      }
      if (await this.enter(stops[index], direction)) return;
    }
  }
}
const FocusableGroupContext = solid.createContext();
/**
 * Returns a ref callback that registers its element as a stop in the nearest
 * `FocusableGroup`. The stop is removed when the owning scope is cleaned up
 * (e.g., when an enclosing `<Show>` hides it).
 *
 * Must be called during rendering so that it can read context:
 *
 *   <button ref={focusStop('commit-button')}>…</button>
 */
function focusStop(id, options = {}) {
  let group = solid.useContext(FocusableGroupContext);
  return element => {
    if (!group) return;
    solid.onCleanup(group.register({
      id,
      element,
      ...options
    }));
  };
}

exports.FocusableGroup = FocusableGroup;
exports.FocusableGroupContext = FocusableGroupContext;
exports.focusStop = focusStop;
