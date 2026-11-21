import { CommandRegistry, Workspace } from 'atom';
import Repository from '../models/repository';
import { GitError } from '../git-shell-out-strategy';
export declare function openCommitDetailItem(ref: string, { workspace, repository }: {
    workspace: Workspace;
    repository: Repository;
}): Promise<import("atom").PaneItem>;
interface OpenCommitDialogProps {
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
export default function OpenCommitDialog(rawProps: OpenCommitDialogProps): import("solid-js").JSX.Element;
export {};
