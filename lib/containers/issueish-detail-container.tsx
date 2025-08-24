import pProps from 'p-props';
import { Match, Switch, createMemo, createSignal } from 'solid-js';

import {
  CHECK_RUN_PAGE_SIZE,
  CHECK_SUITE_PAGE_SIZE,
  PAGE_SIZE
} from '../helpers';
// import RelayNetworkLayerManager from '../relay-network-layer-manager';
import { INSUFFICIENT, UNAUTHENTICATED } from '../shared/keytar-strategy';
// import GithubLoginView from '../views/github-login-view';
import LoadingView from '../views/loading-view';
// import QueryErrorView from '../views/query-error-view';
import ObserveModel from '../views/observe-model';

// import RelayEnvironment from '../views/relay-environment';

const LoadState = {
  TOKEN_LOADING: 0,
  TOKEN_LOADED: 1,
  TOKEN_ERROR: 2,
  TOKEN_UNAUTHENTICATED: 3,
  TOKEN_INSUFFICIENT: 4,
  REPO_DATA_LOADING: 8,
  REPO_DATA_LOADED: 9,
  REPO_DATA_ERROR: 10
};

// const GRAPHQL_QUERY = gql`
//   query issueishDetailContainerQuery(
//     $repoOwner: String!
//     $repoName: String!
//     $issueishNumber: Int!
//     $timelineCount: Int!
//     $timelineCursor: String
//     $commitCount: Int!
//     $commitCursor: String
//     $reviewCount: Int!
//     $reviewCursor: String
//     $threadCount: Int!
//     $threadCursor: String
//     $commentCount: Int!
//     $commentCursor: String
//     $checkSuiteCount: Int!
//     $checkSuiteCursor: String
//     $checkRunCount: Int!
//     $checkRunCursor: String
//   ) {
//     repository(owner: $repoOwner, name: $repoName) {
//       issueish: issueOrPullRequest(number: $issueishNumber) {
//         __typename
//         ... on PullRequest {
//           ...aggregatedReviewsContainer_pullRequest
//             @arguments(
//               reviewCount: $reviewCount
//               reviewCursor: $reviewCursor
//               threadCount: $threadCount
//               threadCursor: $threadCursor
//               commentCount: $commentCount
//               commentCursor: $commentCursor
//             )
//         }
//       }
//
//       ...issueishDetailController_repository
//         @arguments(
//           issueishNumber: $issueishNumber
//           timelineCount: $timelineCount
//           timelineCursor: $timelineCursor
//           commitCount: $commitCount
//           commitCursor: $commitCursor
//           checkSuiteCount: $checkSuiteCount
//           checkSuiteCursor: $checkSuiteCursor
//           checkRunCount: $checkRunCount
//           checkRunCursor: $checkRunCursor
//         )
//     }
//   }
// `;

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
//         <GithubLoginView onLogin={this.handleLogin}>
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
