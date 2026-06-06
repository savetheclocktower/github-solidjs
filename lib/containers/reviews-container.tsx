import {
  Repository as GithubRepository,
  PullRequest
} from '@octokit/graphql-schema';
import { GraphQLClientQuery, gql } from '@solid-primitives/graphql';
import { UseQueryOptions, useQuery } from '@tanstack/solid-query';
import { CommandRegistry, Config, TooltipManager, Workspace } from 'atom';
import pProps from 'p-props';
import {
  Accessor,
  For,
  Match,
  Switch,
  createEffect,
  createResource,
  createSignal,
  on
} from 'solid-js';

import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import GithubLoginModel, { Token } from '../models/github-login-model';
import ModelObserver from '../models/model-observer';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';

import ReviewsController, {
  REVIEWS_CONTROLLER_PULL_REQUEST,
  REVIEWS_CONTROLLER_REPOSITORY,
  REVIEWS_CONTROLLER_VIEWER
} from '../controllers/reviews-controller';

import { ResultOf, VariablesOf, graphql } from '../graphql/index';
import { PAGE_SIZE } from '../helpers';
import {
  GithubClientProvider,
  gqlQuery,
  useGithubClient,
  useGithubClientToken
} from '../hooks/use-github-client';
import { useGithubLogin } from '../hooks/use-github-login';
import { KEYS } from '../queries/keys';
import { INSUFFICIENT, UNAUTHENTICATED } from '../shared/keytar-strategy';
import ErrorView from '../views/error-view';
import GithubLoginView from '../views/github-login-view';
import LoadingView from '../views/loading-view';
import ObserveModel from '../views/observe-model';
import QueryErrorView, { QueryError } from '../views/query-error-view';

import AggregatedReviewsContainer, {
  AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST
} from './aggregated-reviews-container';
import CommentPositioningContainer from './comment-positioning-container';
// import CommentPositioningContainer from './comment-positioning-container';
import PullRequestPatchContainer, {
  PullRequestPatchFetcher
} from './pr-patch-container';

interface ReviewsContainerProps {
  // Connection
  endpoint: Endpoint;

  // Pull request selection criteria
  owner: string;
  repo: string;
  number: number;
  workdir: string;

  // Package models
  repository: Repository;
  loginModel: GithubLoginModel;
  workdirContextPool: WorkdirContextPool;
  initThreadID?: string;

  // Atom environment
  workspace: Workspace;
  config: Config;
  commands: CommandRegistry;
  tooltips: TooltipManager;
  confirm: typeof atom.confirm;

  // Action methods
}

export interface ReviewsContainerRepositoryData {
  branches: BranchSet;
  remotes: RemoteSet;
  isAbsent: boolean;
  isLoading: boolean;
  isPresent: boolean;
  isMerging: boolean;
  isRebasing: boolean;
}

export type ReviewsContainerQueryParams = VariablesOf<typeof QUERY>;
export type ReviewsContainerQueryResult = ResultOf<typeof QUERY>;

const QUERY = graphql(
  `
    query reviewsContainerQuery(
      $repoOwner: String!
      $repoName: String!
      $prNumber: Int!
      $reviewCount: Int!
      $reviewCursor: String
      $threadCount: Int!
      $threadCursor: String
      $commentCount: Int!
      $commentCursor: String
    ) {
      repository(owner: $repoOwner, name: $repoName) {
        ...reviewsController_repository
        pullRequest(number: $prNumber) {
          id
          headRefOid
          ...aggregatedReviewsContainer_pullRequest
          ...reviewsController_pullRequest
        }
      }

      viewer {
        ...reviewsController_viewer
      }
    }
  `,
  [
    REVIEWS_CONTROLLER_REPOSITORY,
    REVIEWS_CONTROLLER_PULL_REQUEST,
    REVIEWS_CONTROLLER_VIEWER,
    AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST
  ]
);

function useReviewsContainerQuery(
  {
    owner,
    repo,
    number
  }: {
    owner: string;
    repo: string;
    number: number;
  },
  queryOptions: Accessor<
    Partial<UseQueryOptions<ReviewsContainerQueryResult>>
  > = () => ({})
) {
  const params = () => ({
    repoOwner: owner,
    repoName: repo,
    prNumber: number,
    reviewCount: PAGE_SIZE,
    threadCount: PAGE_SIZE,
    commentCount: PAGE_SIZE
  });

  const client = useGithubClient();

  return useQuery<ReviewsContainerQueryResult>(() => ({
    queryKey: KEYS.reviewsContainerQuery(owner, repo, number),
    async queryFn() {
      return await gqlQuery<
        ReviewsContainerQueryResult,
        ReviewsContainerQueryParams
      >(client(), QUERY, params());
    },
    ...queryOptions()
  }));
}

