import { createContext, onCleanup, useContext } from 'solid-js';

// A `FocusableGroup` is an ordered set of "focus stops" that the user moves
// between with `core:focus-next` and `core:focus-previous` (Tab and Shift-Tab).
//
// Components never need to know about one another. Each one registers its own
// stops via `focusStop`, and the order of stops is the order of their elements
// in the document. Conditional UI handles itself: an element that isn't
// rendered isn't registered, and an element that refuses focus (e.g., a
// disabled button) is skipped.

// TEMPORARY: logs each focus move to the console. Remove (or set to `false`)
// once focus management is verified.
const DEBUG_FOCUS = true;

export type FocusDirection = 'forward' | 'backward';

export interface FocusStopOptions {
  /**
   * Custom behavior for entering this stop. Defaults to `element.focus()`.
   *
   * `direction` is the direction of travel when arriving via
   * `FocusableGroup#move`, or `null` when focused directly by ID.
   */
  focus?(
    element: HTMLElement,
    direction: FocusDirection | null
  ): void | Promise<void>;

  /**
   * Called when the user moves focus while this stop is focused. Return
   * `true` to consume the move, so that focus stays within this stop. Useful
   * for stops with internal structure (e.g., the staging view's lists).
   */
  move?(direction: FocusDirection): boolean | Promise<boolean>;
}

interface FocusStop extends FocusStopOptions {
  id: string;
  element: HTMLElement;
}

export class FocusableGroup {
  private stops = new Set<FocusStop>();

  /** The ID of the stop that most recently received focus, if any. */
  lastFocusedId: string | null = null;

  constructor(private options: { wrap: boolean }) {}

  /** Adds a stop. Returns a function that removes it. */
  register(stop: FocusStop) {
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
  private ordered(): FocusStop[] {
    return [...this.stops].sort((a, b) =>
      a.element.compareDocumentPosition(b.element) &
      Node.DOCUMENT_POSITION_FOLLOWING
        ? -1
        : 1
    );
  }

  private stopContaining(node: Node | null) {
    if (!node) return undefined;
    for (let stop of this.stops) {
      if (stop.element.contains(node)) return stop;
    }
    return undefined;
  }

  private stopWithId(id: string) {
    for (let stop of this.stops) {
      if (stop.id === id) return stop;
    }
    return undefined;
  }

  /** Whether the given node is inside one of this group's stops. */
  owns(node: Node | null) {
    return !!this.stopContaining(node);
  }

  /**
   * Records which stop (if any) contains `target`. Call this from a `focusin`
   * listener on the group's root element.
   *
   * Ignores targets outside every stop, so `lastFocusedId` keeps the last stop
   * that had focus.
   */
  noteFocus(target: EventTarget | null) {
    if (!(target instanceof Node)) return;
    let stop = this.stopContaining(target);
    if (stop) this.lastFocusedId = stop.id;
  }

  /**
   * Tries to focus a stop. Counts as successful only if focus actually lands
   * within the stop's element.
   */
  private async enter(stop: FocusStop, direction: FocusDirection | null) {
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
  async focus(...ids: string[]) {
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
  async move(direction: FocusDirection) {
    let from = this.stopContaining(document.activeElement)?.id ?? null;
    await this.moveInternal(direction);
    // TEMPORARY: focus debugging.
    if (DEBUG_FOCUS) {
      let active = document.activeElement;
      console.debug(
        `[FocusableGroup] ${direction}: ${from} → ${
          this.stopContaining(active)?.id ?? '(not a stop)'
        }`,
        active
      );
    }
  }

  private async moveInternal(direction: FocusDirection) {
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

export const FocusableGroupContext = createContext<FocusableGroup>();

/**
 * Returns a ref callback that registers its element as a stop in the nearest
 * `FocusableGroup`. The stop is removed when the owning scope is cleaned up
 * (e.g., when an enclosing `<Show>` hides it).
 *
 * Must be called during rendering so that it can read context:
 *
 *   <button ref={focusStop('commit-button')}>…</button>
 */
export function focusStop(id: string, options: FocusStopOptions = {}) {
  let group = useContext(FocusableGroupContext);
  return (element: HTMLElement) => {
    if (!group) return;
    onCleanup(group.register({ id, element, ...options }));
  };
}
