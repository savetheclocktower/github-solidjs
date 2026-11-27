import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery
} from '@tanstack/solid-query';
import { Match, Switch } from 'solid-js';

import { getEndpoint } from '../models/endpoint';
import GithubLoginModel from '../models/github-login-model';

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
import { useModelResource } from '../hooks/use-model-value';
import { KEYS } from '../queries/keys';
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
  const fetchToken = (loginModel: GithubLoginModel) => {
    return loginModel.getToken(DOTCOM.getLoginAccount());
  };
  const [token] = useModelResource(() => props.loginModel, fetchToken);

  // As in the original: the dialog shows while loading, and when there's no
  // usable token, it shows (with an error) rather than staying invisible.
  return (
    <Switch
      fallback={
        <CreateDialogController user={null} isLoading={true} {...props} />
      }
    >
      <Match when={typeof token() === 'string'}>
        <GithubClientProvider token={token() as string}>
          <CreateDialogContainerWithValidToken {...props} />
        </GithubClientProvider>
      </Match>
      <Match when={token() !== undefined}>
        <CreateDialogController
          user={null}
          error={new GitError('You need to log in to GitHub first.', {})}
          isLoading={false}
          {...props}
        />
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
    <Switch
      fallback={
        <CreateDialogController user={null} isLoading={true} {...props} />
      }
    >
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
