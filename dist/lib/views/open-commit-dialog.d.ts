import { Workspace } from 'atom';
import Repository from '../models/repository';
import { GitError } from '../git-shell-out-strategy';
/** Opens the commit `ref` names in a detail item, if there is one. */
export declare function openCommitDetailItem(ref: string, repository: Repository, workspace: Workspace): Promise<import("atom").PaneItem>;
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
