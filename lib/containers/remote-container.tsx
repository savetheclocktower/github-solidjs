import { UseQueryOptions, useQuery } from '@tanstack/solid-query';
import { Workspace } from 'atom';
import { Accessor, Match, Switch, createEffect } from 'solid-js';

import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import { Token } from '../models/github-login-model';
import Refresher from '../models/refresher';
import { AbstractRemote } from '../models/remote';
import RemoteSet from '../models/remote-set';

import RemoteController from '../controllers/remote-controller';

import { graphql } from '../graphql/index';
import {
  gqlQuery,
  useGithubClient,
  useGithubClientToken
} from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
import Console from '../utils/console';
import LoadingView from '../views/loading-view';
import QueryErrorView, { QueryError } from '../views/query-error-view';

const DEBUG = true;
const CONSOLE = new Console('[RemoteContainer]', { enabled: DEBUG });

const QUERY = graphql(`
  query remoteContainerQuery($owner: String!, $name: String!) {
    repository(owner: $owner, name: $name) {
      id
      defaultBranchRef {
        prefix
        name
      }
    }
  }
`);

interface QueryParams {
  owner: string;
  name: string;
}

interface QueryData {
  repository: GithubRepository;
}

function useRemoteContainerQuery(
  variables: Accessor<QueryParams | null>,
  queryOptions: Accessor<Partial<UseQueryOptions<QueryData>>> = () => ({})
) {
  const client = useGithubClient();
  const token = useGithubClientToken();

  return useQuery<QueryData>(() => {
    let vars = variables();
    let enabled = vars !== null && typeof token() === 'string';
    CONSOLE.log('In useRemoteContainerQuery with variables:', vars);
    return {
      queryKey: KEYS.remoteContainer(vars?.owner ?? '', vars?.name ?? ''),
      async queryFn() {
        return await gqlQuery<QueryData, QueryParams>(client(), QUERY, vars!);
      },
      enabled,
      ...queryOptions()
    };
  });
}

export type GithubRepository = {
  id: string;
  defaultBranchRef: { prefix: string; name: string };
};

export interface RemoteContainerProps {
  // Connection
  endpoint: Endpoint;
  token: Token;

  // Repository attributes
  refresher: Refresher;
  pushInProgress: boolean;
  workingDirectory?: string;
  workspace: Workspace;
  remote: AbstractRemote;
  remotes: RemoteSet;
  branches: BranchSet;
  aheadCount?: number;

  // Action methods
  handleLogin(token: Token): void;
  handleLogout(): unknown;
  onPushBranch(): unknown;
}

export default function RemoteContainer(props: RemoteContainerProps) {
  let validToken = () => {
    return typeof props.token === 'string' ? props.token : null;
  };

  return (
    <Switch>
      <Match when={!!validToken()}>
        <RemoteContainerWithValidToken
          {...(props as RemoteContainerProps & { token: string })}
        />
      </Match>
    </Switch>
  );
}

function RemoteContainerWithValidToken(
  props: RemoteContainerProps & { token: string }
) {
  let variables = () => {
    let owner = props.remote.getOwner();
    let name = props.remote.getRepo();
    if (!owner || !name) return null;
    return { owner, name };
  };

  const $query = useRemoteContainerQuery(variables);

  createEffect(() => {
    console.log('[RemoteContainer] Tanstack query data is now:', $query.data);
  });

  return (
    <Switch>
      <Match when={$query.isError}>
        <QueryErrorView
          error={$query.error! as QueryError}
          login={props.handleLogin}
          logout={props.handleLogout}
          retry={$query.refetch}
        />
      </Match>
      <Match when={$query.isLoading}>
        <LoadingView />
      </Match>
      <Match when={!!$query.data}>
        <RemoteController
          endpoint={props.endpoint}
          token={props.token}
          repository={$query.data!.repository}
          workingDirectory={props.workingDirectory}
          workspace={props.workspace}
          remote={props.remote}
          remotes={props.remotes}
          branches={props.branches}
          aheadCount={props.aheadCount}
          pushInProgress={props.pushInProgress}
          onPushBranch={props.onPushBranch}
        />
      </Match>
    </Switch>
  );
}
