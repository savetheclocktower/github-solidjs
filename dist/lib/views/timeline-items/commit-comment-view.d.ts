import { ResultOf } from '../../graphql/index';
export declare const COMMIT_COMMENT_VIEW_ITEM: import("gql.tada").TadaDocumentNode<{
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
}, {}, {
    fragment: "commitCommentView_item";
    on: "CommitComment";
    masked: false;
}>;
interface CommitCommentViewProps {
    item: ResultOf<typeof COMMIT_COMMENT_VIEW_ITEM>;
    /** Replies omit the icon, the file path, and the commit. */
    isReply: boolean;
    switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
}
/** One comment on a commit (as opposed to on the pull request itself). */
export default function CommitCommentView(props: CommitCommentViewProps): import("solid-js").JSX.Element;
export {};
