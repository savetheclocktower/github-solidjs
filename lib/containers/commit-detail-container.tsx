import { TextEditor } from 'atom';
import { CompositeDisposable } from 'event-kit';
import pProps from 'p-props';
import {
  Match,
  Ref,
  Switch,
  createEffect,
  createSignal,
  on,
  onCleanup
} from 'solid-js';

import { AbstractBranch } from '../models/branch';
import Commit, { AbstractCommit } from '../models/commit';
import ModelObserver from '../models/model-observer';
import { AbstractRemote } from '../models/remote';
import Repository from '../models/repository';

import CommitDetailController from '../controllers/commit-detail-controller';

import type {
  CommitDetailItemViewParams,
  CommitDetailItemViewProps
} from '../items/commit-detail-item-view';
import LoadingView from '../views/loading-view';
import { ItemType } from '../views/multi-file-patch-view';

export type CommitDetailContainerProps = CommitDetailItemViewProps &
  CommitDetailItemViewParams & {
    repository: Repository;
    sha: string;
    itemType: ItemType;
    workingDirectory: string;
    /** Receives the diff's text editor once it renders. */
    refEditor?: Ref<TextEditor>;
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
  const [_key, setKey] = createSignal(0);
  let sub = new CompositeDisposable();

  const forceUpdate = () => setKey((k) => k + 1);

  onCleanup(() => sub?.dispose());

  const fetchData = async (
    repository: Repository
  ): Promise<CommitDetailContainerData> => {
    console.log(
      '[CommitDetailContainer] Commit for sha',
      props.sha,
      'is',
      await repository.getCommit(props.sha)
    );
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

  let [commitData, setCommitData] =
    createSignal<CommitDetailContainerData | null>(null);

  const didUpdate = () => {
    let newData = observer.getActiveModelData();
    console.log(
      '[CommitDetailContainer] Updating commitData with new data:',
      newData
    );
    setCommitData(newData);
  };

  let observer = new ModelObserver({ fetchData, didUpdate });
  observer.setActiveModel(props.repository);

  createEffect(
    on(commitData, (data, prevData) => {
      sub.dispose();
      if (!data) return;
      if (data.commit?.isPresent() && data.commit !== prevData?.commit) {
        let disposables = data.commit
          .getMultiFileDiff()
          .getFilePatches()
          .map((fp) => {
            return fp.onDidChangeRenderStatus(() => forceUpdate());
          });
        sub = new CompositeDisposable(...disposables);
      }
    })
  );

  // const renderResult = (data: CommitDetailContainerData) => {
  //   console.log('[CommitDetailContainer] renderResult:', data);
  //   if (!data) return null;
  //   const currentCommit = data?.commit;
  //   if (currentCommit !== lastCommit) {
  //     sub.dispose();
  //     if (currentCommit?.isPresent()) {
  //       let disposables = currentCommit
  //         .getMultiFileDiff()
  //         .getFilePatches()
  //         .map((fp) => {
  //           return fp.onDidChangeRenderStatus(() => forceUpdate());
  //         });
  //       sub = new CompositeDisposable(...disposables);
  //     }
  //     lastCommit = currentCommit;
  //   }
  //
  //   if (
  //     props.repository.isLoading() ||
  //     data === null ||
  //     !data.commit.isPresent()
  //   ) {
  //     return <LoadingView />;
  //   }
  //
  //   return <CommitDetailController {...data} {...props} />;
  // };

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
