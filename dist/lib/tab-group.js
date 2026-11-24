'use strict';

/**
 * A class for managing a set of focusable elements and the order in which they
 * are visited.
 */
class TabGroup {
  constructor() {
    this.nodesByElement = new Map();
    this.lastElement = null;
    this.autofocusTarget = null;
  }
  /**
   * Add an element to the tab group.
   *
   * @param element The element to add.
   * @param autofocus Whether this element should be the new target
   *   when auto-focusing.
   */
  appendElement(element, autofocus = false) {
    const lastNode = (this.lastElement && this.nodesByElement.get(this.lastElement)) ?? {
      next: element};
    const next = lastNode.next;
    const previous = this.lastElement ?? element;
    this.nodesByElement.set(element, {
      next,
      previous
    });
    this.nodesByElement.get(lastNode.next).previous = element;
    lastNode.next = element;
    this.lastElement = element;
    if (autofocus && this.autofocusTarget === null) {
      this.autofocusTarget = element;
    }
  }
  /**
   * Remove an element from the tab group.
   *
   * @param element The element to remove.
   */
  removeElement(element) {
    const node = this.nodesByElement.get(element);
    if (node) {
      const beforeNode = this.nodesByElement.get(node.previous);
      const afterNode = this.nodesByElement.get(node.next);
      if (beforeNode) beforeNode.next = node.next;
      if (afterNode) afterNode.previous = node.previous;
    }
    this.nodesByElement.delete(element);
  }
  /**
   * Return the item in the tab group after the specified element, or
   * `undefined` if none exists.
   *
   * @param element The element from which to start.
   */
  after(element) {
    return this.nodesByElement.get(element)?.next;
  }
  /**
   * Move focus to the item in the tab group after the specified element.
   *
   * If there is no such item, takes no action.
   *
   * @param element The element from which to start.
   */
  focusAfter(element) {
    const original = this.getCurrentFocus();
    let next = this.after(element);
    while (next && next !== element) {
      next.focus();
      if (this.getCurrentFocus() !== original) {
        return;
      }
      next = this.after(next);
    }
  }
  /**
   * Return the item in the tab group before the specified element, or
   * `undefined` if none exists.
   *
   * @param element The element from which to start.
   */
  before(element) {
    return this.nodesByElement.get(element)?.previous;
  }
  /**
   * Move focus to the item in the tab group before the specified element.
   *
   * If there is no such item, takes no action.
   *
   * @param element The element from which to start.
   */
  focusBefore(element) {
    const original = this.getCurrentFocus();
    let previous = this.before(element);
    while (previous && previous !== element) {
      previous.focus();
      if (this.getCurrentFocus() !== original) {
        return;
      }
      previous = this.before(previous);
    }
  }
  /**
   * Focuses the autofocus target, if one exists.
   */
  autofocus() {
    // In Solid, a parent's `onMount` runs before its children register with
    // the tab group or attach to the dom, so we'll wait until after the
    // current render.
    requestAnimationFrame(() => this.autofocusTarget?.focus());
  }
  /**
   * Returns the element that currently has focus, even if it's not one of this
   * tab group's elements.
   */
  getCurrentFocus() {
    return document.activeElement;
  }
  /**
   * Tests whether this element already belongs to the tab group.
   */
  hasElement(element) {
    return this.nodesByElement.has(element);
  }
}

module.exports = TabGroup;
