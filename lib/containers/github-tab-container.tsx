// import { createEffect, createSignal } from 'solid-js';
// import OperationStateObserver, { PUSH, PULL, FETCH } from '../models/operation-state-observer';
import pProps from 'p-props';
import {
  createEffect,
  createResource,
  createSignal,
  Match,
  on,
  onCleanup,
  Switch
} from 'solid-js';

import { AbstractBranch, NULL_BRANCH } from '../models/branch';
import BranchSet from '../models/branch-set';
import { DOTCOM, Endpoint } from '../models/endpoint';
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

import { useModelValue } from '../hooks/use-model-value';
import type { GithubTabItemViewProps } from '../items/github-tab-item-view';
// import { PasswordOutcome } from '../shared/keytar-strategy';
import Console from '../utils/console';

const DEBUG = false;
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

interface GithubTabContainerDerivedData extends Omit<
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
  let refresher = new Refresher();

  createEffect(
    on(
      () => props.repository,
      (repository) => {
        const operations = new OperationStateObserver(
          repository,
          PUSH,
          PULL,
          FETCH
        );
        const sub = operations.onDidComplete(() => refresher.trigger());
        onCleanup(() => {
          sub.dispose();
          operations.dispose();
        });
      }
    )
  );

  onCleanup(() => {
    refresher.dispose();
  });

  // `isPresent()` isn't reactive; re-read it whenever the repository changes
  // state.
  const isPresent = useModelValue(
    () => props.repository,
    (repo) => repo.isPresent(),
    (repo, onChange) => repo.onDidChangeState(onChange)
  );

  // A loading repository's data resolves right away (as empty), so check the
  // repository itself too.
  const repoIsLoading = useModelValue(
    () => props.repository,
    (repo) => repo.isLoading(),
    (repo, onChange) => repo.onDidChangeState(onChange)
  );

  // A number that we bump when the repository updates. This triggers a data
  // refetch.
  const [repoVersion, setRepoVersion] = createSignal(0);

  createEffect(
    on(
      () => props.repository,
      (repository) => {
        const sub = repository.onDidUpdate(() => setRepoVersion((v) => v + 1));
        onCleanup(() => sub.dispose());
      }
    )
  );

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

  const [repoData] = createResource(
    () => ({ repository: props.repository, version: repoVersion() }),
    ({ repository }) => fetchRepositoryData(repository)
  );

  let derivedRepoData = () => {
    let endpoint = DOTCOM;
    let data = repoData();
    if (data == null) return DEFAULT_DERIVED_DATA;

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

  const endpoint = () => derivedRepoData().endpoint;

  const [loginVersion, setLoginVersion] = createSignal(0);
  createEffect(
    on(
      () => props.loginModel,
      (loginModel) => {
        const sub = loginModel.onDidUpdate(() => setLoginVersion((v) => v + 1));
        onCleanup(() => sub.dispose());
      }
    )
  );

  const [token] = createResource(
    () => ({ loginModel: props.loginModel, version: loginVersion() }),
    ({ loginModel }) => loginModel.getToken(endpoint().getLoginAccount())
  );

  return (
    <Switch>
      <Match when={!repoData() || repoIsLoading()}>
        <GitHubTabController
          {...props}
          {...DEFAULT_DERIVED_DATA}
          refresher={refresher}
          isLoading={true}
          token={token() ?? null}
        />
      </Match>
      <Match when={!isPresent()}>
        <GitHubTabController
          {...props}
          {...DEFAULT_DERIVED_DATA}
          refresher={refresher}
          isLoading={false}
          token={token() ?? null}
        />
      </Match>
      <Match when={true}>
        <GitHubTabController
          {...props}
          {...derivedRepoData()}
          refresher={refresher}
          isLoading={false}
          token={token() ?? null}
        />
      </Match>
    </Switch>
  );
}
