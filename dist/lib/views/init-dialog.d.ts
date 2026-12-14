import { GitError } from '../git-shell-out-strategy';
import { ObjectFormat } from '../object-format';
interface InitDialogProps {
    request: {
        getParams(): Record<string, string>;
        accept(path: string, objectFormat: ObjectFormat): unknown;
        cancel(): unknown;
    };
    inProgress?: boolean;
    error?: GitError;
}
export default function InitDialog(props: InitDialogProps): import("solid-js").JSX.Element;
export {};
