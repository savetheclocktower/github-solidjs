export type FocusDirection = 'forward' | 'backward';
export interface FocusStopOptions {
    /**
     * Custom behavior for entering this stop. Defaults to `element.focus()`.
     *
     * `direction` is the direction of travel when arriving via
     * `FocusableGroup#move`, or `null` when focused directly by ID.
     */
    focus?(element: HTMLElement, direction: FocusDirection | null): void | Promise<void>;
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
export declare class FocusableGroup {
    private options;
    private stops;
    /** The ID of the stop that most recently received focus, if any. */
    lastFocusedId: string | null;
    constructor(options: {
        wrap: boolean;
    });
    /** Adds a stop. Returns a function that removes it. */
    register(stop: FocusStop): () => void;
    /**
     * Stops in document order. Computed on demand rather than at registration
     * time, because elements may register before they're attached to the DOM,
     * and because conditionally rendered elements can appear anywhere.
     */
    private ordered;
    private stopContaining;
    private stopWithId;
    /** Whether the given node is inside one of this group's stops. */
    owns(node: Node | null): boolean;
    /**
     * Records which stop (if any) contains `target`. Call this from a `focusin`
     * listener on the group's root element.
     *
     * Ignores targets outside every stop, so `lastFocusedId` keeps the last stop
     * that had focus.
     */
    noteFocus(target: EventTarget | null): void;
    /**
     * Tries to focus a stop. Counts as successful only if focus actually lands
     * within the stop's element.
     */
    private enter;
    /**
     * Focuses the first of the given stops that will accept focus. Returns
     * whether any of them did.
     */
    focus(...ids: string[]): Promise<boolean>;
    /**
     * Moves focus to the next (or previous) stop that will accept it. If the
     * group doesn't wrap and there's nowhere to go, focus stays put.
     */
    move(direction: FocusDirection): Promise<void>;
    private moveInternal;
}
export declare const FocusableGroupContext: import("solid-js").Context<FocusableGroup | undefined>;
/**
 * Returns a ref callback that registers its element as a stop in the nearest
 * `FocusableGroup`. The stop is removed when the owning scope is cleaned up
 * (e.g., when an enclosing `<Show>` hides it).
 *
 * Must be called during rendering so that it can read context:
 *
 *   <button ref={focusStop('commit-button')}>…</button>
 */
export declare function focusStop(id: string, options?: FocusStopOptions): (element: HTMLElement) => void;
export {};
