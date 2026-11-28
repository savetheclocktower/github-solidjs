import { Disposable } from 'atom';
import { Match, Switch } from 'solid-js';

import { AbstractBranch } from '../models/branch';
import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import { Token } from '../models/github-login-model';
import Refresher from '../models/refresher';
import { AbstractRemote } from '../models/remote';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';
import { DidChangeContextEvent } from '../models/workdir-context-pool';

import GithubTabHeaderContainer from '../containers/github-tab-header-container';
import RemoteContainer from '../containers/remote-container';

import { useModelValue } from '../hooks/use-model-value';
import { INSUFFICIENT, UNAUTHENTICATED } from '../shared/keytar-strategy';
import Console from '../utils/console';

import GitHubBlankNoLocal from './github-blank-nolocal';
import GitHubBlankNoRemote from './github-blank-noremote';
import GitHubBlankUninitialized from './github-blank-uninitialized';
import GithubLoginView from './github-login-view';
import LoadingView from './loading-view';
import QueryErrorView from './query-error-view';
import RemoteSelectorView from './remote-selector-view';

const DEBUG = false;
const CONSOLE = new Console('[GitHubTabView]', { enabled: DEBUG });

interface GitHubTabViewProps {
  refresher: Refresher;

  // Connection
  endpoint: Endpoint;
  /** Null while it's still being read from the keychain. */
  token: Token | null;

  // Workspace
  workingDirectory?: string;
  getCurrentWorkDirs(): Iterable<string>;
  changeWorkingDirectory(workDir: string): Promise<void>;
  setContextLock: (
    workDir: string,
    lock: boolean | null | undefined
  ) => Promise<void>;
  contextLocked: boolean;
  repository: Repository;

  // Remotes
  remotes: RemoteSet;
  currentRemote: AbstractRemote;
  manyRemotesAvailable: boolean;
  isLoading: boolean;
  branches: BranchSet;
  currentBranch: AbstractBranch;
  aheadCount?: number;
  pushInProgress: boolean;

  // Event handlers
  handleLogin(token: Token): void;
  handleLogout(): unknown;
  handleTokenRetry(): unknown;
  handleWorkDirSelect?(): unknown;
  handlePushBranch(branch: AbstractBranch, remote: AbstractRemote): unknown;
  handleRemoteSelect(event: Event, remote: AbstractRemote): Promise<unknown>;
  onDidChangeWorkDirs(
    callback: (event: DidChangeContextEvent) => unknown
  ): Disposable;
  openCreateDialog(): unknown;
  openBoundPublishDialog(): unknown;
  openCloneDialog(): unknown;
  openGitTab(): unknown;
}

export default function GitHubTabView(props: GitHubTabViewProps) {
  CONSOLE.log('Props:', props);
  let refRoot: HTMLDivElement | undefined;

  const onPushBranch = () => {
    props.handlePushBranch(props.currentBranch, props.currentRemote);
  };

  const repositoryState = useModelValue(
    () => props.repository,
    (repo) => ({
      absent: repo.isAbsent() || repo.isAbsentGuess(),
      empty: repo.isEmpty()
    }),
    (repo, onChange) => repo.onDidChangeState(onChange)
  );

  return (
    <div class="github-GitHub" ref={refRoot}>
      <GithubTabHeaderContainer
        endpoint={props.endpoint}
        token={props.token}
        currentWorkDir={props.workingDirectory}
        contextLocked={props.contextLocked}
        changeWorkingDirectory={props.changeWorkingDirectory}
        setContextLock={props.setContextLock}
        getCurrentWorkDirs={props.getCurrentWorkDirs}
        onDidChangeWorkDirs={props.onDidChangeWorkDirs}
      />
      <div class="github-GitHub-content">
        <Switch>
          <Match when={props.token === null}>
            <LoadingView />
          </Match>
          <Match when={props.token === UNAUTHENTICATED}>
            <GithubLoginView onLogin={props.handleLogin} />
          </Match>
          <Match when={props.token === INSUFFICIENT}>
            <GithubLoginView
              onLogin={props.handleLogin}
              tokenStatus={INSUFFICIENT}
            >
              <p>
                Your token no longer has sufficient authorizations. Please
                re-authenticate and generate a new one.
              </p>
            </GithubLoginView>
          </Match>
          <Match when={props.token instanceof Error}>
            <QueryErrorView
              error={props.token as Error}
              login={props.handleLogin}
              retry={props.handleTokenRetry}
              logout={props.handleLogout}
            />
          </Match>
          <Match when={props.isLoading}>
            <LoadingView />
          </Match>
          <Match when={repositoryState().absent}>
            <GitHubBlankNoLocal
              openCreateDialog={props.openCreateDialog}
              openCloneDialog={props.openCloneDialog}
            />
          </Match>
          <Match when={repositoryState().empty}>
            <GitHubBlankUninitialized
              openBoundPublishDialog={props.openBoundPublishDialog}
              openGitTab={props.openGitTab}
            />
          </Match>
          <Match when={props.currentRemote.isPresent()}>
            <RemoteContainer
              endpoint={props.currentRemote.getEndpoint()!}
              // Never null here: the first branch above handles that.
              token={props.token!}
              refresher={props.refresher}
              pushInProgress={props.pushInProgress}
              workingDirectory={props.workingDirectory}
              remote={props.currentRemote}
              remotes={props.remotes}
              branches={props.branches}
              aheadCount={props.aheadCount}
              handleLogin={props.handleLogin}
              handleLogout={props.handleLogout}
              onPushBranch={onPushBranch}
            />
          </Match>
          <Match when={props.manyRemotesAvailable}>
            <RemoteSelectorView
              remotes={props.remotes}
              currentBranch={props.currentBranch}
              selectRemote={props.handleRemoteSelect}
            />
          </Match>
          <Match when={true}>
            <GitHubBlankNoRemote
              openBoundPublishDialog={props.openBoundPublishDialog}
            />
          </Match>
        </Switch>
      </div>
    </div>
  );
}
