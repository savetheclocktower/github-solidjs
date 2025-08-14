import { createMemo, createResource, createSignal, onCleanup, onMount, Show } from 'solid-js';
import { CompositeDisposable } from 'atom';
import BranchView from '../views/branch-view';
import BranchMenuView from '../views/branch-menu-view';
import PushPullView from '../views/push-pull-view';
import ChangedFilesCountView from '../views/changed-files-count-view';
// import GithubTileView from '../views/github-tile-view';
// import Tooltip from '../atom/tooltip';
import Commands, { Command } from '../atom/commands';
import ObserveModel from '../views/observe-model';
import yubikiri from 'yubikiri';

function getChangedFilesCount(data) {
  const { stagedFiles, unstagedFiles, mergeConflictFiles } = data().statusesForChangedFiles;
  const changedFiles = new Set();

  for (const filePath in unstagedFiles) {
    changedFiles.add(filePath);
  }
  for (const filePath in stagedFiles) {
    changedFiles.add(filePath);
  }
  for (const filePath in mergeConflictFiles) {
    changedFiles.add(filePath);
  }

  return changedFiles.size;
}

// workspace: PropTypes.object.isRequired,
// notificationManager: PropTypes.object.isRequired,
// commands: PropTypes.object.isRequired,
// tooltips: PropTypes.object.isRequired,
// confirm: PropTypes.func.isRequired,
// repository: PropTypes.object.isRequired,
// toggleGitTab: PropTypes.func,
// toggleGithubTab: PropTypes.func,
export default function StatusBarTileController(props) {
  const [repoLoaded, setRepoLoaded] = createSignal(false);

  const subs = new CompositeDisposable();
  onCleanup(() => subs?.dispose());

  subs.add(
    props.repository.onDidChangeState(() => {
      if (props.repository.isPresent()) {
        setRepoLoaded(true);
      }
    })
  );

  const fetchData = async (repository) => {
    let remotes = await repository.getRemotes();
    console.log('REMOTES?!?!?!?!?', remotes);
    return yubikiri({
      currentBranch: repository.getCurrentBranch(),
      branches: repository.getBranches(),
      statusesForChangedFiles: repository.getStatusesForChangedFiles(),
      currentRemote: async query => repository.getRemoteForBranch((await query.currentBranch).getName()),
      aheadCount: async query => repository.getAheadCount((await query.currentBranch).getName()),
      behindCount: async query => repository.getBehindCount((await query.currentBranch).getName()),
      originExists: async () => (await repository.getRemotes()).withName('origin').isPresent(),
    });
    // return yubikiri({
    //   currentBranch: repo.getCurrentBranch(),
    //   branches: repo.getBranches(),
    //   statusesForChangedFiles: repo.getStatusesForChangedFiles(),
    //   currentRemote: async (query) => {
    //     return repo.getRemoteForBranch(
    //       (await query.currentBranch).getName()
    //     );
    //   },
    //   aheadCount: async (query) => {
    //     return repo.getAheadCount(
    //       (await query.currentBranch).getName()
    //     );
    //   },
    //   behindCount: async (query) => {
    //     return repo.getBehindCount(
    //       (await query.currentBranch).getName()
    //     );
    //   },
    //   originExists: async () => {
    //     return (await repo.getRemotes()).withName('origin').isPresent();
    //   }
    // });
  };

  const pushRepo = (data) => {
    return ({ force = undefined, setUpstream = undefined } = {}) => {
      return props.repository.push(
        data().currentBranch.getName(),
        {
          force,
          setUpstream,
          refspec: data().currentBranch.getRefSpec('PUSH')
        }
      );
    };
  };

  const pullRepo = (data) => {
    return () => {
      return props.repository.pull(
        data().currentBranch.getName(),
        { refspec: data().currentBranch.getRefSpec('PULL') }
      );
    };
  };

  const fetchRepo = (data) => {
    return () => {
      let upstream = data().currentBranch.getUpstream();
      return props.repository.fetch(
        upstream.getRemoteRef(),
        { remoteName: upstream.getRemoteName() }
      );
    }
  };

  let branchViewRef;

  let changedFilesCount = () => {
    if (!data()?.statusesForChangedFiles) return undefined;
    return getChangedFilesCount(data);
  };

  let mergeConflictsPresent = () => {
    if (!data()?.statusesForChangedFiles) return undefined;
    return Object.keys(
      data().statusesForChangedFiles.mergeConflictFiles
    ).length > 0;
  };

  const [data] = createResource(
    repoLoaded,
    () => fetchData(props.repository)
  );

  const repoProps = () => {
    if (!data()) return {};
    console.log('Extracing repo props from data:', data());
    return {
      repository: props.repository,
      currentBranch: data().currentBranch,
      branches: data().branches,
      currentRemote: data().currentRemote,
      aheadCount: data().aheadCount,
      behindCount: data().behindCount,
      originExists: data().originExists,
      changedFilesCount: changedFilesCount(),
      mergeConflictsPresent: mergeConflictsPresent()
    };
  };

  const checkout = (branchName, options) => {
    return props.repository.checkout(branchName, options);
  };

  const os = createMemo(() => {
    const operationStates = props.repository.getOperationStates();
    return {
      pushInProgress: operationStates.isPushInProgress(),
      pullInProgress: operationStates.isPullInProgress(),
      fetchInProgress: operationStates.isFetchInProgress()
    };
  })

  return (
    <Show when={data()}>
      <Show when={props.repository.showStatusBarTiles()}>
        <Commands registry={props.commands} target="atom-workspace">
          <Command command="github-solidjs:fetch" callback={fetchRepo(repoProps())} />
          <Command command="github-solidjs:pull" callback={pullRepo(repoProps())} />
          <Command
            command="github-solidjs:push"
            callback={() => pushRepo(repoProps())({ force: false, setUpstream: !repoProps().currentRemote.isPresent() })}
          />
          <Command
            command="github-solidjs:force-push"
            callback={() => pushRepo(repoProps())({ force: true, setUpstream: !repoProps().currentRemote.isPresent() })}
          />
        </Commands>

        <BranchView
          ref={branchViewRef}
          workspace={props.workspace}
          checkout={checkout}
          currentBranch={repoProps().currentBranch}
        />
        {/* <Tooltip
          manager={props.tooltips}
          target={branchViewRef}
          trigger="click"
          className="github-StatusBarTileController-tooltipMenu">
          <BranchMenuView
            workspace={props.workspace}
            notificationManager={props.notificationManager}
            commands={props.commands}
            checkout={checkout}
            branches={repoProps.branches}
            currentBranch={repoProps.currentBranch}
          />
        </Tooltip> */}
        <PushPullView
          isSyncing={os().fetchInProgress || os().pullInProgress || os().pushInProgress}
          isFetching={os().fetchInProgress}
          isPulling={os().pullInProgress}
          isPushing={os().pushInProgress}
          push={pushRepo(repoProps())}
          pull={pullRepo(repoProps())}
          fetch={fetchRepo(repoProps())}
          tooltipManager={props.tooltips}
          currentBranch={repoProps().currentBranch}
          currentRemote={repoProps().currentRemote}
          behindCount={repoProps().behindCount}
          aheadCount={repoProps().aheadCount}
          originExists={repoProps().originExists}
        />
      </Show>
      {/* <GithubTileView didClick={props.toggleGithubTab} /> */}
      <ChangedFilesCountView
        didClick={props.toggleGitTab}
        changedFilesCount={repoProps().changedFilesCount}
        mergeConflictsPresent={repoProps().mergeConflictsPresent}
      />
    </Show>
  )

}