export default function ReviewsContainer(props: ReviewsContainerProps) {
  const fetchToken = (loginModel: GithubLoginModel) =>
    loginModel.getToken(props.endpoint.getLoginAccount());
  const [token, { isValid: tokenIsValid, refetch }] = useGithubLogin(
    () => props.loginModel,
    fetchToken
  );

  const handleLogin = (validToken: string) => {
    props.loginModel.setToken(props.endpoint.getLoginAccount(), validToken);
  };

  const handleLogout = () => {
    props.loginModel.removeToken(props.endpoint.getLoginAccount());
  };

  return (
    <Switch>
      <Match when={token() === null}>
        <LoadingView />
      </Match>
      <Match when={token() instanceof Error}>
        <QueryErrorView
          error={token() as QueryError}
          retry={refetch}
          login={handleLogin}
          logout={handleLogout}
        />
      </Match>
      <Match when={token() === UNAUTHENTICATED}>
        <GithubLoginView onLogin={handleLogin} />
      </Match>
      <Match when={token() === INSUFFICIENT}>
        <GithubLoginView onLogin={handleLogin}>
          <p>
            Your token no longer has sufficient authorizations. Please
            re-authenticate and generate a new one.
          </p>
        </GithubLoginView>
      </Match>
      <Match when={!tokenIsValid}>
        <p>
          Your token is longer valid for unknown reasons. Please re-authenticate
          and generate a new one
        </p>
      </Match>
      <Match when={!!token()}>
        <GithubClientProvider token={token() as string}>
          <ReviewsContainerWithValidToken
            {...props}
            handleLogin={handleLogin}
            handleLogout={handleLogout}
          />
        </GithubClientProvider>
      </Match>
    </Switch>
  );
}

function ReviewsContainerWithValidToken(
  props: ReviewsContainerProps & {
    handleLogin(validToken: string): void;
    handleLogout(): void;
  }
) {
  const token = useGithubClientToken();

  const patchFetcher = new PullRequestPatchFetcher({
    owner: props.owner,
    repo: props.repo,
    number: props.number,
    endpoint: props.endpoint,
    token: token(),
    largeDiffThreshold: Infinity
  });

  createEffect(
    on(token, (currentToken) => {
      if (currentToken !== patchFetcher.token) {
        patchFetcher.setNewToken(currentToken);
      }
    })
  );

  let [patch, { refetch: refetchPatch }] = createResource(() =>
    patchFetcher.fetch()
  );

  const fetchRepositoryData = (repository: Repository) => {
    return pProps({
      branches: repository.getBranches(),
      remotes: repository.getRemotes(),
      isAbsent: repository.isAbsent(),
      isLoading: repository.isLoading(),
      isPresent: repository.isPresent(),
      isMerging: repository.isMerging(),
      isRebasing: repository.isRebasing()
    });
  };

  const [repoData, setRepoData] =
    createSignal<ReviewsContainerRepositoryData | null>(null);
  const modelObserver = new ModelObserver<
    Repository,
    ReviewsContainerRepositoryData
  >({
    fetchData: fetchRepositoryData,
    didUpdate(_, data) {
      setRepoData(data);
    }
  });
  modelObserver.setActiveModel(props.repository);

  const $query = useReviewsContainerQuery({
    owner: props.owner,
    repo: props.repo,
    number: props.number
  });

  const refetchData = () => void $query.refetch();
  const data = () => $query.data;

  return (
    <Switch>
      <Match when={!patch() || $query.isLoading}>
        <LoadingView />
      </Match>
      <Match when={patch.error}>
        <QueryErrorView
          error={patch.error}
          retry={refetchPatch}
          login={props.handleLogin}
          logout={props.handleLogout}
        />
      </Match>
      <Match when={$query.isError}>
        <QueryErrorView
          error={$query.error! as QueryError} // TODO
          retry={refetchData}
          login={props.handleLogin}
          logout={props.handleLogout}
        />
      </Match>
      <Match when={$query.isSuccess}>
        <AggregatedReviewsContainer
          prId={data()!.repository?.pullRequest?.id!}
          pullRequest={data()!.repository?.pullRequest!}
        >
          {({ errors, summaries, commentThreads }) => {
            let aggregationResult = { summaries, commentThreads };
            return (
              <Switch>
                <Match when={(errors?.length ?? 0) > 0}>
                  <For each={errors}>
                    {(err) => (
                      <ErrorView
                        title="Pagination error"
                        descriptions={[err.stack ?? '']}
                      />
                    )}
                  </For>
                </Match>

                <Match when={!!patch()}>
                  <CommentPositioningContainer
                    multiFilePatch={patch()!}
                    prCommitSha={data()!.repository?.pullRequest?.headRefOid!}
                    localRepository={props.repository}
                    {...aggregationResult}
                  >
                    {(commentTranslations) => {
                      return (
                        <ReviewsController
                          {...props}
                          {...aggregationResult}
                          commentTranslations={commentTranslations ?? undefined}
                          localRepository={props.repository}
                          multiFilePatch={patch()!}
                          repository={data()!.repository!}
                          pullRequest={data()!.repository?.pullRequest!}
                          viewer={data()!.viewer}
                          refetch={refetchData}
                          {...repoData()!}
                        />
                      );
                    }}
                  </CommentPositioningContainer>
                </Match>
              </Switch>
            );
          }}
        </AggregatedReviewsContainer>
      </Match>
    </Switch>
  );
}
