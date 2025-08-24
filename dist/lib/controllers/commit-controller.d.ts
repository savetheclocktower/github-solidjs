import { CommandRegistry, Config, GrammarRegistry, NotificationManager, TooltipManager, Workspace } from 'atom';
import { AbstractAuthor } from '../models/author';
import { AbstractBranch } from '../models/branch';
import { AbstractCommit } from '../models/commit';
import Repository from '../models/repository';
import UserStore from '../models/user-store';
export declare const COMMIT_GRAMMAR_SCOPE = "text.git-commit";
interface CommitControllerProps {
    repository: Repository;
    isMerging: boolean;
    mergeConflictsExist: boolean;
    stagedChangesExist: boolean;
    lastCommit: AbstractCommit;
    currentBranch: AbstractBranch;
    userStore: UserStore;
    selectedCoAuthors: AbstractAuthor[];
    commands: CommandRegistry;
    config: Config;
    grammars: GrammarRegistry;
    notificationManager: NotificationManager;
    tooltips: TooltipManager;
    workspace: Workspace;
    updateSelectedCoAuthors(selectedCoAuthors: AbstractAuthor[], newCoAuthor?: AbstractAuthor): void;
    prepareToCommit(): unknown;
    commit(message: string, options: {
        amend?: boolean;
        verbatim?: boolean;
        coAuthors: AbstractAuthor[];
    }): void;
    abortMerge(): void;
}
export default function CommitController(props: CommitControllerProps): import("solid-js").JSX.Element;
export {};
