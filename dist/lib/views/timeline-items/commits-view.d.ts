export declare const COMMITS_VIEW_NODES: import("gql.tada").TadaDocumentNode<{
    commit: {
        id: string;
        author: ({
            name: string | null;
            user: {
                login: string;
            } | null;
        } & {
            name: string | null;
            avatarUrl: string;
            user: {
                login: string;
            } | null;
        }) | null;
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
    };
}, {}, {
    fragment: "commitsView_nodes";
    on: "PullRequestCommit";
    masked: false;
}>;
