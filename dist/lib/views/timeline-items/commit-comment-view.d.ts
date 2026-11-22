export declare const COMMIT_COMMENT_VIEW_ITEM: import("gql.tada").TadaDocumentNode<{
    author: {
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
    } | {
        __typename?: "User" | undefined;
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
