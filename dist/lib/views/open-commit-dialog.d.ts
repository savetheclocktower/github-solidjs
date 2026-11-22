import Repository from '../models/repository';
import { GitError } from '../git-shell-out-strategy';
export declare function useOpenCommitDetailItem(ref: string, repository: Repository): Promise<import("atom").PaneItem>;
interface OpenCommitDialogProps {
    request: {
        getParams(): unknown;
        accept(text: string): unknown;
        cancel(): unknown;
    };
    inProgress?: boolean;
    error?: GitError;
}
export default function OpenCommitDialog(rawProps: OpenCommitDialogProps): import("solid-js").JSX.Element;
export {};
