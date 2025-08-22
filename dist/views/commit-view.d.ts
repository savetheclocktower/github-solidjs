import { CommandRegistry, Config, TextBuffer, TooltipManager, Workspace } from 'atom';
import { AbstractAuthor } from '../models/author';
import { AbstractBranch } from '../models/branch';
import { AbstractCommit } from '../models/commit';
import UserStore from '../models/user-store';
export declare const focus: {
    states: {
        COMMIT_PREVIEW_BUTTON: symbol;
        EDITOR: symbol;
        COAUTHOR_INPUT: symbol;
        ABORT_MERGE_BUTTON: symbol;
        COMMIT_BUTTON: symbol;
        LAST_FOCUS: symbol;
    };
};
interface CommitViewProps {
    commands: CommandRegistry;
    config: Config;
    tooltips: TooltipManager;
    workspace: Workspace;
    lastCommit: AbstractCommit;
    currentBranch: AbstractBranch;
    isMerging: boolean;
    mergeConflictsExist: boolean;
    stagedChangesExist: boolean;
    isCommitting: boolean;
    commitPreviewActive: boolean;
    deactivateCommitBox: boolean;
    maximumCharacterLimit: number;
    messageBuffer: TextBuffer;
    userStore: UserStore;
    selectedCoAuthors?: AbstractAuthor[];
    updateSelectedCoAuthors?(selectedCoAuthors: AbstractAuthor[], newCoAuthor?: AbstractAuthor): void;
    commit(message: string, coAuthors: AbstractAuthor[], options: {
        amend?: boolean;
    }): unknown;
    abortMerge(): void;
    prepareToCommit(): unknown;
    toggleExpandedCommitMessageEditor(text: string): unknown;
    toggleCommitPreview(): unknown;
    activateCommitPreview(): unknown;
}
export default function CommitView(props: CommitViewProps): import("solid-js").JSX.Element;
export {};
