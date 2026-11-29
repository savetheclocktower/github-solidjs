import { ResultOf } from '../../graphql/index';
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
}, {}, {
    fragment: "commitView_commit";
    on: "Commit";
    masked: false;
}>;
type Commit = ResultOf<typeof COMMIT_VIEW_COMMIT>;
interface CommitViewProps {
    commit: Commit;
    onBranch: boolean;
    openCommit(params: {
        sha: string;
    }): unknown;
}
/** One commit in a "pushed commits" timeline item. */
export default function CommitView(props: CommitViewProps): import("solid-js").JSX.Element;
export {};
