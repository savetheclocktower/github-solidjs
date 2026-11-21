import { AbstractPaneItem, TextEditor } from 'atom';
import { Disposable, Emitter } from 'event-kit';
export interface SerializedPaneItem {
    deserializer: string;
    uri: string;
    [key: string]: unknown;
}
export default abstract class BasePaneItem implements AbstractPaneItem {
    readonly uri: string;
    readonly element: HTMLDivElement;
    protected emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    private destroyed;
    private hasTerminatedPendingState;
    private embeddedEditor;
    constructor(uri: string);
    getElement(): HTMLDivElement;
    getURI(): string;
    abstract getTitle(): string;
    onDidChangeTitle(callback: (title: string) => unknown): Disposable;
    isDestroyed(): boolean;
    onDidDestroy(callback: () => unknown): Disposable;
    destroy(): void;
    terminatePendingState(): void;
    onDidTerminatePendingState(callback: () => unknown): Disposable;
    /** Called by the view once its text editor exists. */
    didEmbedTextEditor(editor: TextEditor): void;
    /** Public API for other packages that want the view's text editor. */
    observeEmbeddedTextEditor(callback: (editor: TextEditor) => unknown): Disposable;
    protected getEmbeddedTextEditor(): TextEditor | null;
    /** Call when the value of `getTitle()` changes. */
    protected didChangeTitle(): void;
    /** Called when the root element itself receives focus. */
    protected didFocusElement(): void;
}
