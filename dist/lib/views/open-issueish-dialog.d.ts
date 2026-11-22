import { GitError } from '../git-shell-out-strategy';
export declare function useOpenIssueishItem(issueishURL: string, workdir: string): Promise<import("atom").PaneItem>;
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
