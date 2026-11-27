import { Dock, Workspace, WorkspaceCenter } from 'atom';

import { autobind } from '../helpers';

/**
 * Tracks one of the package's dock items (the Git or GitHub tab) by URI:
 * whether it's rendered, visible, or focused, and revealing, hiding, or
 * focusing it.
 */
export class TabTracker {
  getWorkspace: () => Workspace;
  uri: string;
  name: string;

  constructor(
    name: string,
    { getWorkspace, uri }: { getWorkspace: () => Workspace; uri: string }
  ) {
    autobind(this, 'toggle', 'toggleFocus', 'ensureVisible');

    this.name = name;
    this.getWorkspace = getWorkspace;
    this.uri = uri;
  }

  async toggle() {
    const focusToRestore = document.activeElement;
    let shouldRestoreFocus = false;

    // “Rendered” means the dock item is being rendered, whether or not the
    // dock is visible or the item is visible within its dock.
    //
    // “Visible” means the item is active and the dock item is active within
    // its dock.
    const wasRendered = this.isRendered();
    const wasVisible = this.isVisible();

    if (!wasRendered || !wasVisible) {
      // Not rendered, or rendered but not an active item in a visible dock.
      await this.reveal();
      shouldRestoreFocus = true;
    } else {
      // Rendered and an active item within a visible dock.
      this.hide();
      shouldRestoreFocus = false;
    }

    if (shouldRestoreFocus) {
      process.nextTick(() => {
        if (focusToRestore instanceof HTMLElement) {
          focusToRestore.focus();
        }
      });
    }
  }

  async toggleFocus() {
    const hadFocus = this.hasFocus();
    await this.ensureVisible();

    if (hadFocus) {
      let workspaceOrCenter: Workspace | WorkspaceCenter = this.getWorkspace();
      if (workspaceOrCenter.getCenter) {
        workspaceOrCenter = workspaceOrCenter.getCenter();
      }
      workspaceOrCenter.getActivePane().activate();
    } else {
      this.focus();
    }
  }

  async ensureVisible() {
    if (!this.isVisible()) {
      await this.reveal();
      return true;
    }
    return false;
  }

  ensureRendered() {
    return this.getWorkspace().open(this.uri, {
      searchAllPanes: true,
      activateItem: false,
      activatePane: false
    });
  }

  reveal() {
    return this.getWorkspace().open(this.uri, {
      searchAllPanes: true,
      activateItem: true,
      activatePane: true
    });
  }

  hide() {
    return this.getWorkspace().hide(this.uri);
  }

  focus() {
    this.getComponent().restoreFocus();
  }

  getItem() {
    const pane = this.getWorkspace().paneForURI(this.uri);
    if (!pane) {
      return null;
    }

    const paneItem = pane.itemForURI(this.uri);
    if (!paneItem) {
      return null;
    }

    return paneItem;
  }

  /** The tracked item, if it exists. Both dock items are `BasePaneItem`s. */
  getComponent() {
    return this.getItem() as any;
  }

  getDOMElement() {
    const paneItem = this.getItem();
    if (!paneItem) return null;
    return (paneItem as any).getElement?.() ?? null;
  }

  isRendered() {
    return !!this.getWorkspace().paneForURI(this.uri);
  }

  isVisible() {
    const workspace = this.getWorkspace();
    return workspace
      .getPaneContainers()
      .filter(
        (c) => c === workspace.getCenter() || (isDock(c) && c.isVisible())
      )
      .some((container) =>
        container.getPanes().some((pane) => {
          const item = pane.getActiveItem();
          return item && (item as any).getURI?.() === this.uri;
        })
      );
  }

  hasFocus() {
    const root = this.getDOMElement();
    return root?.contains(document.activeElement) ?? false;
  }
}

export function isDock(item: any): item is Dock {
  return typeof item.show === 'function';
}
