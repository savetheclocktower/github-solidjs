import Repository from '../models/repository';
import { AbstractCommit } from '../models/commit';
import { AbstractBranch } from '../models/branch';
import { AbstractRemote } from '../models/remote';
import { CommitDetailItemViewParams, CommitDetailItemViewProps } from '../items/commit-detail-item';
export type CommitDetailContainerProps = CommitDetailItemViewProps & CommitDetailItemViewParams & {
    repository: Repository;
    sha: string;
    itemType: string;
    workingDirectory: string;
};
export interface CommitDetailContainerData {
    commit: AbstractCommit;
    currentBranch: AbstractBranch;
    currentRemote: AbstractRemote | null;
    isCommitPushed: boolean;
}
export default function CommitDetailContainer(props: CommitDetailContainerProps): import("solid-js").JSX.Element;
