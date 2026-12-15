'use strict';

var web = require('../../web.js');
var index$1 = require('../../index3.js');
var index = require('../../index4.js');
var solid = require('../../solid.js');
var lib_controllers_reviewsController = require('../controllers/reviews-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useCommentTranslations = require('../hooks/use-comment-translations.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_hooks_useGithubLogin = require('../hooks/use-github-login.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_shared_keytarStrategy = require('../shared/keytar-strategy.js');
var lib_views_errorView = require('../views/error-view.js');
var lib_views_githubLoginView = require('../views/github-login-view.js');
var lib_views_loadingView = require('../views/loading-view.js');
var lib_views_queryErrorView = require('../views/query-error-view.js');
var lib_containers_aggregatedReviewsContainer = require('./aggregated-reviews-container.js');
var lib_containers_prPatchContainer = require('./pr-patch-container.js');
require('path');
require('../atom-environment.js');
require('../items/issueish-detail-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../mutations/add-pr-review-comment.js');
require('../controllers/emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../../graphql.web.js');
require('../../console.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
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
require('child_process');
require('../views/offline-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../atom/tooltip.js');
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../mutations/delete-pr-review.js');
require('../mutations/delete-pr-review-comment.js');
require('../mutations/resolve-review-thread.js');
require('../mutations/submit-pr-review.js');
require('../mutations/unresolve-review-thread.js');
require('../mutations/update-pr-review-comment.js');
require('../mutations/update-pr-review-summary.js');
require('../views/reviews-view.js');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');
require('../models/comment-position.js');
require('crypto');
require('@pulsar-edit/whats-my-line');
require('../models/patch/file.js');
require('../models/review-state.js');
require('../controllers/pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('../models/pull-request-checkout.js');
require('../../composite-git-strategy.js');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('dugite');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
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
require('../views/git-timings-view.js');
require('../views/actionable-review-view.js');
require('../atom/menu-context.js');
require('../views/checkout-button.js');
require('../views/github-dotcom-markdown.js');
require('../items/issueish-tooltip-item.js');
require('./issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../views/issueish-link.js');
require('../views/patch-preview-view.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('../hooks/use-config.js');
require('../views/review-comment-view.js');
require('../views/time-ago.js');
require('../../moment.js');
require('../accumulators/review-comments-accumulator.js');
require('../accumulators/accumulator.js');
require('../accumulators/review-summaries-accumulator.js');
require('../accumulators/review-threads-accumulator.js');
require('../models/patch/filter.js');

var _tmpl$ = /*#__PURE__*/web.template(`<p>Your token no longer has sufficient authorizations. Please re-authenticate and generate a new one.`),
  _tmpl$2 = /*#__PURE__*/web.template(`<p>Your token is no longer valid for unknown reasons. Please re-authenticate and generate a new one.`),
  _tmpl$3 = /*#__PURE__*/web.template(`<p>GitHub rejected the token while fetching the diff. Please re-authenticate.`);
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
  `, [lib_controllers_reviewsController.REVIEWS_CONTROLLER_REPOSITORY, lib_controllers_reviewsController.REVIEWS_CONTROLLER_PULL_REQUEST, lib_controllers_reviewsController.REVIEWS_CONTROLLER_VIEWER, lib_containers_aggregatedReviewsContainer.AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST]);
function useReviewsContainerQuery(bundle, queryOptions = () => ({})) {
  const params = () => {
    const {
      owner,
      repo,
      number
    } = bundle();
    return {
      repoOwner: owner,
      repoName: repo,
      prNumber: number,
      reviewCount: lib_helpers.PAGE_SIZE,
      threadCount: lib_helpers.PAGE_SIZE,
      commentCount: lib_helpers.PAGE_SIZE
    };
  };
  const client = lib_hooks_useGithubClient.useGithubClient();
  return index$1.H(() => {
    const {
      owner,
      repo,
      number
    } = bundle();
    return {
      queryKey: lib_queries_keys.KEYS.reviewsContainerQuery(owner, repo, number),
      async queryFn() {
        return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, params());
      },
      ...queryOptions()
    };
  });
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
          return solid.createComponent(lib_views_queryErrorView.default
          // We just proved this was an `Error`, so…
          , {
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
        get when() {
          return !tokenIsValid();
        },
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
  const $patch = lib_containers_prPatchContainer.usePullRequestPatch(() => ({
    owner: props.owner,
    repo: props.repo,
    number: props.number,
    endpoint: props.endpoint
  }), {
    largeDiffThreshold: Infinity
  });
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
  const [repoData] = lib_hooks_useModelValue.useModelResource(() => props.repository, fetchRepositoryData);
  const $query = useReviewsContainerQuery(() => ({
    owner: props.owner,
    repo: props.repo,
    number: props.number
  }));
  const refetchData = () => void $query.refetch();
  const data = () => $query.data;
  let isAuthError = () => {
    let err = $patch.error;
    return lib_containers_prPatchContainer.FetchPatchError.is(err) && err.status === 401;
  };
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return $patch.isPending || $query.isLoading || !repoData();
        },
        get children() {
          return solid.createComponent(lib_views_loadingView, {});
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $patch.error;
        },
        children: error => solid.createComponent(solid.Show, {
          get when() {
            return isAuthError();
          },
          get fallback() {
            return solid.createComponent(lib_views_errorView, {
              title: "Unable to fetch the pull request's diff",
              get descriptions() {
                return [error().message];
              },
              retry: () => void $patch.refetch()
            });
          },
          get children() {
            return solid.createComponent(lib_views_githubLoginView, {
              get onLogin() {
                return props.handleLogin;
              },
              get children() {
                return _tmpl$3();
              }
            });
          }
        })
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
          return web.memo(() => !!$query.isSuccess)() ? data()?.repository?.pullRequest : null;
        },
        children: pullRequest => {
          const reviews = lib_containers_aggregatedReviewsContainer.useAggregatedReviews(pullRequest);
          return solid.createComponent(solid.Switch, {
            get children() {
              return [solid.createComponent(solid.Match, {
                get when() {
                  return reviews.errors().length > 0;
                },
                get children() {
                  return solid.createComponent(solid.For, {
                    get each() {
                      return reviews.errors();
                    },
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
                  return $patch.data;
                },
                children: multiFilePatch => {
                  const commentTranslations = lib_hooks_useCommentTranslations.useCommentTranslations({
                    localRepository: () => props.repository,
                    multiFilePatch,
                    commentThreads: reviews.commentThreads,
                    prCommitSha: () => pullRequest().headRefOid
                  });
                  return solid.createComponent(lib_controllers_reviewsController.default, solid.mergeProps(props, {
                    get summaries() {
                      return reviews.summaries();
                    },
                    get commentThreads() {
                      return reviews.commentThreads();
                    },
                    get commentTranslations() {
                      return commentTranslations() ?? undefined;
                    },
                    get localRepository() {
                      return props.repository;
                    },
                    get multiFilePatch() {
                      return multiFilePatch();
                    },
                    get repository() {
                      return data().repository;
                    },
                    get pullRequest() {
                      return pullRequest();
                    },
                    get viewer() {
                      return data().viewer;
                    },
                    refetch: () => Promise.allSettled([$query.refetch(), reviews.refetch()])
                  }, repoData));
                }
              })];
            }
          });
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $query.isSuccess;
        },
        get children() {
          return solid.createComponent(lib_views_errorView, {
            title: "Pull request not found",
            get descriptions() {
              return [`${props.owner}/${props.repo}#${props.number} doesn't exist, or you don't have access to it.`];
            },
            retry: refetchData
          });
        }
      })];
    }
  });
}

module.exports = ReviewsContainer;
