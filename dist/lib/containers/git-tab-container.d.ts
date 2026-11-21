import { AbstractBranch } from '../models/branch';
import { AbstractCommit } from '../models/commit';
import Repository, { SimpleFilePatch } from '../models/repository';
import { SimpleMergeConflictItem } from '../models/repository-states/state';
import type { GitTabItemViewProps } from '../items/git-tab-item-view';
export interface GitTabContainerData {
    repository: Repository | null;
    username: string;
    email: string;
    lastCommit: AbstractCommit;
    recentCommits: AbstractCommit[];
    isMerging: boolean;
    isRebasing: boolean;
    hasUndoHistory: boolean;
    currentBranch: AbstractBranch;
    unstagedChanges: SimpleFilePatch[];
    stagedChanges: SimpleFilePatch[];
    mergeConflicts: SimpleMergeConflictItem[];
    workingDirectoryPath: string | null;
    mergeMessage: string | null;
    fetchInProgress: boolean;
}
export type GitTabContainerProps = GitTabItemViewProps;
export default function GitTabContainer(props: GitTabContainerProps): import("solid-js").JSX.Element;
