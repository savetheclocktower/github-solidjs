export declare const COMMIT_VIEW_COMMIT: import("gql.tada").TadaDocumentNode<{
    author: {
        name: string | null;
        avatarUrl: string;
        user: {
            login: string;
        } | null;
    } | null;
    committer: {
        name: string | null;
        avatarUrl: string;
        user: {
            login: string;
        } | null;
    } | null;
    authoredByCommitter: boolean;
    sha: string;
    message: string;
    messageHeadlineHTML: string;
    commitUrl: string;
}, {}, {
    fragment: "commitView_commit";
    on: "Commit";
    masked: false;
}>;
