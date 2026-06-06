import { shell } from 'electron';
import { Match, Switch } from 'solid-js';

import { AbstractBranch } from '../models/branch';
import { AbstractRemote } from '../models/remote';

import {
  GithubRepository,
  RemoteContainerProps
} from '../containers/remote-container';

import Console from '../utils/console';
import LoadingView from '../views/loading-view';

import IssueishSearchesController from './issueish-searches-controller';

const DEBUG = true;
const CONSOLE = new Console('[RemoteController]', { enabled: DEBUG });

type RemoteControllerProps = Omit<
  RemoteContainerProps,
  'refresher' | 'handleLogin' | 'handleLogout'
> & {
  repository: GithubRepository;
};

export default function RemoteController(props: RemoteControllerProps) {
  CONSOLE.log('Props:', { ...props });
  const onCreatePr = async () => {
    let currentBranch = props.branches.getHeadBranch();
    let upstream = currentBranch.getUpstream();
    if (!upstream.isPresent() || (props.aheadCount ?? 0) > 0) {
      await props.onPushBranch();
    }

    await shell.openExternal(urlForCreatedPr(props.remote, currentBranch));
  };

  return (
    <Switch>
      <Match when={typeof props.token === 'string'}>
        <IssueishSearchesController
          endpoint={props.endpoint}
          token={props.token as string}
          workingDirectory={props.workingDirectory}
          repository={props.repository}
          workspace={props.workspace}
          remote={props.remote}
          remotes={props.remotes}
          branches={props.branches}
          aheadCount={props.aheadCount}
          pushInProgress={props.pushInProgress}
          onCreatePr={onCreatePr}
        />
      </Match>
      <Match when={true}>
        <LoadingView />
      </Match>
    </Switch>
  );
}

function urlForCreatedPr(
  remote: AbstractRemote,
  currentBranch: AbstractBranch
) {
  let owner = remote.getOwner();
  let repo = remote.getRepo();
  let name = currentBranch.getName();

  return `https://github.com/${owner}/${repo}/compare/${encodeURIComponent(
    name
  )}?expand=1`;
}
