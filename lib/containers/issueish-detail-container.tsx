import {
  Issue,
  IssueOrPullRequest,
  PullRequest,
  PullRequestReview,
  PullRequestReviewComment,
  PullRequestReviewThread,
  Repository
} from '@octokit/graphql-schema';
import { useQuery } from '@tanstack/solid-query';
import {
  CommandRegistry,
  Config,
  Disposable,
  KeymapManager,
  TextEditor,
  TooltipManager,
  Workspace
} from 'atom';

import pProps from 'p-props';
import {
  Accessor,
  Match,
  Ref,
  Resource,
  Switch,
  createResource
} from 'solid-js';

import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import GithubLoginModel, { Token } from '../models/github-login-model';
import RemoteSet from '../models/remote-set';
import LocalRepository from '../models/repository';

import IssueishDetailController, {
  ISSUEISH_DETAIL_CONTROLLER_REPOSITORY
} from '../controllers/issueish-detail-controller';

import { RSAPullRequestReview } from '../accumulators/review-summaries-accumulator';
import {
  FragmentOf,
  ResultOf,
  VariablesOf,
  graphql,
  readFragment
} from '../graphql/index';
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
import { OpenFilesTabEvent, SubTab } from '../items/issueish-detail-item';
import { KEYS } from '../queries/keys';
// import RelayNetworkLayerManager from '../relay-network-layer-manager';
import { INSUFFICIENT, UNAUTHENTICATED } from '../shared/keytar-strategy';
import Console from '../utils/console';
import ErrorView from '../views/error-view';
import GithubLoginView from '../views/github-login-view';
// import GithubLoginView from '../views/github-login-view';
// import LoadingView from '../views/loading-view';
import { ItemType } from '../views/multi-file-patch-view';
import { PR_DETAIL_VIEW_REPOSITORY } from '../views/pr-detail-view';
// import QueryErrorView from '../views/query-error-view';
import QueryErrorView, { QueryError } from '../views/query-error-view';

import AggregatedReviewsContainer, {
  AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST
} from './aggregated-reviews-container';

const DEBUG = true;
const CONSOLE = new Console('[IssueishDetailContainer]', { enabled: DEBUG });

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

// interface QueryResult {
//   repository: GithubRepository & {
//     issueish: IssueOrPullRequest;
//     issue?: Issue;
//     pullRequest?: PullRequest & {
//       recentCommits: PullRequest['commits'];
//       countedCommits: undefined;
//     };
//   };
// }

export type QueryResult = ResultOf<typeof QUERY>;
export type QueryParams = VariablesOf<typeof QUERY>;

// interface QueryParams {
//   repoOwner: string;
//   repoName: string;
//   issueishNumber: number;
//   timelineCount: number;
//   timelineCursor?: null | string;
//   commitCount: number;
//   commitCursor?: null | string;
//   reviewCount: number;
//   reviewCursor?: null | string;
//   threadCount: number;
//   threadCursor?: null | string;
//   commentCount: number;
//   commentCursor?: null | string;
//   checkSuiteCount: number;
//   checkSuiteCursor?: null | string;
//   checkRunCount: number;
//   checkRunCursor?: null | string;
//   [key: string]: unknown;
// }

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

  // Atom environment
  commands: CommandRegistry;
  config: Config;
  keymaps: KeymapManager;
  tooltips: TooltipManager;
  workspace: Workspace;

  // Action methods
  switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
  onTitleChange(newTitle: string): void;
  destroy(): void;

  // Item context
  itemType: ItemType;
  refEditor: Ref<TextEditor>;
}

type AggregatedReviews = {
  errors: QueryError[] | null;
  summaries: RSAPullRequestReview[];
  commentThreads: Array<{
    thread: PullRequestReviewThread;
    comments: PullRequestReviewComment[];
  }>;
  loading: boolean;
};

