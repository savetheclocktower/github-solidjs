import { PullRequest } from '@octokit/graphql-schema';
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
                    [$tada.fragmentRefs]: {
                        prCommitView_item: "Commit";
                    };
                };
            } | null;
        } | null)[] | null;
    };
}, {}, {
    fragment: "prCommitsView_pullRequest";
    on: "PullRequest";
    masked: true;
}>;
interface PullRequestCommitsViewProps {
    pullRequest: PullRequest & {
        recentCommits: PullRequest['commits'];
        countedCommits?: {
            totalCount: number;
        };
    };
    onBranch: boolean;
    openCommit(item: {
        sha: string;
    }): void;
}
export default function PullRequestCommitsView(props: PullRequestCommitsViewProps): import("solid-js").JSX.Element;
export {};
