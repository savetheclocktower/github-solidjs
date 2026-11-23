import type { Disposable, TextEditor } from 'atom';
import { Endpoint } from '../models/endpoint';
import Repository from '../models/repository';
import type { OpenFilesTabEvent } from '../items/issueish-detail-item';
import type { RefCallback } from '../utils/types';
import type { ItemType, ReviewCommentThread } from '../views/multi-file-patch-view';
interface PullRequestChangedFilesContainerProps {
    owner: string;
    repo: string;
    number: number;
    endpoint: Endpoint;
    localRepository: Repository;
    workdirPath?: string;
    reviewCommentsLoading: boolean;
    reviewCommentThreads: ReviewCommentThread[];
    /** True while the PR detail view refreshes; the diff refetches with it. */
    isRefreshing: boolean;
    itemType: ItemType;
    refEditor?: RefCallback<TextEditor>;
    destroy(): void;
    initChangedFilePath?: string;
    initChangedFilePosition?: number;
    onOpenFilesTab(callback: (event: OpenFilesTabEvent) => unknown): Disposable;
}
/** The PR detail view's "Files" tab: the pull request's diff. */
export default function PullRequestChangedFilesContainer(props: PullRequestChangedFilesContainerProps): import("solid-js").JSX.Element;
export {};
