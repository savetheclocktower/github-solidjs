import type { CursorPositionChangedEvent, Selection, SelectionChangedEvent, TextEditorElement } from 'atom';
import { TextBuffer, TextEditor } from 'atom';
import { JSX, Ref } from 'solid-js';
import { RefCallback } from '../utils/types';
interface TextEditorUpdateProps {
    /**
     * Whether the editor is a “mini” editor — i.e., one line. Defaults to
     * `false`.
     */
    mini?: boolean;
    /**
     * Whether the editor is read-only. Defaults to `false`.
     */
    readOnly?: boolean;
    /**
     * Placeholder text to set within the editor; will disappear once the user
     * enters text.
     */
    placeholderText?: string;
    /**
     * Whether the gutter that displays line numbers should be shown. Defaults to
     * `true`.
     */
    lineNumberGutterVisible?: boolean;
    /**
     * Whether the editor should determine its own height. Defaults to `true`.
     */
    autoWidth?: boolean;
    /**
     * Whether the editor should wrap long lines. Defaults to `false`, meaning
     * long lines of text will overflow the editor along the X-axis and trigger a
     * horizontal scrollbar.
     */
    autoHeight?: boolean;
    /**
     * Whether the editor should wrap long lines of text. Defaults to `false`,
     * meaning that long lines will trigger a horizontal scrollbar.
     */
    softWrapped?: boolean;
    /**
     * Whether the editor should show invisible characters. Defaults to `false`.
     */
    showInvisibles?: boolean;
    /**
     * Whether the editor should be scrollable past the end of the content.
     * Defaults to `false`.
     */
    scrollPastEnd?: boolean;
}
interface TextEditorConstructorProps {
    /**
     * The buffer that determines the contents of the editor. You may load a file
     * from disk or create an ad-hoc buffer to hold arbitrary text.
     */
    buffer?: TextBuffer;
    /**
     * Determines the order in which this editor is visited when the user presses
     * the <kbd>Tab</kbd> key.
     */
    tabIndex?: number;
    /**
     * Whether to add a special “empty” class name onto the editor element when
     * the editor contents are empty.
     */
    hideEmptiness?: boolean;
    /**
     * Whether to create the editor with all its text contents initially
     * selected.
     */
    preselect?: boolean;
    /** Fires when the cursor position changes. */
    didChangeCursorPosition?: (event: CursorPositionChangedEvent) => unknown;
    /** Fires when a new cursor or selection is added to the editor. */
    didAddSelection?: (event: Selection) => unknown;
    /** Fires when the range of an editor selection changes. */
    didChangeSelectionRange?: (event: SelectionChangedEvent) => unknown;
    /**
     * Fires when a specific selection is destroyed — for instance, when multiple
     * cursors are reduced to a single cursor.
     */
    didDestroySelection?: (selection: Selection) => unknown;
}
interface ExtraTextEditorProps {
    /**
     * A ref for setting the `TextEditor` instance. This value will be available
     * on mount. Use this if you need to call some methods on `TextEditor`
     * imperatively.
     */
    refModel?: RefCallback<TextEditor>;
    /** A ref for setting the editor’s custom element. */
    ref?: Ref<TextEditorElement>;
    /** Any custom class names you want to set on the element. */
    class?: string;
    /**
     * Any children to render. These children _will not_ be used to determine the
     * content of the text editor; they can only be used to create markers,
     * marker layers, and decorations.
     */
    children?: JSX.Element;
}
export type TextEditorProps = TextEditorUpdateProps & TextEditorConstructorProps & ExtraTextEditorProps;
export declare const TextEditorContext: import("solid-js").Context<{
    editor: TextEditor;
} | undefined>;
/**
 * Construct an instance of `TextEditor`.
 *
 * To populate it with text content, create a {@link TextBuffer} and set its
 * content to some text.
 *
 * You can specify markers, marker layers, and decorations within the editor
 * by using the {@link Marker}, {@link MarkerLayer}, and {@link Decoration}
 * components as descendants of `AtomTextEditor`.
 */
export default function AtomTextEditor(rawProps: TextEditorProps): JSX.Element;
export {};
