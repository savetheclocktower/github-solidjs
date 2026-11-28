import { GitError } from '../git-shell-out-strategy';
interface CloneDialogProps {
    request: {
        getParams(): Record<string, string>;
        accept(sourceURL: string, destinationPath: string): unknown;
        cancel(): unknown;
    };
    inProgress?: boolean;
    error?: GitError;
}
export default function CloneDialog(props: CloneDialogProps): import("solid-js").JSX.Element;
export {};
