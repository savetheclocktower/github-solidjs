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
}
export default function CredentialDialog(props: CredentialDialogProps): import("solid-js").JSX.Element;
export {};
