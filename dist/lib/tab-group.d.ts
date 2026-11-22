export default class TabGroup {
    nodesByElement: Map<any, any>;
    lastElement: null;
    autofocusTarget: null;
    /**
     * Add an element to the tab group.
     *
     * @param {Node} element The element to add.
     * @param {boolean} autofocus Whether this element should be the new target
     *   when auto-focusing.
     */
    appendElement(element: Node, autofocus: boolean): void;
    /**
     * Remove an element from the tab group.
     *
     * @param {Node} element The element to remove.
     */
    removeElement(element: Node): void;
    /**
     * Return the item in the tab group after the specified element, or
     * `undefined` if none exists.
     *
     * @param {Node} element The element from which to start.
     */
    after(element: Node): any;
    /**
     * Move focus to the item in the tab group after the specified element.
     *
     * If there is no such item, takes no action.
     *
     * @param {Node} element The element from which to start.
     */
    focusAfter(element: Node): void;
    /**
     * Return the item in the tab group before the specified element, or
     * `undefined` if none exists.
     *
     * @param {Node} element The element from which to start.
     */
    before(element: Node): any;
    /**
     * Move focus to the item in the tab group before the specified element.
     *
     * If there is no such item, takes no action.
     *
     * @param {Node} element The element from which to start.
     */
    focusBefore(element: Node): void;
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
    hasElement(element: any): boolean;
}
