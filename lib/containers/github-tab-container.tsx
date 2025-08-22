// import { createEffect, createSignal } from 'solid-js';
import pProps from 'p-props';
import { Disposable } from 'event-kit';

// import OperationStateObserver, { PUSH, PULL, FETCH } from '../models/operation-state-observer';
import Refresher from '../models/refresher';
import GitHubTabController from '../controllers/github-tab-controller';
import ObserveModel from '../views/observe-model';
import RemoteSet from '../models/remote-set';
import { NULL_REMOTE } from '../models/remote';
import BranchSet from '../models/branch-set';
import { NULL_BRANCH } from '../models/branch';
import { DOTCOM } from '../models/endpoint';
import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import { Workspace } from 'atom';

interface GithubTabContainerProps {
  refRoot: unknown;
  repository: Repository;
  loginModel: GithubLoginModel;
  workspace: Workspace;

  changeWorkingDirectory(): unknown;
  onDidChangeWorkDirs(): unknown;
  getCurrentWorkDirs(): unknown;
  openCreateDialog(): unknown;
  openPublishDialog(): unknown;
  openCloneDialog(): unknown;
  openGitTab(): unknown;
}

export default function GithubTabContainer (props: GithubTabContainerProps) {

  return (
    <div>Temporary!</div>
  )
}
