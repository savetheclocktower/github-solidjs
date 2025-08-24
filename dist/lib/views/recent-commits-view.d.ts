import { Clipboard, CommandRegistry } from 'atom';
import { AbstractCommit } from '../models/commit';
export declare const focus: {
    states: {
        RECENT_COMMIT: symbol;
    };
};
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
declare function RecentCommitsView(props: RecentCommitsViewProps): import("solid-js").JSX.Element;
declare namespace RecentCommitsView {
    var focus: {
        RECENT_COMMIT: symbol;
    };
    var firstFocus: symbol;
    var lastFocus: symbol;
}
export default RecentCommitsView;
