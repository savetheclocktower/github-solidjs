import { CommandRegistry, Workspace } from 'atom';
import { GitError } from '../git-shell-out-strategy';
export declare function openIssueishItem(issueishURL: string, { workspace, workdir }: {
    workspace: Workspace;
    workdir: string;
}): Promise<import("atom").PaneItem>;
interface OpenIssueishDialogProps {
    request: {
        getParams(): unknown;
        accept(text: string): unknown;
        cancel(): unknown;
    };
    inProgress?: boolean;
    error?: GitError;
    commands: CommandRegistry;
    workspace: Workspace;
}
export default function OpenIssueishDialog(rawProps: OpenIssueishDialogProps): import("solid-js").JSX.Element;
export {};
