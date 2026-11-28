import pProps from 'p-props';
import { createSignal, mergeProps, Show } from 'solid-js';

import Commands, { Command } from '../atom/commands';
import Tooltip from '../atom/tooltip';

import { AbstractBranch } from '../models/branch';
import BranchSet from '../models/branch-set';
import { AbstractRemote } from '../models/remote';
import Repository from '../models/repository';
import { Statuses } from '../models/repository-states/state';

import { EMPTY_FUNCTION } from '../helpers';
import { useModelResource, useModelValue } from '../hooks/use-model-value';
import { commandName } from '../package-config';
import BranchMenuView from '../views/branch-menu-view';
import BranchView from '../views/branch-view';
import ChangedFilesCountView from '../views/changed-files-count-view';
import GithubTileView from '../views/github-tile-view';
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

  let currentRepository = () => props.repository;

  const repoLoaded = useModelValue(
    currentRepository,
    (repo) => repo.isPresent(),
    (repo, cb) => repo.onDidChangeState(cb)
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

  const checkout = (
    branchName: string,
    options: {
      createNew?: boolean;
      startPoint?: string;
      track?: boolean;
    } = {}
  ) => {
    return props.repository.checkout(branchName, options);
  };

  const [branchView, setBranchView] = createSignal<
    HTMLDivElement | undefined
  >();

  const [data] = useModelResource(
    () => (repoLoaded() ? props.repository : null),
    fetchData
  );

  // Operation state changes emit the repository's `did-update`.
  const os = useModelValue(
    currentRepository,
    (repo) => {
      let states = repo.getOperationStates();
      return {
        pushInProgress: states.isPushInProgress(),
        pullInProgress: states.isPullInProgress(),
        fetchInProgress: states.isFetchInProgress()
      };
    },
    (repo, onChange) => repo.onDidUpdate(onChange)
  );

  return (
    <>
      <Show when={repoLoaded() && data()}>
        <Show when={props.repository.showStatusBarTiles()}>
          <Commands target="atom-workspace">
            <Command
              command={commandName('fetch')}
              callback={fetchRepoHandler(data()!)}
            />
            <Command
              command={commandName('pull')}
              callback={pullRepoHandler(data()!)}
            />
            <Command
              command={commandName('push')}
              callback={() =>
                pushRepoHandler(data()!)({
                  force: false,
                  setUpstream: !data()!.currentRemote?.isPresent()
                })
              }
            />
            <Command
              command={commandName('force-push')}
              callback={() =>
                pushRepoHandler(data()!)({
                  force: true,
                  setUpstream: !data()!.currentRemote?.isPresent()
                })
              }
            />
          </Commands>

          <BranchView
            ref={setBranchView}
            currentBranch={data()!.currentBranch}
          />
          <Tooltip
            target={branchView()}
            trigger="click"
            class="github-StatusBarTileController-tooltipMenu"
          >
            <BranchMenuView
              checkout={checkout}
              branches={data()!.branches}
              currentBranch={data()!.currentBranch}
            />
          </Tooltip>
          <PushPullView
            isSyncing={
              !!(
                os()?.fetchInProgress ||
                os()?.pullInProgress ||
                os()?.pushInProgress
              )
            }
            isFetching={os()?.fetchInProgress}
            isPulling={os()?.pullInProgress}
            isPushing={os()?.pushInProgress}
            push={pushRepoHandler(data()!)}
            pull={pullRepoHandler(data()!)}
            fetch={fetchRepoHandler(data()!)}
            currentBranch={data()!.currentBranch}
            currentRemote={data()!.currentRemote!}
            behindCount={data()!.behindCount}
            aheadCount={data()!.aheadCount}
            originExists={data()!.originExists}
          />
        </Show>
      </Show>
      {/* Shown even outside a repository, as in the original. */}
      <GithubTileView didClick={props.toggleGithubTab} />
      <ChangedFilesCountView
        didClick={props.toggleGitTab}
        changedFilesCount={data()?.changedFilesCount ?? 0}
        mergeConflictsPresent={data()?.mergeConflictsPresent ?? false}
      />
    </>
  );
}