function useIssueishDetailContainerQuery(
  token: Resource<Token>,
  params: Accessor<{
    owner: string;
    repo: string;
    issueishNumber: number;
  }>
) {
  const client = useGithubClientWithToken(token);
  const enabled = () => typeof token() === 'string';

  const variables = () => {
    let { owner, repo, issueishNumber } = params?.();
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

  return useQuery<QueryResult>(() => {
    let vars = variables();
    const parameters = params?.();
    return {
      queryKey: KEYS.issueishDetailContainer(parameters),
      async queryFn() {
        return await gqlQuery<QueryResult, QueryParams>(client(), QUERY, vars);
      },
      enabled: !!parameters && enabled()
    };
  });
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

export default function IssueishDetailContainer(
  props: IssueishDetailContainerProps
) {
  CONSOLE.log('Props:', { ...props });
  const fetchToken = async () => {
    let result = await pProps({
      token: props.loginModel.getToken(props.endpoint.getLoginAccount())
    });
    return result.token;
  };
  const [token] = createResource<Token>(fetchToken);

  let tokenIsValid = () => typeof token() === 'string';

  const fetchRepoData = async (): Promise<RepoData> => {
    const repository = props.repository;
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
  const [repoData, { refetch: refetchRepoData }] = createResource(
    tokenIsValid,
    fetchRepoData
  );

  const queryVariables = () => ({
    owner: props.owner,
    repo: props.repo,
    issueishNumber: props.issueishNumber
  });

  const $query = useIssueishDetailContainerQuery(token, queryVariables);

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

  const handleTokenRetry = () => props.loginModel.didUpdate();

  const prId = () => {
    return pullRequest()?.id ?? null;
  };
  const pullRequest = () => {
    let issueish = $query.data?.repository?.issueish;
    if (!issueish) return null;
    if (issueish.__typename !== 'PullRequest') return null;
    return issueish;
  };

  const renderWithCommentResult = (
    repoData: RepoData,
    queryResult: QueryResult,
    { errors, commentThreads, loading }: AggregatedReviews
  ) => {
    CONSOLE.log('renderWithCommentResult:', repoData);
    let nonEmptyThreads = commentThreads.filter((each) => {
      return (each.comments?.length ?? 0) > 0;
    });
    let totalCount = nonEmptyThreads.length;
    let resolvedCount = nonEmptyThreads.filter(
      (each) => each.thread.isResolved
    ).length;

    if (errors && errors.length > 0) {
      let descriptions = errors.map((e) => e.toString());
      return (
        <ErrorView
          title="Unable to fetch review comments"
          descriptions={descriptions}
          retry={retry}
          logout={handleLogout}
        />
      );
    }

    return (
      <IssueishDetailController
        repository={queryResult.repository!}
        {...repoData}
        reviewCommentsLoading={loading}
        reviewCommentsTotalCount={totalCount}
        reviewCommentsResolvedCount={resolvedCount}
        reviewCommentThreads={nonEmptyThreads}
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
        workspace={props.workspace}
        commands={props.commands}
        keymaps={props.keymaps}
        tooltips={props.tooltips}
        config={props.config}
        itemType={props.itemType}
        destroy={props.destroy}
        refEditor={props.refEditor}
      />
    );
  };

  return (
    <Switch>
      <Match when={token() instanceof Error}>
        <>
          <p>(query error)</p>
          <QueryErrorView
            error={token() as QueryError}
            login={handleLogin}
            logout={handleLogout}
            retry={handleTokenRetry}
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
        <p>Has token</p>
        <GithubClientProvider token={token() as string}>
          <Switch>
            <Match when={repoData.error}>
              <p>repo error</p>
              <QueryErrorView
                error={repoData.error}
                login={handleLogin}
                logout={handleLogout}
                retry={refetchRepoData}
              />
            </Match>
            <Match when={$query.isError}>
              <p>query error</p>
              <QueryErrorView
                error={$query.error! as QueryError}
                login={handleLogin}
                logout={handleLogout}
                retry={refetchRepoData}
              />
            </Match>

            <Match when={prId()}>
              <p>PR!</p>
              <AggregatedReviewsContainer
                prId={prId()!}
                pullRequest={pullRequest()!}
              >
                {(aggregatedReviews) => {
                  CONSOLE.log('Has aggregated reviews:', aggregatedReviews);
                  let data = repoData();
                  if (!data) {
                    CONSOLE.log('No repo data');
                    return null;
                  }
                  if (!$query.data) {
                    CONSOLE.log('No query data');
                    return null;
                  }
                  return renderWithCommentResult(
                    data,
                    $query.data,
                    aggregatedReviews
                  );
                }}
              </AggregatedReviewsContainer>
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

// // Connection
// endpoint: EndpointPropType.isRequired,
//
// // Issueish selection criteria
// owner: PropTypes.string.isRequired,
// repo: PropTypes.string.isRequired,
// issueishNumber: PropTypes.number.isRequired,
//
// // For opening files changed tab
// initChangedFilePath: PropTypes.string,
// initChangedFilePosition: PropTypes.number,
// selectedTab: PropTypes.number.isRequired,
// onTabSelected: PropTypes.func.isRequired,
// onOpenFilesTab: PropTypes.func.isRequired,
//
// // Package models
// repository: PropTypes.object.isRequired,
// loginModel: GithubLoginModelPropType.isRequired,
//
// // Atom environment
// workspace: PropTypes.object.isRequired,
// commands: PropTypes.object.isRequired,
// keymaps: PropTypes.object.isRequired,
// tooltips: PropTypes.object.isRequired,
// config: PropTypes.object.isRequired,
//
// // Action methods
// switchToIssueish: PropTypes.func.isRequired,
// onTitleChange: PropTypes.func.isRequired,
// destroy: PropTypes.func.isRequired,
// reportRelayError: PropTypes.func.isRequired,
//
// // Item context
// itemType: ItemTypePropType.isRequired,
// refEditor: RefHolderPropType.isRequired,
// function IssueishDetailContainer(props) {
//   const [repoQueryVars, setRepositoryQueryVariables] = createSignal(false);
//   let graphqlClient = createMemo(() => {
//     return clientForEndpoint(props.endpoint);
//   });
//
//   const fetchToken = async () => {
//     return pProps({
//       token: loginModel.getToken(props.endpoint.getLoginAccount())
//     });
//   };
//   const [token] = createResource(fetchToken);
//
//   const fetchRepoData = async () => {
//     return pProps({
//       branches: repository.getBranches(),
//       remotes: repository.getRemotes(),
//       isMerging: repository.isMerging(),
//       isRebasing: repository.isRebasing(),
//       isAbsent: repository.isAbsent(),
//       isLoading: repository.isLoading(),
//       isPresent: repository.isPresent()
//     });
//   };
//   const [repoData] = createResource(!!token(), fetchRepoData);
//
//   const fetchState = createMemo(() => {
//     if (token() && repoData()) {
//       return LoadState.REPO_DATA_LOADED;
//     }
//     if (repoData.error) {
//       return LoadState.REPO_DATA_ERROR;
//     }
//     if (repoData.loading) {
//       return LoadState.REPO_DATA_LOADING;
//     }
//     if (token()) {
//       return LoadState.TOKEN_LOADED;
//     }
//     if (token === UNAUTHENTICATED) {
//       return LoadState.TOKEN_UNAUTHENTICATED;
//     }
//     if (token === INSUFFICIENT) {
//       return LoadState.TOKEN_INSUFFICIENT;
//     }
//     if (token.error || token instanceof Error) {
//       return LoadState.TOKEN_ERROR;
//     }
//     return LoadState.TOKEN_LOADING;
//   });
//
//   // const [token, setToken] = createSignal(null);
//   // const [repoData, setRepoData] = createSignal(null);
//
//   createEffect((didAttempt) => {
//     if (didAttempt) return;
//     pProps({
//       token: loginModel.getToken(props.endpoint.getLoginAccount())
//     }).then((token) => setToken(token));
//     return true;
//   }, false);
//
//   createEffect((didAttempt) => {
//     if (!token || didAttempt) return;
//     pProps({
//       branches: repository.getBranches(),
//       remotes: repository.getRemotes(),
//       isMerging: repository.isMerging(),
//       isRebasing: repository.isRebasing(),
//       isAbsent: repository.isAbsent(),
//       isLoading: repository.isLoading(),
//       isPresent: repository.isPresent()
//     }).then((result) => setRepoData(result));
//     return true;
//   }, false);
//
//   const [queryResult, { refetch: refetchQuery }] = graphqlClient(
//     GRAPHQL_QUERY,
//     repoQueryVars
//   );
//
//   const renderWithToken = (tokenData) => {
//     let token = tokenData?.token;
//     if (token instanceof Error) {
//       return (
//         <QueryErrorView
//           error={token}
//           login={handleLogin}
//           logout={handleLogout}
//           retry={handleTokenRetry}
//         />
//       );
//     }
//
//     if (token === UNAUTHENTICATED) {
//       return <GithubLoginView onLogin={handleLogin} />;
//     }
//     if (token === INSUFFICIENT) {
//       return (
//         <GithubLoginView onLogin={handleLogin}>
//           <p>
//             Your token no longer has sufficient authorizations. Please
//             re-authenticate and generate a new one.
//           </p>
//         </GithubLoginView>
//       );
//     }
//     return (
//       <ObserveModel model={props.repository} fetchData={fetchRepositoryData}>
//         {(repoData) => renderWithRepositoryData(token, repoData)}
//       </ObserveModel>
//     );
//   };
//
//   const renderWithRepositoryData = (token, repoData) => {
//     if (!token) return <LoadingView />;
//
//     const variables = {
//       repoOwner: props.owner,
//       repoName: props.repo,
//       issueishNumber: props.issueishNumber,
//       timelineCount: PAGE_SIZE,
//       timelineCursor: null,
//       commitCount: PAGE_SIZE,
//       commitCursor: null,
//       reviewCount: PAGE_SIZE,
//       reviewCursor: null,
//       threadCount: PAGE_SIZE,
//       threadCursor: null,
//       commentCount: PAGE_SIZE,
//       commentCursor: null,
//       checkSuiteCount: CHECK_SUITE_PAGE_SIZE,
//       checkSuiteCursor: null,
//       checkRunCount: CHECK_RUN_PAGE_SIZE,
//       checkRunCursor: null
//     };
//
//     setRepositoryQueryVariables(variables);
//   };
//
//   return (
//     <Switch fallback={<LoadingView />}>
//       <Match when={loadState === LoadState.TOKEN_ERROR}>
//         <QueryErrorView
//           error={token}
//           login={handleLogin}
//           retry={handleTokenRetry}
//           logout={handleLogout}
//         />
//       </Match>
//       <Match when={loadState === LoadState.TOKEN_UNAUTHENTICATED}>
//         <GithubLoginView onLogin={handleLogin} />
//       </Match>
//       <Match when={loadState === LoadState.TOKEN_INSUFFICIENT}>
//         <GithubLoginView onLogin={handleLogin}>
//           <p>
//             Your token no longer has sufficient authorizations. Please
//             re-authenticate and generate a new one.
//           </p>
//         </GithubLoginView>
//       </Match>
//       <Match when={loadState === LoadState.REPO_DATA_ERROR}>
//         <QueryErrorView
//           error={error}
//           login={handleLogin}
//           logout={handleLogout}
//           retry={refetchQuery}
//         />
//       </Match>
//       <Match when={loadState === LoadState.REPO_DATA_LOADED}>
//         <Switch>
//           <Match when={props.repository.issueish.__typename === 'PullRequest'}>
//             {/* TODO */}
//           </Match>
//           {/* <Match when={}>
//
//           </Match> */}
//         </Switch>
//       </Match>
//     </Switch>
//   );
// }
