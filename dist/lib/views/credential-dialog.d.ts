import { CommandRegistry, Workspace } from 'atom';
import { GitError } from '../git-shell-out-strategy';
interface CredentialDialogProps {
    request: {
        getParams(): Record<string, unknown>;
        accept(): unknown;
        cancel(): unknown;
    };
    inProgress?: boolean;
    error?: GitError;
    commands: CommandRegistry;
    workspace: Workspace;
}
export default function CredentialDialog(props: CredentialDialogProps): import("solid-js").JSX.Element;
export {};
