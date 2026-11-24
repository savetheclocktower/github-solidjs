type Focusable = HTMLElement | SVGElement;
interface TabNode {
    next: Focusable;
    previous: Focusable;
}
/**
 * A class for managing a set of focusable elements and the order in which they
 * are visited.
 */
export default class TabGroup {
    nodesByElement: Map<Focusable, TabNode>;
    lastElement: Focusable | null;
    autofocusTarget: Focusable | null;
    /**
     * Add an element to the tab group.
     *
     * @param element The element to add.
     * @param autofocus Whether this element should be the new target
     *   when auto-focusing.
     */
    appendElement(element: Focusable, autofocus?: boolean): void;
    /**
     * Remove an element from the tab group.
     *
     * @param element The element to remove.
     */
    removeElement(element: Focusable): void;
    /**
     * Return the item in the tab group after the specified element, or
     * `undefined` if none exists.
     *
     * @param element The element from which to start.
     */
    after(element: Focusable): Focusable | undefined;
    /**
     * Move focus to the item in the tab group after the specified element.
     *
     * If there is no such item, takes no action.
     *
     * @param element The element from which to start.
     */
    focusAfter(element: Focusable): void;
    /**
     * Return the item in the tab group before the specified element, or
     * `undefined` if none exists.
     *
     * @param element The element from which to start.
     */
    before(element: Focusable): Focusable | undefined;
    /**
     * Move focus to the item in the tab group before the specified element.
     *
     * If there is no such item, takes no action.
     *
     * @param element The element from which to start.
     */
    focusBefore(element: Focusable): void;
    /**
     * Focuses the autofocus target, if one exists.
     */
    autofocus(): void;
    /**
     * Returns the element that currently has focus, even if it's not one of this
     * tab group's elements.
     */
    getCurrentFocus(): Element | null;
    /**
     * Tests whether this element already belongs to the tab group.
     */
    hasElement(element: Focusable): boolean;
}
export {};
