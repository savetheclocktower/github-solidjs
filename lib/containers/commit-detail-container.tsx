import { createSignal, onCleanup } from 'solid-js';
import pProps from 'p-props';
import { CompositeDisposable } from 'event-kit';

import ObserveModel from '../views/observe-model';
import LoadingView from '../views/loading-view';
import CommitDetailController from '../controllers/commit-detail-controller';
import Repository from '../models/repository';
import Commit, { AbstractCommit } from '../models/commit';
import { AbstractBranch } from '../models/branch';
import { AbstractRemote } from '../models/remote';
import { CommitDetailItemViewParams, CommitDetailItemViewProps } from '../items/commit-detail-item';

// repository: PropTypes.object.isRequired,
// sha: PropTypes.string.isRequired,
// itemType: PropTypes.func.isRequired,
export type CommitDetailContainerProps = &
  CommitDetailItemViewProps &
  CommitDetailItemViewParams & {
    repository: Repository;
    sha: string;
    itemType: string;
    workingDirectory: string;
  }

export interface CommitDetailContainerData {
  commit: AbstractCommit;
  currentBranch: AbstractBranch;
  currentRemote: AbstractRemote | null;
  isCommitPushed: boolean;
}

export default function CommitDetailContainer(
  props: CommitDetailContainerProps
) {

  const [key, setKey] = createSignal(0);
  let sub = new CompositeDisposable();
  let lastCommit: Commit | null = null;

  const forceUpdate = () => setKey(k => k + 1);

  onCleanup(() => sub?.dispose());

  const fetchData = async (repository: Repository): Promise<CommitDetailContainerData> => {
    return await pProps({
      commit: repository.getCommit(props.sha),
      currentBranch: repository.getCurrentBranch(),
      currentRemote: repository.getCurrentBranch()
        .then((branch) => branch.getName())
        .then((branchName) => repository.getRemoteForBranch(branchName)),
      isCommitPushed: repository.isCommitPushed(props.sha)
    });
  };

  const renderResult = (data) => {
    const currentCommit = data?.commit;
    if (currentCommit !== lastCommit) {
      sub.dispose();
      if (currentCommit?.isPresent()) {
        let disposables = currentCommit.getMultiFileDiff().getFilePatches().map(
          fp => {
            return fp.onDidChangeRenderStatus(() => forceUpdate())
          }
        );
        sub = new CompositeDisposable(...disposables);
      }
      lastCommit = currentCommit;
    }

    if (props.repository.isLoading() || data === null || !data.commit.isPresent()) {
      return <LoadingView />;
    }

    return (
      <CommitDetailController
        key={key()}
        {...data}
        {...props}
      />
    );
  };

  return (
    <ObserveModel model={props.repository} fetchData={fetchData}>
      {renderResult}
    </ObserveModel>
  );
}
