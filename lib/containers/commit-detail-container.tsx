import { TextEditor } from 'atom';
import pProps from 'p-props';
import { Match, Switch } from 'solid-js';

import { AbstractBranch } from '../models/branch';
import { AbstractCommit } from '../models/commit';
import { AbstractRemote } from '../models/remote';
import Repository from '../models/repository';

import CommitDetailController from '../controllers/commit-detail-controller';

import { useModelResource } from '../hooks/use-model-value';
import type {
  CommitDetailItemViewParams,
  CommitDetailItemViewProps
} from '../items/commit-detail-item-view';
import type { RefCallback } from '../utils/types';
import LoadingView from '../views/loading-view';
import { ItemType } from '../views/multi-file-patch-view';

export type CommitDetailContainerProps = CommitDetailItemViewProps &
  CommitDetailItemViewParams & {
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

export default function CommitDetailContainer(
  props: CommitDetailContainerProps
) {
  const fetchData = async (
    repository: Repository
  ): Promise<CommitDetailContainerData> => {
    return await pProps({
      commit: repository.getCommit(props.sha),
      currentBranch: repository.getCurrentBranch(),
      currentRemote: repository
        .getCurrentBranch()
        .then((branch) => branch.getName())
        .then((branchName) => repository.getRemoteForBranch(branchName)),
      isCommitPushed: repository.isCommitPushed(props.sha)
    });
  };

  const [commitData] = useModelResource(() => props.repository, fetchData);

  let readyToShow = () => {
    let data = commitData();
    return !props.repository.isLoading() && data?.commit.isPresent();
  };

  return (
    <Switch fallback={<LoadingView />}>
      <Match when={readyToShow()}>
        <CommitDetailController {...commitData()!} {...props} />
      </Match>
    </Switch>
  );
}
