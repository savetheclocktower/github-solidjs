import { TextEditor } from 'atom';

import BasePaneItem from '../atom/base-pane-item';

/**
 * The shared base class for pane items whose main content is a diff:
 * `ChangedFileItem`, `CommitPreviewItem`, and `CommitDetailItem`.
 *
 * Focusing one of these items focuses the diff's embedded editor. Since the
 * diff loads asynchronously, a request to focus before it renders is
 * remembered.
 */
export default abstract class FilePatchPaneItem extends BasePaneItem {
  private focusWhenEmbedded = false;

  /**
   * Whether this item was restored from a previous session (i.e., created by
   * the package's deserializer) instead of opened by the user.
   */
  wasRestored = false;

  // The element focus came from when it last moved into this item, so that
  // `autoClose` can send it back there.
  private focusOrigin: HTMLElement | null = null;

  constructor(uri: string) {
    super(uri);
    this.element.addEventListener('focusin', (event) => {
      let origin = event.relatedTarget;
      if (origin instanceof HTMLElement && !this.element.contains(origin)) {
        this.focusOrigin = origin;
      }
    });
  }

  abstract getWorkingDirectory(): string;

  /**
   * Closes this item because it has nothing left to show. If focus was inside
   * it, returns focus to wherever it came from (if that's still on the page
   * and visible), instead of leaving it to whatever Pulsar activates next.
   */
  autoClose() {
    let hadFocus = this.element.contains(document.activeElement);
    let origin = this.focusOrigin;
    this.focusOrigin = null;
    this.destroy();
    if (hadFocus && origin?.isConnected && origin.checkVisibility()) {
      origin.focus();
    }
  }

  /**
   * Focuses the diff. If it hasn't rendered yet, focuses it as soon as it
   * does, unless `preventFocus` is called first.
   */
  focus() {
    let editor = this.getEmbeddedTextEditor();
    if (editor) {
      editor.getElement().focus();
    } else {
      this.focusWhenEmbedded = true;
    }
  }

  /**
   * Cancels a pending request to focus the diff once it renders. Lets the
   * opener of an item (e.g., the recent commits list) keep focus.
   */
  preventFocus() {
    this.focusWhenEmbedded = false;
  }

  protected didFocusElement() {
    this.focus();
  }

  didEmbedTextEditor(editor: TextEditor) {
    super.didEmbedTextEditor(editor);
    if (!this.focusWhenEmbedded) return;
    // The view reports the editor from `AtomTextEditor`'s constructor, before
    // its element is on the page, so focusing now would do nothing.
    requestAnimationFrame(() => {
      if (!this.focusWhenEmbedded) return; // `preventFocus` was called
      this.focusWhenEmbedded = false;
      editor.getElement().focus();
    });
  }
}
