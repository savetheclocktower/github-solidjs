import { ResultOf } from '../graphql/index';
export declare const PR_COMMIT_VIEW_ITEM: import("gql.tada").TadaDocumentNode<{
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
}, {}, {
    fragment: "prCommitView_item";
    on: "Commit";
    masked: false;
}>;
export type PullRequestCommit = ResultOf<typeof PR_COMMIT_VIEW_ITEM>;
interface PullRequestCommitViewProps {
    item: PullRequestCommit;
    onBranch: boolean;
    openCommit(item: {
        sha: string;
    }): void;
}
export default function PullRequestCommitView(props: PullRequestCommitViewProps): import("solid-js").JSX.Element;
export {};
