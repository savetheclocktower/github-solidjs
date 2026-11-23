'use strict';

var web = require('../../web.js');
var index$1 = require('../../index3.js');
var index = require('../../index4.js');
var solid = require('../../solid.js');
var lib_models_modelObserver = require('../models/model-observer.js');
var lib_controllers_reviewsController = require('../controllers/reviews-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_hooks_useGithubLogin = require('../hooks/use-github-login.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_shared_keytarStrategy = require('../shared/keytar-strategy.js');
var lib_views_errorView = require('../views/error-view.js');
var lib_views_githubLoginView = require('../views/github-login-view.js');
var lib_views_loadingView = require('../views/loading-view.js');
var lib_views_queryErrorView = require('../views/query-error-view.js');
var lib_containers_aggregatedReviewsContainer = require('./aggregated-reviews-container.js');
var lib_containers_commentPositioningContainer = require('./comment-positioning-container.js');
var lib_containers_prPatchContainer = require('./pr-patch-container.js');
require('path');
require('../atom-environment.js');
require('../items/issueish-detail-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../atom/uri-pattern.js');
require('url');
require('../mutations/add-pr-review.js');
require('../controllers/emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../atom/tooltip.js');
require('atom');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../items/file-patch-pane-item.js');
require('../models/author.js');
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../mutations/add-pr-review-comment.js');
require('../mutations/delete-pr-review.js');
require('../mutations/resolve-review-thread.js');
require('../mutations/submit-pr-review.js');
require('../mutations/unresolve-review-thread.js');
require('../mutations/update-pr-review-comment.js');
require('../mutations/update-pr-review-summary.js');
require('../views/reviews-view.js');
require('../atom/commands.js');
require('../atom/octicon.js');
require('../controllers/pr-checkout-controller.js');
require('../models/enableable-operation.js');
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
require('electron');
require('querystring');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../utils/console.js');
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
require('../views/actionable-review-view.js');
require('../atom/atom-text-editor.js');
require('../views/checkout-button.js');
require('../views/github-dotcom-markdown.js');
require('../items/issueish-tooltip-item.js');
require('./issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('./user-mention-tooltip-container.js');
require('../views/issueish-link.js');
require('../views/time-ago.js');
require('../../moment.js');
require('../../graphql.web.js');
require('../accumulators/review-summaries-accumulator.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/review-threads-accumulator.js');
require('../accumulators/review-comments-accumulator.js');
require('crypto');
require('whats-my-line');
require('../models/patch/filter.js');

var _tmpl$ = /*#__PURE__*/web.template(`<p>Your token no longer has sufficient authorizations. Please re-authenticate and generate a new one.`),
  _tmpl$2 = /*#__PURE__*/web.template(`<p>Your token is longer valid for unknown reasons. Please re-authenticate and generate a new one`);
const QUERY = lib_graphql_index.graphql(`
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
  `, [lib_controllers_reviewsController.REVIEWS_CONTROLLER_REPOSITORY, lib_controllers_reviewsController.REVIEWS_CONTROLLER_PULL_REQUEST, lib_controllers_reviewsController.REVIEWS_CONTROLLER_VIEWER, lib_containers_aggregatedReviewsContainer.AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST]);
function useReviewsContainerQuery({
  owner,
  repo,
  number
}, queryOptions = () => ({})) {
  const params = () => ({
    repoOwner: owner,
    repoName: repo,
    prNumber: number,
    reviewCount: lib_helpers.PAGE_SIZE,
    threadCount: lib_helpers.PAGE_SIZE,
    commentCount: lib_helpers.PAGE_SIZE
  });
  const client = lib_hooks_useGithubClient.useGithubClient();
  return index$1.useQuery(() => ({
    queryKey: lib_queries_keys.KEYS.reviewsContainerQuery(owner, repo, number),
    async queryFn() {
      return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, params());
    },
    ...queryOptions()
  }));
}
function ReviewsContainer(props) {
  const fetchToken = loginModel => loginModel.getToken(props.endpoint.getLoginAccount());
  const [token, {
    isValid: tokenIsValid,
    refetch
  }] = lib_hooks_useGithubLogin.useGithubLogin(() => props.loginModel, fetchToken);
  const handleLogin = validToken => {
    props.loginModel.setToken(props.endpoint.getLoginAccount(), validToken);
  };
  const handleLogout = () => {
    props.loginModel.removeToken(props.endpoint.getLoginAccount());
  };
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return token() === null;
        },
        get children() {
          return solid.createComponent(lib_views_loadingView, {});
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return token() instanceof Error;
        },
        get children() {
          return solid.createComponent(lib_views_queryErrorView.default, {
            get error() {
              return token();
            },
            retry: refetch,
            login: handleLogin,
            logout: handleLogout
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
        when: !tokenIsValid,
        get children() {
          return _tmpl$2();
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return !!token();
        },
        get children() {
          return solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
            get token() {
              return token();
            },
            get children() {
              return solid.createComponent(ReviewsContainerWithValidToken, solid.mergeProps(props, {
                handleLogin: handleLogin,
                handleLogout: handleLogout
              }));
            }
          });
        }
      })];
    }
  });
}
function ReviewsContainerWithValidToken(props) {
  const token = lib_hooks_useGithubClient.useGithubClientToken();
  const patchFetcher = new lib_containers_prPatchContainer.PullRequestPatchFetcher({
    owner: props.owner,
    repo: props.repo,
    number: props.number,
    endpoint: props.endpoint,
    token: token(),
    largeDiffThreshold: Infinity
  });
  solid.createEffect(solid.on(token, currentToken => {
    if (currentToken !== patchFetcher.token) {
      patchFetcher.setNewToken(currentToken);
    }
  }));
  let [patch, {
    refetch: refetchPatch
  }] = solid.createResource(() => patchFetcher.fetch());
  const fetchRepositoryData = repository => {
    return index.pProps({
      branches: repository.getBranches(),
      remotes: repository.getRemotes(),
      isAbsent: repository.isAbsent(),
      isLoading: repository.isLoading(),
      isPresent: repository.isPresent(),
      isMerging: repository.isMerging(),
      isRebasing: repository.isRebasing()
    });
  };
  const [repoData, setRepoData] = solid.createSignal(null);
  const modelObserver = new lib_models_modelObserver({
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
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return !patch() || $query.isLoading;
        },
        get children() {
          return solid.createComponent(lib_views_loadingView, {});
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return patch.error;
        },
        get children() {
          return solid.createComponent(lib_views_queryErrorView.default, {
            get error() {
              return patch.error;
            },
            retry: refetchPatch,
            get login() {
              return props.handleLogin;
            },
            get logout() {
              return props.handleLogout;
            }
          });
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $query.isError;
        },
        get children() {
          return solid.createComponent(lib_views_queryErrorView.default, {
            get error() {
              return $query.error;
            },
            retry: refetchData,
            get login() {
              return props.handleLogin;
            },
            get logout() {
              return props.handleLogout;
            }
          });
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $query.isSuccess;
        },
        get children() {
          return solid.createComponent(lib_containers_aggregatedReviewsContainer.default, {
            get prId() {
              return data().repository?.pullRequest?.id;
            },
            get pullRequest() {
              return data().repository?.pullRequest;
            },
            children: ({
              errors,
              summaries,
              commentThreads
            }) => {
              let aggregationResult = {
                summaries,
                commentThreads
              };
              return solid.createComponent(solid.Switch, {
                get children() {
                  return [solid.createComponent(solid.Match, {
                    get when() {
                      return (errors?.length ?? 0) > 0;
                    },
                    get children() {
                      return solid.createComponent(solid.For, {
                        each: errors,
                        children: err => solid.createComponent(lib_views_errorView, {
                          title: "Pagination error",
                          get descriptions() {
                            return [err.stack ?? ''];
                          }
                        })
                      });
                    }
                  }), solid.createComponent(solid.Match, {
                    get when() {
                      return !!patch();
                    },
                    get children() {
                      return solid.createComponent(lib_containers_commentPositioningContainer, solid.mergeProps({
                        get multiFilePatch() {
                          return patch();
                        },
                        get prCommitSha() {
                          return data().repository?.pullRequest?.headRefOid;
                        },
                        get localRepository() {
                          return props.repository;
                        }
                      }, aggregationResult, {
                        children: commentTranslations => {
                          return solid.createComponent(lib_controllers_reviewsController.default, solid.mergeProps(props, aggregationResult, {
                            commentTranslations: commentTranslations ?? undefined,
                            get localRepository() {
                              return props.repository;
                            },
                            get multiFilePatch() {
                              return patch();
                            },
                            get repository() {
                              return data().repository;
                            },
                            get pullRequest() {
                              return data().repository?.pullRequest;
                            },
                            get viewer() {
                              return data().viewer;
                            },
                            refetch: refetchData
                          }, repoData));
                        }
                      }));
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

module.exports = ReviewsContainer;
