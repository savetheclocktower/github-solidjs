import { createSignal, onCleanup } from 'solid-js';
import yubikiri from 'yubikiri';
import { CompositeDisposable } from 'event-kit';

import ObserveModel from '../views/observe-model';
import LoadingView from '../views/loading-view';
import CommitDetailController from '../controllers/commit-detail-controller';

// repository: PropTypes.object.isRequired,
// sha: PropTypes.string.isRequired,
// itemType: PropTypes.func.isRequired,
export default function CommitDetailContainer (props) {

  const [key, setKey] = createSignal(0);
  let sub = new CompositeDisposable();
  let lastCommit = null;

  const forceUpdate = () => {
    setKey(k => k + 1);
  };

  onCleanup(() => sub?.dispose());

  const fetchData = (repository) => {
    return yubikiri({
      commit: repository.getCommit(props.sha),
      currentBranch: repository.getCurrentBranch(),
      currentRemote: async (query) => {
        let branchName = (await query.currentBranch).getName();
        return repository.getRemoteForBranch(branchName);
      },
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
