import { Show, createResource, createSignal, onMount } from 'solid-js';
import { NULL_COMMIT } from '../models/commit';
import { NULL_BRANCH } from '../models/branch';
import GitTabController from '../controllers/git-tab-controller';
import yubikiri from 'yubikiri';
import ModelObserver from '../models/model-observer';

const DEFAULT_REPO_DATA = {
  repository: null,
  username: '',
  email: '',
  lastCommit: NULL_COMMIT,
  recentCommits: [],
  isMerging: false,
  isRebasing: false,
  hasUndoHistory: false,
  currentBranch: NULL_BRANCH,
  unstagedChanges: [],
  stagedChanges: [],
  mergeConflicts: [],
  workingDirectoryPath: null,
  mergeMessage: null,
  fetchInProgress: true
};

async function wait(ms) {
  return new Promise(r => setTimeout(r, ms));
}


// repository: PropTypes.object.isRequired,
export default function GitTabContainer(props) {
  let fetchData = async (repo) => {
    console.warn('[GitHub!?] GitTabContainer fetchData');
    // await wait(2000);
    let result = yubikiri({
      repository: repo,
      username: repo.getConfig('user.name').then(n => n || ''),
      email: repo.getConfig('user.email').then(n => n || ''),
      lastCommit: repo.getLastCommit(),
      recentCommits: repo.getRecentCommits({ max: 10 }),
      isMerging: repo.isMerging(),
      isRebasing: repo.isRebasing(),
      hasUndoHistory: repo.hasDiscardHistory(),
      currentBranch: repo.getCurrentBranch(),
      unstagedChanges: repo.getUnstagedChanges(),
      stagedChanges: repo.getStagedChanges(),
      mergeConflicts: repo.getMergeConflicts(),
      workingDirectoryPath: repo.getWorkingDirectoryPath(),
      mergeMessage: async query => {
        const isMerging = await query.isMerging;
        return isMerging ? repo.getMergeMessage() : null;
      },
      fetchInProgress: false
    })
    result.then((resolved) => {
      console.warn('[GitHub!?] GitTabContainer eventual result:', resolved);
    });
    return result;
  };

  console.log('[ref-quest] GitTabContainer ref:', props.ref, performance.now());

  onMount(() => {
    console.warn('[ref-quest] GitTabContainer MOUNTS:', performance.now(), props.ref);
  });

  let [data, setData] = createSignal(null);

  let [xData, { refetch }] = createResource(() => fetchData(props.repository));

  // props.repository.onDidFinishUpdating(async () => {
  //   console.log('[GitHub!?] FINISHED UPDATING! ARE THEY THERE?', await props.repository.getUnstagedChanges());
  //   await wait(2000);
  //   console.log('[GitHub!?] ARE THEY THERE NOW?!?', await props.repository.getUnstagedChanges());
  //   console.error(`[GitHub!?] REFETCHING!`);
  //   refetch();
  // });

  const didUpdate = () => {
    let newData = observer.getActiveModelData();
    console.log('[GitHub!?] Setting new data:', performance.now(), newData);
    setData(newData);
  };

  let observer = new ModelObserver({ fetchData, didUpdate });
  observer.setActiveModel(props.repository);

  return (
    <>
      <Show when={data()}>
        <GitTabController
          {...data()}
          {...props}
          repositoryDrift={props.repository !== data().repository}
        />
      </Show>
      <Show when={!data()}>
        <GitTabController
          {...DEFAULT_REPO_DATA}
          {...props}
          repositoryDrift={props.repository !== null}
        />
      </Show>
    </>
  );
}
