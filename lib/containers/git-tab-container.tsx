import { Disposable } from 'atom';
import pProps from 'p-props';
import { createEffect, createSignal, mergeProps, on } from 'solid-js';

import Branch, { AbstractBranch, NULL_BRANCH } from '../models/branch';
import Commit, { AbstractCommit, NULL_COMMIT } from '../models/commit';
import ModelObserver from '../models/model-observer';
import Repository, { SimpleFilePatch } from '../models/repository';
import {
  SimpleMergeConflictItem,
  StatusName
} from '../models/repository-states/state';

import GitTabController from '../controllers/git-tab-controller';

import type { GitTabItemViewProps } from '../items/git-tab-item-view';

export interface GitTabContainerData {
  repository: Repository | null;
  username: string;
  email: string;
  lastCommit: AbstractCommit;
  recentCommits: AbstractCommit[];
  isMerging: boolean;
  isRebasing: boolean;
  hasUndoHistory: boolean;
  currentBranch: AbstractBranch;
  unstagedChanges: SimpleFilePatch[];
  stagedChanges: SimpleFilePatch[];
  mergeConflicts: SimpleMergeConflictItem[];
  workingDirectoryPath: string | null;
  mergeMessage: string | null;
  fetchInProgress: boolean;
}

const DEFAULT_REPO_DATA: GitTabContainerData = {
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

export type GitTabContainerProps = GitTabItemViewProps;

export default function GitTabContainer(props: GitTabContainerProps) {
  let fetchData = async (repo: Repository) => {
    let result = await pProps({
      repository: repo,
      username: repo.getConfig('user.name').then((n) => n || ''),
      email: repo.getConfig('user.email').then((n) => n || ''),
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
      mergeMessage: repo
        .isMerging()
        .then((isMerging) => (isMerging ? repo.getMergeMessage() : null)),
      fetchInProgress: false
    });
    return result;
  };

  let [repoData, setRepoData] = createSignal<GitTabContainerData | null>(null);

  const didUpdate = () => {
    let newData = observer.getActiveModelData();
    setRepoData(newData);
  };

  let observer = new ModelObserver({ fetchData, didUpdate });
  observer.setActiveModel(props.repository);

  // Update the `ModelObserver` when the model changes.
  let stateChangeSub: Disposable = new Disposable();
  createEffect(
    on(
      () => props.repository,
      (repo) => {
        observer.setActiveModel(repo);
        stateChangeSub?.dispose();
        stateChangeSub = repo.onDidChangeState(() => {
          observer.refreshModelData();
        });
      }
    )
  );

  let combinedProps = () => mergeProps(repoData() ?? DEFAULT_REPO_DATA, props);

  return (
    <GitTabController
      {...combinedProps()}
      repositoryDrift={props.repository !== (repoData()?.repository ?? null)}
    />
  );
}
