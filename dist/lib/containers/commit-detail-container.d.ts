import { TextEditor } from 'atom';
import { AbstractBranch } from '../models/branch';
import { AbstractCommit } from '../models/commit';
import { AbstractRemote } from '../models/remote';
import Repository from '../models/repository';
import type { CommitDetailItemViewParams, CommitDetailItemViewProps } from '../items/commit-detail-item-view';
import type { RefCallback } from '../utils/types';
import { ItemType } from '../views/multi-file-patch-view';
export type CommitDetailContainerProps = CommitDetailItemViewProps & CommitDetailItemViewParams & {
    repository: Repository;
    sha: string;
    itemType: ItemType;
    workingDirectory: string;
    /** Receives the diff's text editor once it renders. */
    refEditor?: RefCallback<TextEditor>;
};
export interface CommitDetailContainerData {
    commit: AbstractCommit;
    currentBranch: AbstractBranch;
    currentRemote: AbstractRemote | null;
    isCommitPushed: boolean;
}
export default function CommitDetailContainer(props: CommitDetailContainerProps): import("solid-js").JSX.Element;
