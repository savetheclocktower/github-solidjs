import { Commit } from '@octokit/graphql-schema';
export declare const PR_COMMIT_VIEW_ITEM: import("gql.tada").TadaDocumentNode<{
    committer: {
        avatarUrl: string;
        name: string | null;
        date: unknown;
    } | null;
    messageHeadline: string;
    messageBody: string;
    shortSha: string;
    sha: string;
    url: string;
}, {}, {
    fragment: "prCommitView_item";
    on: "Commit";
    masked: true;
}>;
interface PullRequestCommitViewProps {
    item: Commit & {
        shortSha: Commit['abbreviatedOid'];
        sha: Commit['oid'];
    };
    onBranch: boolean;
    openCommit(item: {
        sha: string;
    }): void;
}
export default function PullRequestCommitView(props: PullRequestCommitViewProps): import("solid-js").JSX.Element;
export {};
