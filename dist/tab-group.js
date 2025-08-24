'use strict';

class TabGroup {
  nodesByElement = new Map();
  lastElement = null;
  autofocusTarget = null;

  /**
   * Add an element to the tab group.
   *
   * @param {Node} element The element to add.
   * @param {boolean} autofocus Whether this element should be the new target
   *   when auto-focusing.
   */
  appendElement(element, autofocus) {
    const lastNode = this.nodesByElement.get(this.lastElement) ?? {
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
   * @param {Node} element The element to remove.
   */
  removeElement(element) {
    const node = this.nodesByElement.get(element);
    if (node) {
      const beforeNode = this.nodesByElement.get(node.previous);
      const afterNode = this.nodesByElement.get(node.next);
      beforeNode.next = node.next;
      afterNode.previous = node.previous;
    }
    this.nodesByElement.delete(element);
  }

  /**
   * Return the item in the tab group after the specified element, or
   * `undefined` if none exists.
   *
   * @param {Node} element The element from which to start.
   */
  after(element) {
    const node = this.nodesByElement.get(element) || {
      next: undefined
    };
    return node.next;
  }

  /**
   * Move focus to the item in the tab group after the specified element.
   *
   * If there is no such item, takes no action.
   *
   * @param {Node} element The element from which to start.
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
   * @param {Node} element The element from which to start.
   */
  before(element) {
    const node = this.nodesByElement.get(element) || {
      previous: undefined
    };
    return node.previous;
  }

  /**
   * Move focus to the item in the tab group before the specified element.
   *
   * If there is no such item, takes no action.
   *
   * @param {Node} element The element from which to start.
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
    this.autofocusTarget?.focus();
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

exports.TabGroup = TabGroup;
