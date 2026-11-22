import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';
import CommitPreviewItem from './commit-preview-item';
export interface CommitPreviewItemViewProps {
    workdirContextPool: WorkdirContextPool;
    discardLines(multiFilePatch: MultiFilePatch, lines: Set<number>, repository?: Repository): unknown;
    undoLastDiscard(): unknown;
    surfaceToCommitPreviewButton(): unknown;
}
export interface CommitPreviewItemViewParams {
    workingDirectory: string;
}
/** The view for a {@link CommitPreviewItem}. */
export default function CommitPreviewItemView(props: CommitPreviewItemViewProps & {
    item: CommitPreviewItem;
}): import("solid-js").JSX.Element;
