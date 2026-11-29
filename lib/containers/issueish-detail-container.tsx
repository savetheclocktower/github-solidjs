import { queryOptions, useQuery, useQueryClient } from '@tanstack/solid-query';
import { Disposable, TextEditor } from 'atom';
import pProps from 'p-props';
import {
  Accessor,
  createMemo,
  Match,
  Show,
  Switch
} from 'solid-js';

import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import GithubLoginModel, { Token } from '../models/github-login-model';
import RemoteSet from '../models/remote-set';
import LocalRepository from '../models/repository';

import IssueishDetailController, {
  ISSUEISH_DETAIL_CONTROLLER_REPOSITORY
} from '../controllers/issueish-detail-controller';

import { graphql, ResultOf, VariablesOf } from '../graphql/index';
import {
  CHECK_RUN_PAGE_SIZE,
  CHECK_SUITE_PAGE_SIZE,
  PAGE_SIZE
} from '../helpers';
import {
  GithubClientProvider,
  gqlQuery,
  useGithubClientWithToken
} from '../hooks/use-github-client';
import { useGithubLogin } from '../hooks/use-github-login';
import { useModelResource } from '../hooks/use-model-value';
import { OpenFilesTabEvent, SubTab } from '../items/issueish-detail-item';
import { KEYS } from '../queries/keys';
import { INSUFFICIENT, UNAUTHENTICATED } from '../shared/keytar-strategy';
import { RefCallback } from '../utils/types';
import ErrorView from '../views/error-view';
import GithubLoginView from '../views/github-login-view';
import LoadingView from '../views/loading-view';
// import GithubLoginView from '../views/github-login-view';
// import LoadingView from '../views/loading-view';
import { ItemType } from '../views/multi-file-patch-view';
import QueryErrorView from '../views/query-error-view';

import {
  AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST,
  type AggregatedReviews,
  useAggregatedReviews
} from './aggregated-reviews-container';

const QUERY = graphql(
  `
    query issueishDetailContainerQuery(
      $repoOwner: String!
      $repoName: String!
      $issueishNumber: Int!
      $timelineCount: Int!
      $timelineCursor: String
      $commitCount: Int!
      $commitCursor: String
      $reviewCount: Int!
      $reviewCursor: String
      $threadCount: Int!
      $threadCursor: String
      $commentCount: Int!
      $commentCursor: String
      $checkSuiteCount: Int!
      $checkSuiteCursor: String
      $checkRunCount: Int!
      $checkRunCursor: String
    ) {
      repository(owner: $repoOwner, name: $repoName) {
        issueish: issueOrPullRequest(number: $issueishNumber) {
          __typename
          ... on PullRequest {
            id
            url
            ...aggregatedReviewsContainer_pullRequest
          }
        }

        ...issueishDetailController_repository
      }
    }
  `,
  [
    AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST,
    ISSUEISH_DETAIL_CONTROLLER_REPOSITORY
  ]
);

export type QueryResult = ResultOf<typeof QUERY>;
export type QueryParams = VariablesOf<typeof QUERY>;

interface IssueishDetailContainerProps {
  // Connection
  endpoint: Endpoint;

  // Issueish selection criteria
  owner: string;
  repo: string;
  issueishNumber: number;

  // For opening files-changed tab
  initChangedFilePath?: string;
  initChangedFilePosition?: number;
  selectedTab: SubTab;
  onTabSelected(newSubTab: SubTab): unknown;
  onOpenFilesTab(callback: (event: OpenFilesTabEvent) => unknown): Disposable;

  // Package models
  repository: LocalRepository;
  loginModel: GithubLoginModel;

  // Action methods
  switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
  onTitleChange(newTitle: string): void;
  destroy(): void;

  // Item context
  itemType: ItemType;
  refEditor: RefCallback<TextEditor>;
}

