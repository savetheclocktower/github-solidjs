import { useQuery, UseQueryOptions } from '@tanstack/solid-query';
import pProps from 'p-props';
import { Accessor, For, Match, Show, Switch } from 'solid-js';

import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import GithubLoginModel from '../models/github-login-model';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';

import ReviewsController, {
  REVIEWS_CONTROLLER_PULL_REQUEST,
  REVIEWS_CONTROLLER_REPOSITORY,
  REVIEWS_CONTROLLER_VIEWER
} from '../controllers/reviews-controller';

import { graphql, ResultOf, VariablesOf } from '../graphql/index';
import { PAGE_SIZE } from '../helpers';
import { useCommentTranslations } from '../hooks/use-comment-translations';
import {
  GithubClientProvider,
  gqlQuery,
  useGithubClient
} from '../hooks/use-github-client';
import { useGithubLogin } from '../hooks/use-github-login';
import { useModelResource } from '../hooks/use-model-value';
import { KEYS } from '../queries/keys';
import { INSUFFICIENT, UNAUTHENTICATED } from '../shared/keytar-strategy';
import ErrorView from '../views/error-view';
import GithubLoginView from '../views/github-login-view';
import LoadingView from '../views/loading-view';
import QueryErrorView from '../views/query-error-view';

import {
  AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST,
  useAggregatedReviews
} from './aggregated-reviews-container';
import { FetchPatchError, usePullRequestPatch } from './pr-patch-container';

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
          url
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
  bundle: Accessor<{
    owner: string;
    repo: string;
    number: number;
  }>,
  queryOptions: Accessor<
    Partial<UseQueryOptions<ReviewsContainerQueryResult>>
  > = () => ({})
) {
  const params = () => {
    const { owner, repo, number } = bundle();
    return {
      repoOwner: owner,
      repoName: repo,
      prNumber: number,
      reviewCount: PAGE_SIZE,
      threadCount: PAGE_SIZE,
      commentCount: PAGE_SIZE
    };
  };

  const client = useGithubClient();

  return useQuery<ReviewsContainerQueryResult>(() => {
    const { owner, repo, number } = bundle();
    return {
      queryKey: KEYS.reviewsContainerQuery(owner, repo, number),
      async queryFn() {
        return await gqlQuery<
          ReviewsContainerQueryResult,
          ReviewsContainerQueryParams
        >(client(), QUERY, params());
      },
      ...queryOptions()
    };
  });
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
          // We just proved this was an `Error`, so…
          error={token() as Error}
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
      <Match when={!tokenIsValid()}>
        <p>
          Your token is no longer valid for unknown reasons. Please re-authenticate
          and generate a new one.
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
  const $patch = usePullRequestPatch(
    () => ({
      owner: props.owner,
      repo: props.repo,
      number: props.number,
      endpoint: props.endpoint
    }),
    { largeDiffThreshold: Infinity }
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

  const [repoData] = useModelResource(
    () => props.repository,
    fetchRepositoryData
  );

  const $query = useReviewsContainerQuery(() => ({
    owner: props.owner,
    repo: props.repo,
    number: props.number
  }));

  const refetchData = () => void $query.refetch();
  const data = () => $query.data;

  let isAuthError = () => {
    let err = $patch.error;
    return FetchPatchError.is(err) && err.status === 401;
  };

  return (
    <Switch>
      <Match when={$patch.isPending || $query.isLoading || !repoData()}>
        <LoadingView />
      </Match>
      <Match when={$patch.error}>
        {(error) => (
          <Show
            when={isAuthError()}
            fallback={
              <ErrorView
                title="Unable to fetch the pull request's diff"
                descriptions={[error().message]}
                retry={() => void $patch.refetch()}
              />
            }
          >
            <GithubLoginView onLogin={props.handleLogin}>
              <p>
                GitHub rejected the token while fetching the diff. Please
                re-authenticate.
              </p>
            </GithubLoginView>
          </Show>
        )}
      </Match>
      <Match when={$query.isError}>
        <QueryErrorView
          error={$query.error!}
          retry={refetchData}
          login={props.handleLogin}
          logout={props.handleLogout}
        />
      </Match>
      {/* Narrow the query result once; everything below can rely on it. */}
      <Match when={$query.isSuccess ? data()?.repository?.pullRequest : null}>
        {(pullRequest) => {
          const reviews = useAggregatedReviews(pullRequest);
          return (
            <Switch>
              <Match when={reviews.errors().length > 0}>
                <For each={reviews.errors()}>
                  {(err) => (
                    <ErrorView
                      title="Pagination error"
                      descriptions={[err.stack ?? '']}
                    />
                  )}
                </For>
              </Match>
              <Match when={$patch.data}>
                {(multiFilePatch) => {
                  const commentTranslations = useCommentTranslations({
                    localRepository: () => props.repository,
                    multiFilePatch,
                    commentThreads: reviews.commentThreads,
                    prCommitSha: () => pullRequest().headRefOid
                  });
                  return (
                    <ReviewsController
                      {...props}
                      summaries={reviews.summaries()}
                      commentThreads={reviews.commentThreads()}
                      commentTranslations={commentTranslations() ?? undefined}
                      localRepository={props.repository}
                      multiFilePatch={multiFilePatch()}
                      repository={data()!.repository!}
                      pullRequest={pullRequest()}
                      viewer={data()!.viewer}
                      // The reviews too, not just this query.
                      refetch={() =>
                        Promise.allSettled([$query.refetch(), reviews.refetch()])
                      }
                      {...repoData()!}
                    />
                  );
                }}
              </Match>
            </Switch>
          );
        }}
      </Match>
      {/* The query succeeded, but GitHub has no such repository or PR. */}
      <Match when={$query.isSuccess}>
        <ErrorView
          title="Pull request not found"
          descriptions={[
            `${props.owner}/${props.repo}#${props.number} doesn't exist, or you don't have access to it.`
          ]}
          retry={refetchData}
        />
      </Match>
    </Switch>
  );
}
