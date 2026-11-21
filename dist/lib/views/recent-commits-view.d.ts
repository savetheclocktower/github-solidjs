import { Clipboard, CommandRegistry } from 'atom';
import { AbstractCommit } from '../models/commit';
/** The focus stop for the recent commits list. */
export declare const RECENT_COMMIT = "recent-commit";
interface RecentCommitsViewProps {
    commits: AbstractCommit[];
    isLoading: boolean;
    selectedCommitSha: string;
    clipboard: Clipboard;
    commands: CommandRegistry;
    openCommit(options: {
        sha: string;
        preserveFocus?: boolean;
    }): unknown;
    undoLastCommit(): unknown;
    selectNextCommit(): unknown;
    selectPreviousCommit(): unknown;
}
export default function RecentCommitsView(props: RecentCommitsViewProps): import("solid-js").JSX.Element;
export {};