function useIssueishDetailContainerQueryWithRefresh(
  token: Accessor<Token | null>,
  params: Accessor<{
    owner: string;
    repo: string;
    issueishNumber: number;
  }>
) {
  const client = useGithubClientWithToken(() => token() ?? UNAUTHENTICATED);
  const queryClient = useQueryClient();
  const enabled = () => typeof token() === 'string';

  const variables = () => {
    let { owner, repo, issueishNumber } = params() ?? {};
    return {
      repoOwner: owner,
      repoName: repo,
      issueishNumber,
      timelineCount: PAGE_SIZE,
      timelineCursor: null,
      commitCount: PAGE_SIZE,
      commitCursor: null,
      reviewCount: PAGE_SIZE,
      reviewCursor: null,
      threadCount: PAGE_SIZE,
      threadCursor: null,
      commentCount: PAGE_SIZE,
      commentCursor: null,
      checkSuiteCount: CHECK_SUITE_PAGE_SIZE,
      checkSuiteCursor: null,
      checkRunCount: CHECK_RUN_PAGE_SIZE,
      checkRunCursor: null
    };
  };

  const options = () =>
    queryOptions({
      queryKey: KEYS.issueishDetailContainer(params()),
      queryFn: () =>
        gqlQuery<QueryResult, QueryParams>(client(), QUERY, variables())
    });

  const $query = useQuery(() => ({ ...options(), enabled: enabled() }));

  const refresh = async () => {
    if ($query.isFetching) return;
    await queryClient.fetchQuery({ ...options(), staleTime: 0, retry: false });
    // The timeline is a separate query; refresh it alongside the details.
    void queryClient.invalidateQueries({ queryKey: KEYS.timelineAll() });
  };

  return { $query, refresh };
}

type RepoData = {
  branches: BranchSet;
  remotes: RemoteSet;
  isMerging: boolean;
  isRebasing: boolean;
  isAbsent: boolean;
  isLoading: boolean;
  isPresent: boolean;
};

const NO_REVIEWS: AggregatedReviews = {
  summaries: () => [],
  errors: () => [],
  commentThreads: () => [],
  loading: () => false,
  refetch: () => Promise.resolve()
};

