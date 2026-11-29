import { ResultOf } from '../../graphql/index';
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
            email: string | null;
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
type CommitsNode = ResultOf<typeof COMMITS_VIEW_NODES>;
interface CommitsViewProps {
    nodes: CommitsNode[];
    onBranch: boolean;
    openCommit(params: {
        sha: string;
    }): unknown;
}
/** A run of consecutive commits pushed to the pull request. */
export default function CommitsView(props: CommitsViewProps): import("solid-js").JSX.Element;
export {};
