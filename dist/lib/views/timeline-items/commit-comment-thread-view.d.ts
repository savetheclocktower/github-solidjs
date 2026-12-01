import { ResultOf } from '../../graphql/index';
export declare const COMMIT_COMMENT_THREAD_VIEW_ITEM: import("gql.tada").TadaDocumentNode<{
    commit: {
        oid: string;
    };
    comments: {
        edges: ({
            node: {
                id: string;
                author: {
                    __typename?: "User" | undefined;
                    login: string;
                    avatarUrl: string;
                } | {
                    __typename?: "Bot" | undefined;
                    login: string;
                    avatarUrl: string;
                } | {
                    __typename?: "EnterpriseUserAccount" | undefined;
                    login: string;
                    avatarUrl: string;
                } | {
                    __typename?: "Mannequin" | undefined;
                    login: string;
                    avatarUrl: string;
                } | {
                    __typename?: "Organization" | undefined;
                    login: string;
                    avatarUrl: string;
                } | null;
                commit: {
                    oid: string;
                } | null;
                bodyHTML: string;
                createdAt: string;
                path: string | null;
                position: number | null;
            } | null;
        } | null)[] | null;
    };
}, {}, {
    fragment: "commitCommentThreadView_item";
    on: "PullRequestCommitCommentThread";
    masked: false;
}>;
interface CommitCommentThreadViewProps {
    item: ResultOf<typeof COMMIT_COMMENT_THREAD_VIEW_ITEM>;
    switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
}
/** A thread of comments on one commit; the first starts it, the rest reply. */
export default function CommitCommentThreadView(props: CommitCommentThreadViewProps): import("solid-js").JSX.Element;
export {};
