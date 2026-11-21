'use strict';

var basePaneItem = require('./base-pane-item.js');

/**
 * The shared base class for pane items whose main content is a diff:
 * `ChangedFileItem`, `CommitPreviewItem`, and `CommitDetailItem`.
 *
 * Focusing one of these items focuses the diff's embedded editor. Since the
 * diff loads asynchronously, a request to focus before it renders is
 * remembered.
 */
class FilePatchPaneItem extends basePaneItem.BasePaneItem {
  constructor() {
    super(...arguments);
    this.focusWhenEmbedded = false;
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
  didFocusElement() {
    this.focus();
  }
  didEmbedTextEditor(editor) {
    super.didEmbedTextEditor(editor);
    if (this.focusWhenEmbedded) {
      this.focusWhenEmbedded = false;
      editor.getElement().focus();
    }
  }
}

exports.FilePatchPaneItem = FilePatchPaneItem;
