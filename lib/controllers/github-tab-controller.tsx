import { Disposable, Workspace } from 'atom';
import { createEffect, Match, Switch } from 'solid-js';

import { AbstractBranch } from '../models/branch';
import BranchSet from '../models/branch-set';
import GithubLoginModel, { Token } from '../models/github-login-model';
import Refresher from '../models/refresher';
import { AbstractRemote } from '../models/remote';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';
import { DidChangeContextEvent } from '../models/workdir-context-pool';

import { GithubClientProvider } from '../hooks/use-github-client';
import Console from '../utils/console';
import GitHubTabView from '../views/github-tab-view';
import LoadingView from '../views/loading-view';

const DEBUG = true;
const CONSOLE = new Console('[GitHubTabController]', { enabled: DEBUG });

interface GitHubTabControllerProps {
  workspace: Workspace;
  refresher: Refresher;
  loginModel: GithubLoginModel;
  token?: Token;

  workingDirectory: string;
  repository: Repository;
  allRemotes: RemoteSet;
  githubRemotes: RemoteSet;
  currentRemote: AbstractRemote;
  branches: BranchSet;
  currentBranch: AbstractBranch;
  aheadCount: number;
  manyRemotesAvailable: boolean;
  pushInProgress: boolean;
  isLoading: boolean;
  currentWorkDir?: string;

  changeWorkingDirectory(workDir: string): Promise<void>;
  setContextLock(
    workDir: string,
    lock: boolean | null | undefined
  ): Promise<void>;
  contextLocked: boolean;
  onDidChangeWorkDirs(
    callback: (event: DidChangeContextEvent) => unknown
  ): Disposable;
  getCurrentWorkDirs(): Iterable<string>;
  openCreateDialog(): unknown;
  openPublishDialog(repository: Repository): unknown;
  openCloneDialog(): unknown;
  openGitTab(): unknown;
}

export default function GitHubTabController(props: GitHubTabControllerProps) {
  CONSOLE.log('Props:', props);
  const currentEndpoint = () => props.currentRemote.getEndpointOrDotcom();

  const handleLogout = () => {
    props.loginModel.removeToken(currentEndpoint().getLoginAccount());
  };

  const handleLogin = (token: Token) => {
    if (typeof token !== 'string') return;
    props.loginModel.setToken(currentEndpoint().getLoginAccount(), token);
  };

  const handlePushBranch = (
    currentBranch: AbstractBranch,
    targetRemote: AbstractRemote
  ) => {
    return props.repository.push(currentBranch.getName(), {
      remote: targetRemote,
      setUpstream: true
    });
  };

  const handleRemoteSelect = (event: Event, remote: AbstractRemote) => {
    event.preventDefault();
    return props.repository.setConfig(
      'atomGithub.currentRemote',
      remote.getName()
    );
  };

  const handleTokenRetry = () => props.loginModel.didUpdate();

  const openBoundPublishDialog = () =>
    props.openPublishDialog(props.repository);

  createEffect(() => {
    CONSOLE.log('props.token is now:', props.token);
  });

  return (
    <Switch fallback={<LoadingView />}>
      <Match when={typeof props.token === 'string'}>
        <GithubClientProvider token={props.token as string}>
          <GitHubTabView
            // Connection
            endpoint={currentEndpoint()}
            token={props.token as string}
            workspace={props.workspace}
            refresher={props.refresher}
            workingDirectory={props.workingDirectory || props.currentWorkDir}
            contextLocked={props.contextLocked}
            repository={props.repository}
            branches={props.branches}
            currentBranch={props.currentBranch}
            remotes={props.githubRemotes}
            currentRemote={props.currentRemote}
            manyRemotesAvailable={props.manyRemotesAvailable}
            aheadCount={props.aheadCount}
            pushInProgress={props.pushInProgress}
            isLoading={props.isLoading}
            handleLogin={handleLogin}
            handleLogout={handleLogout}
            handleTokenRetry={handleTokenRetry}
            handlePushBranch={handlePushBranch}
            handleRemoteSelect={handleRemoteSelect}
            changeWorkingDirectory={props.changeWorkingDirectory}
            setContextLock={props.setContextLock}
            getCurrentWorkDirs={props.getCurrentWorkDirs}
            onDidChangeWorkDirs={props.onDidChangeWorkDirs}
            openCreateDialog={props.openCreateDialog}
            openBoundPublishDialog={openBoundPublishDialog}
            openCloneDialog={props.openCloneDialog}
            openGitTab={props.openGitTab}
          />
        </GithubClientProvider>
      </Match>
    </Switch>
  );
}
