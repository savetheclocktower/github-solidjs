import { UseQueryOptions, createQuery, useQuery } from '@tanstack/solid-query';
import { Disposable } from 'atom';

import { Accessor, Match, Switch, createEffect, createMemo } from 'solid-js';

import Author, { NULL_AUTHOR } from '../models/author';
import { Endpoint } from '../models/endpoint';
import { Token } from '../models/github-login-model';

import GithubTabHeaderController from '../controllers/github-tab-header-controller';

import { graphql } from '../graphql/index';
import {
  GithubClientProvider,
  gqlQuery,
  useGithubClient,
  useGithubClientToken
} from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
import Console from '../utils/console';
// import { INSUFFICIENT, UNAUTHENTICATED } from '../shared/keytar-strategy';
import LoadingView from '../views/loading-view';

const DEBUG = true;
const CONSOLE = new Console('[GithubTabHeaderContainer]', { enabled: DEBUG });

const QUERY = graphql(`
  query githubTabHeaderContainerQuery {
    viewer {
      name
      email
      avatarUrl
      login
    }
  }
`);

interface QueryData {
  viewer: {
    email: string;
    name: string;
    avatarUrl: string;
    login: string;
  };
}

interface GithubTabHeaderContainerProps {
  // Connection
  endpoint: Endpoint;
  token?: Token;

  // Workspace
  currentWorkDir?: string;
  contextLocked: boolean;
  changeWorkingDirectory(workDir: string): Promise<void>;
  setContextLock(
    workDir: string,
    lock: boolean | null | undefined
  ): Promise<void>;
  getCurrentWorkDirs(): Iterable<string>;

  // Event handlers
  onDidChangeWorkDirs(callback: () => unknown): Disposable;
}

export function useGithubTabHeaderContainerQuery(
  queryOptions: Accessor<Partial<UseQueryOptions<QueryData>>> = () => ({})
) {
  const client = useGithubClient();
  const token = useGithubClientToken();
  CONSOLE.log(
    'useGithubTabHeaderContainerQuery using client:',
    client(),
    'with token',
    token(),
    performance.now()
  );
  return useQuery<QueryData>(() => ({
    queryKey: KEYS.githubTabHeaderContainerQuery,
    enabled: typeof token() === 'string',
    async queryFn() {
      return await gqlQuery<QueryData>(client(), QUERY, {});
    }
  }));
}

export default function GithubTabHeaderContainer(
  props: GithubTabHeaderContainerProps
) {
  const tokenIsValid = () => {
    let result = typeof props.token === 'string' && props.token.length > 0;
    if (result) {
      CONSOLE.log('We have assurance our token is valid:', props.token);
    }
    return result;
  };

  return (
    <Switch>
      <Match when={!tokenIsValid()}>
        <NoResult {...props} />
      </Match>
      <Match when={tokenIsValid()}>
        <p>Using token: {String(props.token)}</p>
        <GithubClientProvider token={props.token as string}>
          <GithubTabHeaderContainerWithValidToken
            {...(props as GithubTabHeaderContainerWithValidTokenProps)}
          />
        </GithubClientProvider>
      </Match>
    </Switch>
  );
}

function NoResult(props: GithubTabHeaderContainerProps) {
  return (
    <GithubTabHeaderController
      user={NULL_AUTHOR}
      // Workspace
      currentWorkDir={props.currentWorkDir}
      contextLocked={props.contextLocked}
      changeWorkingDirectory={props.changeWorkingDirectory}
      setContextLock={props.setContextLock}
      getCurrentWorkDirs={props.getCurrentWorkDirs}
      // Event Handlers
      onDidChangeWorkDirs={props.onDidChangeWorkDirs}
    />
  );
}

type GithubTabHeaderContainerWithValidTokenProps =
  GithubTabHeaderContainerProps & { token: string };

function GithubTabHeaderContainerWithValidToken(
  props: GithubTabHeaderContainerWithValidTokenProps
) {
  const client = useGithubClient();
  createEffect(() => CONSOLE.log('Client changed to:', client()));
  CONSOLE.log('Props:', props);
  const $query = useGithubTabHeaderContainerQuery();

  const author = createMemo(() => {
    let data = $query.data;
    CONSOLE.log('DATA:', data);
    if (!data) return NULL_AUTHOR;
    let { email, name, avatarUrl, login } = data.viewer;
    return new Author(email, name, login, null, avatarUrl);
  });

  createEffect(() => {
    CONSOLE.log('Query data is now:', $query.data);
  });

  return (
    <Switch>
      <Match when={$query.isLoading}>
        <LoadingView />
      </Match>
      <Match when={$query.isError}>
        <NoResult {...props} />
      </Match>
      <Match when={!!$query.data}>
        <GithubTabHeaderController
          user={author()}
          // Workspace
          currentWorkDir={props.currentWorkDir}
          contextLocked={props.contextLocked}
          getCurrentWorkDirs={props.getCurrentWorkDirs}
          changeWorkingDirectory={props.changeWorkingDirectory}
          setContextLock={props.setContextLock}
          // Event Handlers
          onDidChangeWorkDirs={props.onDidChangeWorkDirs}
        />
      </Match>
    </Switch>
  );
}
