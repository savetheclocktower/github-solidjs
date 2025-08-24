import { AbstractBranch } from '../models/branch';
import { AbstractCommit } from '../models/commit';
import { AbstractRemote } from '../models/remote';
import Repository from '../models/repository';
import { CommitDetailItemViewParams, CommitDetailItemViewProps } from '../items/commit-detail-item';
import { ItemType } from '../views/multi-file-patch-view';
export type CommitDetailContainerProps = CommitDetailItemViewProps & CommitDetailItemViewParams & {
    repository: Repository;
    sha: string;
    itemType: ItemType;
    workingDirectory: string;
};
export interface CommitDetailContainerData {
    commit: AbstractCommit;
    currentBranch: AbstractBranch;
    currentRemote: AbstractRemote | null;
    isCommitPushed: boolean;
}
export default function CommitDetailContainer(props: CommitDetailContainerProps): import("solid-js").JSX.Element;
