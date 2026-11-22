import { GitError } from 'dugite';
interface InitDialogProps {
    request: {
        getParams(): Record<string, string>;
        accept(value: unknown): unknown;
        cancel(): unknown;
    };
    inProgress?: boolean;
    error?: GitError;
}
export default function InitDialog(props: InitDialogProps): import("solid-js").JSX.Element;
export {};
