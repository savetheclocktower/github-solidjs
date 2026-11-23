import { PointCompatible, TextEditor } from 'atom';
import { Disposable } from 'event-kit';
import { Endpoint } from '../models/endpoint';
import FilePatch from '../models/patch/file-patch';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import { RefCallback } from '../utils/types';
export type ItemType = 'ChangedFileItem' | 'CommitDetailItem' | 'IssueishDetailItem' | 'CommitPreviewItem';
export type SelectionMode = 'hunk' | 'line';
export type ReviewCommentThread = {
    comments: ReviewComment[];
    thread: {
        id: string;
    };
};
type ReviewComment = {
    path: string;
    position: number;
};
type OpenFilesTabEvent = {
    changedFilePath: string;
    changedFilePosition: number;
};
interface MultiFilePatchViewProps {
    stagingStatus?: 'staged' | 'unstaged';
    isPartiallyStaged?: boolean;
    itemType: ItemType;
    repository: Repository;
    multiFilePatch: MultiFilePatch;
    selectionMode: SelectionMode;
    selectedRows: Set<number>;
    hasMultipleFileSelections: boolean;
    hasUndoHistory?: boolean;
    reviewCommentsLoading?: boolean;
    reviewCommentThreads?: ReviewCommentThread[];
    pullRequest?: unknown;
    selectedRowsChanged(selectedRows: Set<number>, selectionMode: SelectionMode, hasMultipleFileSelections: boolean): void;
    switchToIssueish?(): void;
    diveIntoMirrorPatch?(filePatch: FilePatch): void;
    surface?(): void;
    openFile?(filePatch: FilePatch, cursorPositions: PointCompatible[], isPending: boolean): void;
    toggleFile?(filePatch: FilePatch): void;
    toggleRows?(selectedRows: Set<number>, selectionMode: SelectionMode): void;
    toggleModeChange?(filePatch: FilePatch): void;
    toggleSymlinkChange?(filePatch: FilePatch): void;
    undoLastDiscard?(filePatch: FilePatch): void;
    discardRows?(selectedRows: Set<number>, selectionMode: SelectionMode): void;
    onDidUpdatePatch?(callback: (nextPatch: MultiFilePatch) => unknown): Disposable;
    onWillUpdatePatch?(callback: () => unknown): Disposable;
    refEditor?: RefCallback<TextEditor>;
    refInitialFocus?: RefCallback<HTMLElement>;
    onOpenFilesTab?(callback: (event: OpenFilesTabEvent) => void): Disposable;
    initChangedFilePath?: string;
    initChangedFilePosition?: number;
    endpoint?: Endpoint;
    owner?: string;
    repo?: string;
    number?: number;
    workdirPath?: string;
}
export default function MultiFilePatchView(rawProps: MultiFilePatchViewProps): import("solid-js").JSX.Element;
export {};
