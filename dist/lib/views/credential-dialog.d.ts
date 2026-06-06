import { CommandRegistry, Workspace } from 'atom';
import { GitError } from '../git-shell-out-strategy';
interface CredentialPayload {
    username?: string;
    password: string;
    remember?: boolean;
}
interface CredentialDialogProps {
    request: {
        getParams(): {
            prompt?: string;
        } & Record<string, unknown>;
        accept(payload: CredentialPayload): unknown;
        cancel(): unknown;
    };
    inProgress?: boolean;
    error?: GitError;
    commands: CommandRegistry;
    workspace: Workspace;
}
export default function CredentialDialog(props: CredentialDialogProps): import("solid-js").JSX.Element;
export {};
