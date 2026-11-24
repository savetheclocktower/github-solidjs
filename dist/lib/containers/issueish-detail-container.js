'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index3.js');
var index$1 = require('../../index4.js');
var solid = require('../../solid.js');
var lib_controllers_issueishDetailController = require('../controllers/issueish-detail-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_shared_keytarStrategy = require('../shared/keytar-strategy.js');
var lib_utils_console = require('../../console.js');
var lib_views_errorView = require('../views/error-view.js');
var lib_views_githubLoginView = require('../views/github-login-view.js');
var lib_views_loadingView = require('../views/loading-view.js');
var lib_views_queryErrorView = require('../views/query-error-view.js');
var lib_containers_aggregatedReviewsContainer = require('./aggregated-reviews-container.js');
require('../atom-environment.js');
require('../items/commit-detail-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../items/reviews-item.js');
require('../views/issue-detail-view.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../atom/octicon.js');
require('../controllers/emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../atom/tooltip.js');
require('atom');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../models/author.js');
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../controllers/issue-timeline-controller.js');
require('../views/timeline-items/cross-referenced-events-view.js');
require('../views/timeline-items/crossed-referenced-event-view.js');
require('../views/timeline-items/issue-comment-view.js');
require('../periodic-refresher.js');
require('../views/github-dotcom-markdown.js');
require('../atom/commands.js');
require('../items/issueish-tooltip-item.js');
require('./issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('./user-mention-tooltip-container.js');
require('../views/issueish-link.js');
require('electron');
require('../items/issueish-detail-item.js');
require('../views/issueish-badge.js');
require('../views/pr-detail-view.js');
require('../controllers/pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('../models/pull-request-checkout.js');
require('../../git-shell-out-strategy.js');
require('@electron/remote');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../models/patch/file.js');
require('../package-config.js');
require('../views/git-timings-view.js');
require('../worker-manager.js');
require('querystring');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('./pr-changed-files-container.js');
require('../controllers/multi-file-patch-controller.js');
require('../views/multi-file-patch-view.js');
require('../atom/atom-text-editor.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('../controllers/comment-gutter-decoration-controller.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../views/file-patch-header-view.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../views/hunk-header-view.js');
require('../atom/keystroke.js');
require('./pr-patch-container.js');
require('../models/patch/filter.js');
require('../../graphql.web.js');
require('../views/checkout-button.js');
require('../views/pr-commits-view.js');
require('../views/pr-commit-view.js');
require('../../moment.js');
require('../../index5.js');
require('../views/pr-statuses-view.js');
require('../models/build-status.js');
require('../accumulators/check-suites-accumulator.js');
require('../views/check-run-view.js');
require('../views/check-suite-view.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/check-runs-accumulator.js');
require('../views/pr-status-context-view.js');
require('../views/status-donut-chart.js');
require('../views/donut-chart.js');
require('../views/reviews-footer-view.js');
require('../accumulators/review-comments-accumulator.js');
require('../accumulators/review-summaries-accumulator.js');
require('../accumulators/review-threads-accumulator.js');

var _tmpl$ = /*#__PURE__*/web.template(`<p>Your token no longer has sufficient authorizations. Please re-authenticate and generate a new one.`);
const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[IssueishDetailContainer]', {
  enabled: DEBUG
});
const QUERY = lib_graphql_index.graphql(`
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
  `, [lib_containers_aggregatedReviewsContainer.AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST, lib_controllers_issueishDetailController.ISSUEISH_DETAIL_CONTROLLER_REPOSITORY]);
function useIssueishDetailContainerQueryWithRefresh(token, params) {
  const client = lib_hooks_useGithubClient.useGithubClientWithToken(token);
  const queryClient = index.useQueryClient();
  const enabled = () => typeof token() === 'string';
  const variables = () => {
    let {
      owner,
      repo,
      issueishNumber
    } = params() ?? {};
    return {
      repoOwner: owner,
      repoName: repo,
      issueishNumber,
      timelineCount: lib_helpers.PAGE_SIZE,
      timelineCursor: null,
      commitCount: lib_helpers.PAGE_SIZE,
      commitCursor: null,
      reviewCount: lib_helpers.PAGE_SIZE,
      reviewCursor: null,
      threadCount: lib_helpers.PAGE_SIZE,
      threadCursor: null,
      commentCount: lib_helpers.PAGE_SIZE,
      commentCursor: null,
      checkSuiteCount: lib_helpers.CHECK_SUITE_PAGE_SIZE,
      checkSuiteCursor: null,
      checkRunCount: lib_helpers.CHECK_RUN_PAGE_SIZE,
      checkRunCursor: null
    };
  };
  const options = () => index.queryOptions({
    queryKey: lib_queries_keys.KEYS.issueishDetailContainer(params()),
    queryFn: () => lib_hooks_useGithubClient.gqlQuery(client(), QUERY, variables())
  });
  const $query = index.useQuery(() => ({
    ...options(),
    enabled: enabled()
  }));
  const refresh = async () => {
    if ($query.isFetching) return;
    await queryClient.fetchQuery({
      ...options(),
      staleTime: 0,
      retry: false
    });
  };
  return {
    $query,
    refresh
  };
}
const NO_REVIEWS = {
  summaries: () => [],
  errors: () => [],
  commentThreads: () => [],
  loading: () => false,
  refetch: () => Promise.resolve()
};
function IssueishDetailContainer(props) {
  CONSOLE.log('Props:', {
    ...props
  });
  const fetchToken = async () => {
    let result = await index$1.pProps({
      token: props.loginModel.getToken(props.endpoint.getLoginAccount())
    });
    return result.token;
  };
  const [token] = solid.createResource(fetchToken);
  let tokenIsValid = () => typeof token() === 'string';
  const fetchRepoData = async () => {
    const repository = props.repository;
    let result = await index$1.pProps({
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
  const [repoData, {
    refetch: refetchRepoData
  }] = solid.createResource(tokenIsValid, fetchRepoData);
  const queryVariables = () => ({
    owner: props.owner,
    repo: props.repo,
    issueishNumber: props.issueishNumber
  });
  const {
    $query,
    refresh
  } = useIssueishDetailContainerQueryWithRefresh(token, queryVariables);
  const retry = () => $query.refetch();
  const handleLogin = token => {
    if (typeof token !== 'string') {
      throw new Error('Invalid token');
    }
    props.loginModel.setToken(props.endpoint.getLoginAccount(), token);
  };
  const handleLogout = () => {
    props.loginModel.removeToken(props.endpoint.getLoginAccount());
  };
  const handleTokenRetry = () => props.loginModel.didUpdate();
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
  const renderWithCommentResult = (repoData, queryResult, reviews) => {
    const nonEmptyThreads = solid.createMemo(() => reviews.commentThreads().filter(each => each.comments.length > 0));
    const resolvedCount = () => nonEmptyThreads().filter(each => each.thread.isResolved).length;
    return solid.createComponent(solid.Show, {
      get when() {
        return reviews.errors().length === 0;
      },
      get fallback() {
        return solid.createComponent(lib_views_errorView, {
          title: "Unable to fetch review comments",
          get descriptions() {
            return reviews.errors().map(e => e.toString());
          },
          retry: retry,
          logout: handleLogout
        });
      },
      get children() {
        return solid.createComponent(lib_controllers_issueishDetailController.default, solid.mergeProps({
          get repository() {
            return queryResult().repository;
          }
        }, repoData, {
          refresh: refresh,
          get isRefreshing() {
            return $query.isRefetching;
          },
          get reviewCommentsLoading() {
            return reviews.loading();
          },
          get reviewCommentsTotalCount() {
            return nonEmptyThreads().length;
          },
          get reviewCommentsResolvedCount() {
            return resolvedCount();
          },
          get reviewCommentThreads() {
            return nonEmptyThreads();
          },
          get localRepository() {
            return props.repository;
          },
          get workdirPath() {
            return props.repository.getWorkingDirectoryPath() ?? undefined;
          },
          get issueishNumber() {
            return props.issueishNumber;
          },
          get onTitleChange() {
            return props.onTitleChange;
          },
          get switchToIssueish() {
            return props.switchToIssueish;
          },
          get initChangedFilePath() {
            return props.initChangedFilePath;
          },
          get initChangedFilePosition() {
            return props.initChangedFilePosition;
          },
          get selectedTab() {
            return props.selectedTab;
          },
          get onTabSelected() {
            return props.onTabSelected;
          },
          get onOpenFilesTab() {
            return props.onOpenFilesTab;
          },
          get endpoint() {
            return props.endpoint;
          },
          get itemType() {
            return props.itemType;
          },
          get destroy() {
            return props.destroy;
          },
          get refEditor() {
            return props.refEditor;
          }
        }));
      }
    });
  };
  return solid.createComponent(solid.Switch, {
    get fallback() {
      return solid.createComponent(lib_views_loadingView, {});
    },
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return token() instanceof Error;
        },
        get children() {
          return solid.createComponent(lib_views_queryErrorView.default, {
            get error() {
              return token();
            },
            login: handleLogin,
            logout: handleLogout,
            retry: handleTokenRetry
          });
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return token() === lib_shared_keytarStrategy.UNAUTHENTICATED;
        },
        get children() {
          return solid.createComponent(lib_views_githubLoginView, {
            onLogin: handleLogin
          });
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return token() === lib_shared_keytarStrategy.INSUFFICIENT;
        },
        get children() {
          return solid.createComponent(lib_views_githubLoginView, {
            onLogin: handleLogin,
            get children() {
              return _tmpl$();
            }
          });
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return typeof token() === 'string';
        },
        get children() {
          return solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
            get token() {
              return token();
            },
            get children() {
              return solid.createComponent(solid.Switch, {
                get fallback() {
                  return solid.createComponent(lib_views_loadingView, {});
                },
                get children() {
                  return [solid.createComponent(solid.Match, {
                    get when() {
                      return repoData.error;
                    },
                    get children() {
                      return solid.createComponent(lib_views_queryErrorView.default, {
                        get error() {
                          return repoData.error;
                        },
                        login: handleLogin,
                        logout: handleLogout,
                        retry: refetchRepoData
                      });
                    }
                  }), solid.createComponent(solid.Match, {
                    get when() {
                      return $query.isLoadingError;
                    },
                    get children() {
                      return solid.createComponent(lib_views_queryErrorView.default, {
                        get error() {
                          return $query.error;
                        },
                        login: handleLogin,
                        logout: handleLogout,
                        retry: retry
                      });
                    }
                  }), solid.createComponent(solid.Match, {
                    get when() {
                      return issue();
                    },
                    get children() {
                      return solid.createComponent(solid.Show, {
                        get when() {
                          return repoData();
                        },
                        children: data => solid.createComponent(solid.Show, {
                          get when() {
                            return $query.data;
                          },
                          children: queryResult => renderWithCommentResult(data, queryResult, NO_REVIEWS)
                        })
                      });
                    }
                  }), solid.createComponent(solid.Match, {
                    get when() {
                      return pullRequest();
                    },
                    children: pr => {
                      const reviews = lib_containers_aggregatedReviewsContainer.useAggregatedReviews(pr);
                      return solid.createComponent(solid.Show, {
                        get when() {
                          return repoData();
                        },
                        children: data => solid.createComponent(solid.Show, {
                          get when() {
                            return $query.data;
                          },
                          children: queryResult => renderWithCommentResult(data, queryResult, reviews)
                        })
                      });
                    }
                  })];
                }
              });
            }
          });
        }
      })];
    }
  });
}
exports.LoadState = void 0;
(function (LoadState) {
  LoadState[LoadState["TOKEN_LOADING"] = 0] = "TOKEN_LOADING";
  LoadState[LoadState["TOKEN_LOADED"] = 1] = "TOKEN_LOADED";
  LoadState[LoadState["TOKEN_ERROR"] = 2] = "TOKEN_ERROR";
  LoadState[LoadState["TOKEN_UNAUTHENTICATED"] = 3] = "TOKEN_UNAUTHENTICATED";
  LoadState[LoadState["TOKEN_INSUFFICIENT"] = 4] = "TOKEN_INSUFFICIENT";
  LoadState[LoadState["REPO_DATA_LOADING"] = 8] = "REPO_DATA_LOADING";
  LoadState[LoadState["REPO_DATA_LOADED"] = 9] = "REPO_DATA_LOADED";
  LoadState[LoadState["REPO_DATA_ERROR"] = 10] = "REPO_DATA_ERROR";
})(exports.LoadState || (exports.LoadState = {}));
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

exports.default = IssueishDetailContainer;
