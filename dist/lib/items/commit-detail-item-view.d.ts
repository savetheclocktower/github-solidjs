import WorkdirContextPool from '../models/workdir-context-pool';
import CommitDetailItem from './commit-detail-item';
export interface CommitDetailItemViewParams {
    workingDirectory: string;
    sha: string;
}
export interface CommitDetailItemViewProps {
    workdirContextPool: WorkdirContextPool;
    surfaceCommit(): unknown;
}
/** The view for a {@link CommitDetailItem}. */
export default function CommitDetailItemView(props: CommitDetailItemViewProps & {
    item: CommitDetailItem;
}): import("solid-js").JSX.Element;
