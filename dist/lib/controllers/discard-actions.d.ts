import { NotificationManager, Workspace } from 'atom';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
export interface DiscardActionsDependencies {
    /** The repository to act on by default: read when each action runs. */
    repository(): Repository;
    workspace: Workspace;
    notifications: NotificationManager;
    confirm: typeof atom.confirm;
}
/**
 * Opening changed files, discarding changes, and undoing discards: the
 * actions `RootController` hands to the Git tab and diff views. They need
 * only the repository and a few Pulsar services, so they live outside the
 * component, where specs can call them directly.
 */
export declare function createDiscardActions(deps: DiscardActionsDependencies): {
    openFiles: (filePaths: string[], repository?: Repository) => Promise<import("atom").PaneItem[]>;
    discardWorkDirChangesForPaths: (filePaths: string[]) => Promise<unknown>;
    discardLines: (multiFilePatch: MultiFilePatch, lines: Set<number>, repository?: Repository) => Promise<unknown>;
    undoLastDiscard: (partialDiscardFilePath?: string | null, repository?: Repository) => Promise<void>;
};
export type DiscardActions = ReturnType<typeof createDiscardActions>;