export default function IssueishDetailContainer(
  props: IssueishDetailContainerProps
) {
  // Re-reads the token whenever the login model changes (e.g. on login).
  const [token, { refetch: refetchToken }] = useGithubLogin(
    () => props.loginModel,
    (loginModel) => loginModel.getToken(props.endpoint.getLoginAccount())
  );

  let tokenIsValid = () => typeof token() === 'string';

  const fetchRepoData = async (
    repository: LocalRepository
  ): Promise<RepoData> => {
    let result = await pProps({
      branches: repository.getBranches(),
      remotes: repository.getRemotes(),
      isMerging: repository.isMerging(),
      isRebasing: repository.isRebasing(),
      isAbsent: repository.isAbsent(),
      isLoading: repository.isLoading(),
      isPresent: repository.isPresent()
    });
    return result;
  };
  // Keyed on the repository too, since switching issueishes can change it.
  // Reloaded whenever the repository updates (e.g., after checking out the
  // pull request), as the original's `ObserveModel` did.
  const [repoData, { refetch: refetchRepoData }] = useModelResource(
    () => (tokenIsValid() ? props.repository : null),
    fetchRepoData
  );

  const queryVariables = () => ({
    owner: props.owner,
    repo: props.repo,
    issueishNumber: props.issueishNumber
  });

  const { $query, refresh } = useIssueishDetailContainerQueryWithRefresh(
    token,
    queryVariables
  );

  const retry = () => $query.refetch();

  const handleLogin = (token: Token) => {
    if (typeof token !== 'string') {
      throw new Error('Invalid token');
    }
    props.loginModel.setToken(props.endpoint.getLoginAccount(), token);
  };

  const handleLogout = () => {
    props.loginModel.removeToken(props.endpoint.getLoginAccount());
  };

  const pullRequest = () => {
    let issueish = $query.data?.repository?.issueish;
    if (!issueish) return null;
    if (issueish.__typename !== 'PullRequest') return null;
    return issueish;
  };

  const issue = () => {
    let issueish = $query.data?.repository?.issueish;
    if (!issueish) return null;
    if (issueish.__typename !== 'Issue') return null;
    return issueish;
  };

  const renderWithCommentResult = (
    repoData: Accessor<RepoData>,
    queryResult: Accessor<QueryResult>,
    reviews: AggregatedReviews
  ) => {
    const nonEmptyThreads = createMemo(() =>
      reviews.commentThreads().filter((each) => each.comments.length > 0)
    );
    const resolvedCount = () =>
      nonEmptyThreads().filter((each) => each.thread.isResolved).length;

    return (
      <Show
        when={reviews.errors().length === 0}
        fallback={
          <ErrorView
            title="Unable to fetch review comments"
            descriptions={reviews.errors().map((e) => e.toString())}
            retry={retry}
            logout={handleLogout}
          />
        }
      >
        <IssueishDetailController
          repository={queryResult().repository!}
          {...repoData()}
          refresh={refresh}
          isRefreshing={$query.isRefetching}
          reviewCommentsLoading={reviews.loading()}
          reviewCommentsTotalCount={nonEmptyThreads().length}
          reviewCommentsResolvedCount={resolvedCount()}
          reviewCommentThreads={nonEmptyThreads()}
          localRepository={props.repository}
          workdirPath={props.repository.getWorkingDirectoryPath() ?? undefined}
          issueishNumber={props.issueishNumber}
          onTitleChange={props.onTitleChange}
          switchToIssueish={props.switchToIssueish}
          initChangedFilePath={props.initChangedFilePath}
          initChangedFilePosition={props.initChangedFilePosition}
          selectedTab={props.selectedTab}
          onTabSelected={props.onTabSelected}
          onOpenFilesTab={props.onOpenFilesTab}
          endpoint={props.endpoint}
          itemType={props.itemType}
          destroy={props.destroy}
          refEditor={props.refEditor}
        />
      </Show>
    );
  };

  return (
    <Switch fallback={<LoadingView />}>
      <Match when={token() instanceof Error}>
        <>
          <QueryErrorView
            // We just proved this was an `Error`, so…
            error={token() as Error}
            login={handleLogin}
            logout={handleLogout}
            retry={refetchToken}
          />
        </>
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

      <Match when={typeof token() === 'string'}>
        <GithubClientProvider token={token() as string}>
          <Switch fallback={<LoadingView />}>
            <Match when={repoData.error}>
              <QueryErrorView
                error={repoData.error}
                login={handleLogin}
                logout={handleLogout}
                retry={refetchRepoData}
              />
            </Match>
            <Match when={$query.isLoadingError}>
              <QueryErrorView
                error={$query.error!}
                login={handleLogin}
                logout={handleLogout}
                retry={retry}
              />
            </Match>
            <Match when={issue()}>
              <Show when={repoData()} fallback={<LoadingView />}>
                {(data) => (
                  <Show when={$query.data}>
                    {(queryResult) =>
                      renderWithCommentResult(data, queryResult, NO_REVIEWS)
                    }
                  </Show>
                )}
              </Show>
            </Match>
            <Match when={$query.data && !issue() && !pullRequest()}>
              <div>Issue/PR #{props.issueishNumber} not found</div>
            </Match>
            <Match when={pullRequest()}>
              {(pr) => {
                const reviews = useAggregatedReviews(pr);
                return (
                  <Show when={repoData()} fallback={<LoadingView />}>
                    {(data) => (
                      <Show when={$query.data}>
                        {(queryResult) =>
                          renderWithCommentResult(data, queryResult, reviews)
                        }
                      </Show>
                    )}
                  </Show>
                );
              }}
            </Match>
          </Switch>
        </GithubClientProvider>
      </Match>
    </Switch>
  );
}

export enum LoadState {
  TOKEN_LOADING = 0,
  TOKEN_LOADED = 1,
  TOKEN_ERROR = 2,
  TOKEN_UNAUTHENTICATED = 3,
  TOKEN_INSUFFICIENT = 4,
  REPO_DATA_LOADING = 8,
  REPO_DATA_LOADED = 9,
  REPO_DATA_ERROR = 10
}
