import { CommandRegistry, NotificationManager, Workspace } from 'atom';
import ResolutionProgress from '../models/conflicts/resolution-progress';
import Repository, { SimpleFilePatch } from '../models/repository';
import { SimpleMergeConflictItem } from '../models/repository-states/state';
/** The focus stop for the staging area as a whole. */
export declare const STAGING = "staging";
interface StagingViewProps {
    unstagedChanges: SimpleFilePatch[];
    stagedChanges: SimpleFilePatch[];
    mergeConflicts?: SimpleMergeConflictItem[];
    workingDirectoryPath?: string;
    resolutionProgress?: ResolutionProgress;
    hasUndoHistory: boolean;
    stagingOperationInProgress?: boolean;
    commands: CommandRegistry;
    notifications: NotificationManager;
    workspace: Workspace;
    openFiles(filePaths: string[], repository?: Repository): Promise<object[]>;
    attemptFileStageOperation(filePaths: string[], selectedItem: string): Promise<unknown>;
    attemptStageAllOperation(stagingStatus: 'staged' | 'unstaged'): unknown;
    discardWorkDirChangesForPaths(filePaths: string[]): unknown;
    undoLastDiscard(): void;
    resolveAsOurs(filePaths: string[]): unknown;
    resolveAsTheirs(filePaths: string[]): unknown;
}
export default function StagingView(rawProps: StagingViewProps): import("solid-js").JSX.Element;
export {};
