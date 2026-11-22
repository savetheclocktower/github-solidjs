export declare const PR_COMMITS_VIEW_PULL_REQUEST: import("gql.tada").TadaDocumentNode<{
    url: string;
    commits: {
        pageInfo: {
            endCursor: string | null;
            hasNextPage: boolean;
        };
        edges: ({
            cursor: string;
            node: {
                commit: {
                    id: string;
                    committer: {
                        avatarUrl: string;
                        name: string | null;
                        date: string | null;
                    } | null;
                    messageHeadline: string;
                    messageBody: string;
                    shortSha: string;
                    sha: string;
                    url: string;
                };
            } | null;
        } | null)[] | null;
    };
}, {}, {
    fragment: "prCommitsView_pullRequest";
    on: "PullRequest";
    masked: false;
}>;
interface PullRequestCommitsViewProps {
    pullRequest: {
        url: string;
    };
    onBranch: boolean;
    openCommit(item: {
        sha: string;
    }): void;
}
export default function PullRequestCommitsView(props: PullRequestCommitsViewProps): import("solid-js").JSX.Element;
export {};
