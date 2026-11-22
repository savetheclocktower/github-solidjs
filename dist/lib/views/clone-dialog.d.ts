import { TextBuffer } from 'atom';
import { GitError } from '../git-shell-out-strategy';
interface CloneDialogProps {
    request: {
        getParams(): Record<string, string>;
        accept(source: TextBuffer, destination: TextBuffer): unknown;
        cancel(): unknown;
    };
    inProgress?: boolean;
    error?: GitError;
}
export default function CloneDialog(props: CloneDialogProps): import("solid-js").JSX.Element;
export {};
