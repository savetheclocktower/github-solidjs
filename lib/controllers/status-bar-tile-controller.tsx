import {
  CommandRegistry,
  CompositeDisposable,
  NotificationManager,
  TooltipManager,
  Workspace
} from 'atom';
import pProps from 'p-props';
import {
  Show,
  createMemo,
  createResource,
  createSignal,
  mergeProps,
  onCleanup
} from 'solid-js';

// import GithubTileView from '../views/github-tile-view';
// import Tooltip from '../atom/tooltip';
import Commands, { Command } from '../atom/commands';

import { AbstractBranch } from '../models/branch';
import BranchSet from '../models/branch-set';
import { AbstractRemote } from '../models/remote';
import Repository from '../models/repository';
import { Statuses } from '../models/repository-states/state';

import { EMPTY_FUNCTION } from '../helpers';
import BranchView from '../views/branch-view';
import ChangedFilesCountView from '../views/changed-files-count-view';
import PushPullView from '../views/push-pull-view';

async function getChangedFilesCount(repository: Repository) {
  let statuses = await repository.getStatusesForChangedFiles();
  const { stagedFiles, unstagedFiles, mergeConflictFiles } = statuses;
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

async function mergeConflictsPresent(repository: Repository) {
  let statuses = await repository.getStatusesForChangedFiles();
  if (!statuses) return false;
  return Object.keys(statuses.mergeConflictFiles).length > 0;
}

async function originExists(repository: Repository) {
  return repository
    .getRemotes()
    .then((remotes) => remotes.withName('origin').isPresent());
}

interface StatusBarTileControllerProps {
  commands: CommandRegistry;
  notificationManager: NotificationManager;
  tooltips: TooltipManager;
  workspace: Workspace;
  confirm: typeof atom.confirm;

  repository: Repository;

  toggleGitTab?(): unknown;
  toggleGithubTab?(): unknown;
}

interface RepositoryData {
  repository: Repository;
  currentBranch: AbstractBranch;
  branches: BranchSet;
  currentRemote: AbstractRemote | null;
  aheadCount: number;
  behindCount: number;
  originExists: boolean;
  changedFilesCount: number;
  statusesForChangedFiles: Statuses;
  mergeConflictsPresent: boolean;
}

export default function StatusBarTileController(
  rawProps: StatusBarTileControllerProps
) {
  const props = mergeProps(
    {
      toggleGitTab: EMPTY_FUNCTION,
      toggleGithubTab: EMPTY_FUNCTION
    },
    rawProps
  );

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

  const fetchData = async (repository: Repository): Promise<RepositoryData> => {
    let currentBranch = await repository.getCurrentBranch();
    return pProps({
      repository,
      currentBranch,
      branches: repository.getBranches(),
      statusesForChangedFiles: repository.getStatusesForChangedFiles(),
      currentRemote: repository.getRemoteForBranch(currentBranch.getName()),
      aheadCount: repository.getAheadCount(currentBranch.getName()),
      behindCount: repository.getBehindCount(currentBranch.getName()),
      changedFilesCount: getChangedFilesCount(repository),
      originExists: originExists(repository),
      mergeConflictsPresent: mergeConflictsPresent(repository)
    });
  };

  const pushRepoHandler = (repoData: RepositoryData) => {
    return ({
      force,
      setUpstream
    }: {
      force?: boolean;
      setUpstream?: boolean;
    } = {}) => {
      return props.repository.push(repoData.currentBranch.getName(), {
        force,
        setUpstream,
        refSpec: repoData.currentBranch.getRefSpec('PUSH')
      });
    };
  };

  const pullRepoHandler = (repoData: RepositoryData) => {
    return () => {
      return props.repository.pull(repoData.currentBranch.getName(), {
        refSpec: repoData.currentBranch.getRefSpec('PULL')
      });
    };
  };

  const fetchRepoHandler = (repoData: RepositoryData) => {
    return () => {
      let upstream = repoData.currentBranch.getUpstream();
      return props.repository.fetch(upstream.getRemoteRef(), {
        remoteName: upstream.getRemoteName()
      });
    };
  };

  const [_branchView, setBranchView] = createSignal<
    HTMLDivElement | undefined
  >();

  const [data] = createResource(repoLoaded, () => fetchData(props.repository));

  // const checkout = (
  //   branchName: string,
  //   options: {
  //     createNew?: boolean;
  //     startPoint?: string;
  //     track?: boolean;
  //   } = {}
  // ) => {
  //   return props.repository.checkout(branchName, options);
  // };

  const os = createMemo(() => {
    const operationStates = props.repository.getOperationStates();
    return {
      pushInProgress: operationStates.isPushInProgress(),
      pullInProgress: operationStates.isPullInProgress(),
      fetchInProgress: operationStates.isFetchInProgress()
    };
  });

  return (
    <Show when={data()}>
      <Show when={props.repository.showStatusBarTiles()}>
        <Commands registry={props.commands} target="atom-workspace">
          <Command
            command="github-solidjs:fetch"
            callback={fetchRepoHandler(data()!)}
          />
          <Command
            command="github-solidjs:pull"
            callback={pullRepoHandler(data()!)}
          />
          <Command
            command="github-solidjs:push"
            callback={() =>
              pushRepoHandler(data()!)({
                force: false,
                setUpstream: !data()!.currentRemote?.isPresent()
              })
            }
          />
          <Command
            command="github-solidjs:force-push"
            callback={() =>
              pushRepoHandler(data()!)({
                force: true,
                setUpstream: !data()!.currentRemote?.isPresent()
              })
            }
          />
        </Commands>

        <BranchView
          refRoot={setBranchView}
          currentBranch={data()!.currentBranch}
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
          isSyncing={
            os().fetchInProgress || os().pullInProgress || os().pushInProgress
          }
          isFetching={os().fetchInProgress}
          isPulling={os().pullInProgress}
          isPushing={os().pushInProgress}
          push={pushRepoHandler(data()!)}
          pull={pullRepoHandler(data()!)}
          fetch={fetchRepoHandler(data()!)}
          tooltips={props.tooltips}
          currentBranch={data()!.currentBranch}
          currentRemote={data()!.currentRemote}
          behindCount={data()!.behindCount}
          aheadCount={data()!.aheadCount}
          originExists={data()!.originExists}
        />
      </Show>
      {/* <GithubTileView didClick={props.toggleGithubTab} /> */}
      <ChangedFilesCountView
        didClick={props.toggleGitTab}
        changedFilesCount={data()!.changedFilesCount ?? 0}
        mergeConflictsPresent={data()!.mergeConflictsPresent ?? false}
      />
    </Show>
  );
}
