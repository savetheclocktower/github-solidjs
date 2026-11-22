import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery
} from '@tanstack/solid-query';
import { CommandRegistry, Config, Workspace } from 'atom';
// @ts-ignore
import type { BaseWindow } from 'electron';
import { createSignal, Match, Switch } from 'solid-js';

// import { PAGE_SIZE } from '../views/repository-home-selection-view';
// import RelayNetworkLayerManager from '../relay-network-layer-manager';
import { getEndpoint } from '../models/endpoint';
import GithubLoginModel, { Token } from '../models/github-login-model';
import ModelObserver from '../models/model-observer';

import CreateDialogController, {
  AcceptProps
} from '../controllers/create-dialog-controller';

import { GitError } from '../git-shell-out-strategy';
import { graphql, ResultOf, VariablesOf } from '../graphql/index';
import {
  GithubClientProvider,
  gqlQuery,
  useGithubClient
} from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
// import CreateDialogController from '../controllers/create-dialog-controller';
import {
  PAGE_SIZE,
  REPOSITORY_HOME_SELECTION_VIEW_USER
} from '../views/repository-home-selection-view';

const DOTCOM = getEndpoint('github.com');

// One definition per `graphql()` document: gql.tada types a document by its
// first definition.
const CREATE_DIALOG_CONTROLLER_USER = graphql(
  `
    fragment createDialogController_user on User {
      id
      ...repositoryHomeSelectionView_user
    }
  `,
  [REPOSITORY_HOME_SELECTION_VIEW_USER]
);

const QUERY = graphql(
  `
    query createDialogContainerQuery(
      $organizationCount: Int!
      $organizationCursor: String
    ) {
      viewer {
        ...createDialogController_user
      }
    }
  `,
  [CREATE_DIALOG_CONTROLLER_USER]
);

interface CreateDialogContainerProps {
  // Model
  loginModel: GithubLoginModel;
  request: {
    identifier: 'create' | 'publish';
    getParams(): Record<string, string>;
    cancel(): unknown;
    accept(props: AcceptProps): unknown;
  };
  error?: GitError;
  inProgress: boolean;

  // Atom environment
  commands: CommandRegistry;
  config: Config;
  workspace: Workspace;
  currentWindow: BaseWindow;
}

type QueryResult = ResultOf<typeof QUERY>;
type QueryParams = VariablesOf<typeof QUERY>;

function useCreateDialogContainerQuery() {
  let baseParams = { organizationCursor: null, organizationCount: PAGE_SIZE };
  const client = useGithubClient();

  return useInfiniteQuery<
    QueryResult,
    GitError,
    InfiniteData<QueryResult>,
    QueryKey,
    QueryParams
  >(() => ({
    queryKey: KEYS.createDialogContainer,
    async queryFn({ pageParam }) {
      return await gqlQuery<QueryResult, QueryParams>(
        client(),
        QUERY,
        pageParam
      );
    },
    initialPageParam: { ...baseParams },
    getNextPageParam(lastPage) {
      let { pageInfo } = lastPage.viewer.organizations;
      if (!pageInfo.hasNextPage) return undefined;
      return {
        ...baseParams,
        organizationCursor: pageInfo.endCursor ?? null
      };
    }
  }));
}

export default function CreateDialogContainer(
  props: CreateDialogContainerProps
) {
  const [token, setToken] = createSignal<Token | null>(null);
  const fetchToken = (loginModel: GithubLoginModel) => {
    return loginModel.getToken(DOTCOM.getLoginAccount());
  };
  const didUpdateToken = (_: GithubLoginModel | null, newData: Token | null) =>
    setToken(newData);

  const tokenObserver = new ModelObserver<GithubLoginModel, Token>({
    fetchData: fetchToken,
    didUpdate: didUpdateToken
  });
  tokenObserver.setActiveModel(props.loginModel);

  return (
    <Switch>
      <Match when={typeof token() === 'string'}>
        <GithubClientProvider token={token() as string}>
          <CreateDialogContainerWithValidToken {...props} />
        </GithubClientProvider>
      </Match>
    </Switch>
  );
}

type CreateDialogContainerWithValidTokenProps = CreateDialogContainerProps;

function CreateDialogContainerWithValidToken(
  props: CreateDialogContainerWithValidTokenProps
) {
  const $query = useCreateDialogContainerQuery();

  return (
    <Switch>
      <Match when={$query.isError}>
        <CreateDialogController
          user={null}
          error={$query.error!}
          isLoading={false}
          {...props}
        />
      </Match>
      <Match when={$query.isSuccess}>
        <CreateDialogController
          user={$query.data!.pages[0].viewer}
          isLoading={false}
          {...props}
        />
      </Match>
    </Switch>
  );
}
