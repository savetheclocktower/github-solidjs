'use strict';

var eventKit = require('../../event-kit.js');

class BasePaneItem {
  constructor(uri) {
    this.uri = uri;
    this.emitter = new eventKit.eventKitExports.Emitter();
    this.destroyed = false;
    this.hasTerminatedPendingState = false;
    this.embeddedEditor = null;
    this.element = document.createElement('div');
    this.element.tabIndex = -1;
    this.element.classList.add('github-PaneItem');
    // Focus on the root element itself (e.g., when Pulsar activates the
    // pane) can be forwarded somewhere more useful.
    this.element.addEventListener('focus', () => this.didFocusElement());
  }
  // PULSAR PANE ITEM INTERFACE
  // ==========================
  getElement() {
    return this.element;
  }
  getURI() {
    return this.uri;
  }
  // Subclasses that should survive a reload define
  // `serialize(): SerializedPaneItem`. Pulsar skips items without one.
  onDidChangeTitle(callback) {
    return this.emitter.on('did-change-title', callback);
  }
  isDestroyed() {
    return this.destroyed;
  }
  onDidDestroy(callback) {
    return this.emitter.on('did-destroy', callback);
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.emitter.emit('did-destroy');
    this.emitter.dispose();
  }
  // PENDING STATE
  // =============
  //
  // Pulsar replaces a pending item when another is opened in the same pane.
  // Something else (e.g., double-clicking the tab) ends the pending state.
  terminatePendingState() {
    if (this.hasTerminatedPendingState) return;
    this.hasTerminatedPendingState = true;
    this.emitter.emit('did-terminate-pending-state');
  }
  onDidTerminatePendingState(callback) {
    return this.emitter.on('did-terminate-pending-state', callback);
  }
  // EMBEDDED EDITOR
  // ===============
  //
  // Some views embed a text editor (e.g., a diff). They report it here, and
  // other packages can observe it.
  /** Called by the view once its text editor exists. */
  didEmbedTextEditor(editor) {
    this.embeddedEditor = editor;
    if (editor.isAlive()) {
      this.emitter.emit('did-change-embedded-text-editor', editor);
    }
  }
  /** Public API for other packages that want the view's text editor. */
  observeEmbeddedTextEditor(callback) {
    if (this.embeddedEditor?.isAlive()) callback(this.embeddedEditor);
    return this.emitter.on('did-change-embedded-text-editor', callback);
  }
  getEmbeddedTextEditor() {
    return this.embeddedEditor?.isAlive() ? this.embeddedEditor : null;
  }
  // FOR SUBCLASSES
  // ==============
  /** Call when the value of `getTitle()` changes. */
  didChangeTitle() {
    this.emitter.emit('did-change-title', this.getTitle());
  }
  /** Called when the root element itself receives focus. */
  didFocusElement() {}
}

module.exports = BasePaneItem;
