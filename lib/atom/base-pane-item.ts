import { AbstractPaneItem, TextEditor } from 'atom';
import { Disposable, Emitter } from 'event-kit';

// The base class for this package's pane items.
//
// A pane item is a plain object that exists independently of its view. It can
// be created by an opener (see `PaneItemHost`) or by a deserializer at
// startup, before the package has activated and before any view exists. The
// view is rendered into `element` later, whenever a `PaneItemHost` for the
// item's class is mounted.
//
// Anything Pulsar asks of the item (title, URI, serialization, etc.) is
// answered by the item itself. If a view needs to tell the item something,
// it calls a method on the item.

export interface SerializedPaneItem {
  deserializer: string;
  uri: string;
  [key: string]: unknown;
}

export default abstract class BasePaneItem implements AbstractPaneItem {
  readonly element: HTMLDivElement;
  protected emitter = new Emitter();
  private destroyed = false;
  private hasTerminatedPendingState = false;
  private embeddedEditor: TextEditor | null = null;

  constructor(readonly uri: string) {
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

  abstract getTitle(): string;

  // Subclasses that should survive a reload define
  // `serialize(): SerializedPaneItem`. Pulsar skips items without one.

  onDidChangeTitle(callback: (title: string) => unknown): Disposable {
    return this.emitter.on('did-change-title', callback);
  }

  isDestroyed() {
    return this.destroyed;
  }

  onDidDestroy(callback: () => unknown): Disposable {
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

  onDidTerminatePendingState(callback: () => unknown): Disposable {
    return this.emitter.on('did-terminate-pending-state', callback);
  }

  // EMBEDDED EDITOR
  // ===============
  //
  // Some views embed a text editor (e.g., a diff). They report it here, and
  // other packages can observe it.

  /** Called by the view once its text editor exists. */
  didEmbedTextEditor(editor: TextEditor) {
    this.embeddedEditor = editor;
    if (editor.isAlive()) {
      this.emitter.emit('did-change-embedded-text-editor', editor);
    }
  }

  /** Public API for other packages that want the view's text editor. */
  observeEmbeddedTextEditor(callback: (editor: TextEditor) => unknown) {
    if (this.embeddedEditor?.isAlive()) callback(this.embeddedEditor);
    return this.emitter.on('did-change-embedded-text-editor', callback);
  }

  protected getEmbeddedTextEditor() {
    return this.embeddedEditor?.isAlive() ? this.embeddedEditor : null;
  }

  // FOR SUBCLASSES
  // ==============

  /** Call when the value of `getTitle()` changes. */
  protected didChangeTitle() {
    this.emitter.emit('did-change-title', this.getTitle());
  }

  /** Called when the root element itself receives focus. */
  protected didFocusElement() {}
}
