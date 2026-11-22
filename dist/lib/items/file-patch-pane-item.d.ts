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
    private focusWhenEmbedded;
    abstract getWorkingDirectory(): string;
    /**
     * Focuses the diff. If it hasn't rendered yet, focuses it as soon as it
     * does, unless `preventFocus` is called first.
     */
    focus(): void;
    /**
     * Cancels a pending request to focus the diff once it renders. Lets the
     * opener of an item (e.g., the recent commits list) keep focus.
     */
    preventFocus(): void;
    protected didFocusElement(): void;
    didEmbedTextEditor(editor: TextEditor): void;
}
