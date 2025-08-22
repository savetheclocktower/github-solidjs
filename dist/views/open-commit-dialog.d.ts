import { CommandRegistry, Workspace } from 'atom';
import { GitError } from '../git-shell-out-strategy';
import Repository from '../models/repository';
export declare function openCommitDetailItem(ref: string, { workspace, repository }: {
    workspace: Workspace;
    repository: Repository;
}): Promise<object>;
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
