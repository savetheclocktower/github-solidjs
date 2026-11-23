import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import { ItemType, type MultiFilePatchViewProps, ReviewCommentThread } from '../views/multi-file-patch-view';
/**
 * Props `MultiFilePatchView` takes that this controller doesn't supply
 * itself; they reach the view through `{...props}`. Listed explicitly so
 * it's clear what passes through.
 */
type ForwardedViewProps = Partial<Pick<MultiFilePatchViewProps, 'initChangedFilePath' | 'initChangedFilePosition' | 'onOpenFilesTab' | 'refEditor' | 'endpoint' | 'owner' | 'repo' | 'number' | 'workdirPath'>>;
export interface MultiFilePatchControllerProps extends ForwardedViewProps {
    repository: Repository;
    multiFilePatch: MultiFilePatch;
    stagingStatus?: 'staged' | 'unstaged';
    hasUndoHistory?: boolean;
    itemType: ItemType;
    reviewCommentsLoading?: boolean;
    reviewCommentThreads?: ReviewCommentThread[];
    destroy?(): unknown;
    discardLines?(multiFilePatch: MultiFilePatch, lines: Set<number>, repository?: Repository): unknown;
    undoLastDiscard?(filePatchPath: string, repository: Repository): unknown;
    surface?(): unknown;
    switchToIssueish?(): unknown;
}
export default function MultiFilePatchController(props: MultiFilePatchControllerProps): import("solid-js").JSX.Element;
export {};
