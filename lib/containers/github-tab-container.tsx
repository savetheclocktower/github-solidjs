// import { createEffect, createSignal } from 'solid-js';
// import OperationStateObserver, { PUSH, PULL, FETCH } from '../models/operation-state-observer';
import { Disposable } from 'atom';
import pProps from 'p-props';
import {
  Match,
  Switch,
  createEffect,
  createSignal,
  on,
  onCleanup
} from 'solid-js';

import { AbstractBranch, NULL_BRANCH } from '../models/branch';
import BranchSet from '../models/branch-set';
import { DOTCOM, Endpoint } from '../models/endpoint';
import GithubLoginModel, { Token } from '../models/github-login-model';
import ModelObserver from '../models/model-observer';
import OperationStateObserver, {
  FETCH,
  PULL,
  PUSH
} from '../models/operation-state-observer';
import Refresher from '../models/refresher';
import { AbstractRemote, NULL_REMOTE } from '../models/remote';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';

import GitHubTabController from '../controllers/github-tab-controller';

import type { GithubTabItemViewProps } from '../items/github-tab-item-view';
// import { PasswordOutcome } from '../shared/keytar-strategy';
import Console from '../utils/console';

const DEBUG = true;
const CONSOLE = new Console('[GithubTabContainer]', { enabled: DEBUG });

type GithubTabContainerProps = GithubTabItemViewProps;

interface GithubTabContainerData {
  workingDirectory: string;
  allRemotes: RemoteSet;
  branches: BranchSet;
  selectedRemoteName: string;
  aheadCount: number;
  pushInProgress: boolean;
}

interface GithubTabContainerDerivedData
  extends Omit<
    GithubTabContainerData,
    'selectedRemoteName' | 'contextLocked' | 'setContextLock'
  > {
  endpoint: Endpoint;
  githubRemotes: RemoteSet;
  currentBranch: AbstractBranch;
  currentRemote: AbstractRemote;
  manyRemotesAvailable: boolean;
}

const DEFAULT_DERIVED_DATA: GithubTabContainerDerivedData = {
  endpoint: DOTCOM,
  allRemotes: new RemoteSet(),
  githubRemotes: new RemoteSet(),
  currentRemote: NULL_REMOTE,
  branches: new BranchSet(),
  currentBranch: NULL_BRANCH,
  aheadCount: 0,
  manyRemotesAvailable: false,
  pushInProgress: false,
  workingDirectory: ''
};

export default function GithubTabContainer(props: GithubTabContainerProps) {
  CONSOLE.log('Props:', props);
  const [lastRepository, setLastRepository] = createSignal<
    Repository | undefined
  >();
  let remoteOperationObserver: OperationStateObserver | undefined = undefined;
  let refresher = new Refresher();
  let observerSub = new Disposable();

  createEffect(
    on(
      () => props.repository,
      (currentRepo) => {
        if (currentRepo !== lastRepository()) {
          remoteOperationObserver?.dispose();
          observerSub.dispose();

          remoteOperationObserver = new OperationStateObserver(
            props.repository,
            PUSH,
            PULL,
            FETCH
          );
          observerSub = remoteOperationObserver.onDidComplete(() =>
            refresher.trigger()
          );
          setLastRepository(props.repository);
        }
      }
    )
  );

  onCleanup(() => {
    observerSub.dispose();
    remoteOperationObserver?.dispose();
    refresher.dispose();
  });

  const fetchRepositoryData = (repository: Repository) => {
    return pProps({
      workingDirectory: repository.getWorkingDirectoryPath()!,
      allRemotes: repository.getRemotes(),
      branches: repository.getBranches(),
      selectedRemoteName: repository
        .getConfig('atomGithub.currentRemote')
        .then((value) => value ?? ''),
      aheadCount: repository
        .getBranches()
        .then((branches) => branches.getHeadBranch())
        .then((currentBranch) =>
          repository.getAheadCount(currentBranch.getName())
        ),
      pushInProgress: repository.getOperationStates().isPushInProgress()
    });
  };

  const didUpdate = () => {
    setRepoData(observer.getActiveModelData());
  };

  const [repoData, setRepoData] = createSignal<GithubTabContainerData | null>(
    null
  );

  const observer = new ModelObserver<Repository, GithubTabContainerData>({
    fetchData: fetchRepositoryData,
    didUpdate
  });
  createEffect(() => observer.setActiveModel(props.repository));

  const [token, setToken] = createSignal<Token | null>(null);

  createEffect(() => {
    CONSOLE.log('TOKEN changed to', token());
  });

  const fetchToken = (loginModel: GithubLoginModel) => {
    return loginModel.getToken(endpoint().getLoginAccount());
  };

  const didUpdateToken = (_: GithubLoginModel | null, newData: Token | null) =>
    setToken(newData);

  const tokenObserver = new ModelObserver<GithubLoginModel, Token>({
    fetchData: fetchToken,
    didUpdate: didUpdateToken
  });
  createEffect(() => tokenObserver.setActiveModel(props.loginModel));

  const endpoint = () => derivedRepoData().endpoint;

  let derivedRepoData = () => {
    let endpoint = DOTCOM;
    let data = repoData();
    if (data === null) return DEFAULT_DERIVED_DATA;

    let githubRemotes = data.allRemotes.filter((remote) =>
      remote.isGithubRepo()
    );
    let currentBranch = data.branches.getHeadBranch();
    let currentRemote = githubRemotes.withName(data.selectedRemoteName);
    let manyRemotesAvailable = false;
    if (!currentRemote.isPresent() && githubRemotes.size() === 1) {
      currentRemote = Array.from(githubRemotes)[0];
    } else if (!currentRemote.isPresent() && githubRemotes.size() > 1) {
      manyRemotesAvailable = true;
    }

    return {
      ...data,
      githubRemotes,
      currentBranch,
      currentRemote,
      manyRemotesAvailable,
      endpoint
    };
  };

  return (
    <Switch>
      <Match when={!repoData()}>
        <GitHubTabController
          {...props}
          {...DEFAULT_DERIVED_DATA}
          refresher={refresher}
          isLoading={true}
          token={token() ?? undefined}
        />
      </Match>
      <Match when={!props.repository.isPresent()}>
        <GitHubTabController
          {...props}
          {...DEFAULT_DERIVED_DATA}
          refresher={refresher}
          isLoading={false}
          token={token() ?? undefined}
        />
      </Match>
      <Match when={true}>
        <GitHubTabController
          {...props}
          {...derivedRepoData()}
          refresher={refresher}
          isLoading={false}
          token={token() ?? undefined}
        />
      </Match>
    </Switch>
  );
}
