import { Workspace } from 'atom';
import { GitError } from '../git-shell-out-strategy';
/** Opens the issue or pull request at `issueishURL` in a detail item. */
export declare function openIssueishItem(issueishURL: string, workdir: string, workspace: Workspace): Promise<import("atom").PaneItem>;
interface OpenIssueishDialogProps {
    request: {
        getParams(): unknown;
        accept(text: string): unknown;
        cancel(): unknown;
    };
    inProgress?: boolean;
    error?: GitError;
}
export default function OpenIssueishDialog(rawProps: OpenIssueishDialogProps): import("solid-js").JSX.Element;
export {};
