import { AbstractCommit } from '../models/commit';
/** The focus stop for the recent commits list. */
export declare const RECENT_COMMIT = "recent-commit";
interface RecentCommitsViewProps {
    commits: AbstractCommit[];
    isLoading: boolean;
    selectedCommitSha: string;
    openCommit(options: {
        sha: string;
        preserveFocus?: boolean;
    }): unknown;
    undoLastCommit(): unknown;
    selectNextCommit(): unknown;
    selectPreviousCommit(): unknown;
    /** Called when focus moves into the list via its focus stop. */
    onFocusEntered?(): unknown;
}
export default function RecentCommitsView(props: RecentCommitsViewProps): import("solid-js").JSX.Element;
export {};
