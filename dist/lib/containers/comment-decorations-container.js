'use strict';

var web = require('../../web.js');
var index = require('../../index3.js');
var index$1 = require('../../index4.js');
var solid = require('../../solid.js');
var lib_controllers_commentDecorationsController = require('../controllers/comment-decorations-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var useCommentTranslations = require('../../use-comment-translations.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_containers_aggregatedReviewsContainer = require('./aggregated-reviews-container.js');
var lib_containers_prPatchContainer = require('./pr-patch-container.js');
require('atom');
require('path');
require('../atom/commands.js');
require('../atom-environment.js');
require('../atom/gutter.js');
require('../atom/atom-text-editor.js');
require('../../helpers.js');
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
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../models/pull-request-checkout.js');
require('../items/reviews-item.js');
require('../package-config.js');
require('../controllers/editor-comment-decorations-controller.js');
require('../atom/decoration.js');
require('../../index2.js');
require('../../marker.js');
require('../models/comment-position.js');
require('crypto');
require('whats-my-line');
require('../models/patch/file.js');
require('../controllers/comment-gutter-decoration-controller.js');
require('../../graphql.web.js');
require('../utils/console.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../controllers/pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('../../git-shell-out-strategy.js');
require('@electron/remote');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../views/git-timings-view.js');
require('../atom/octicon.js');
require('../worker-manager.js');
require('electron');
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
require('../accumulators/review-summaries-accumulator.js');
require('../../moment.js');
require('../controllers/emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../atom/tooltip.js');
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/review-threads-accumulator.js');
require('../accumulators/review-comments-accumulator.js');
require('../models/patch/filter.js');

function CommentDecorationsContainer(props) {
  // 1. Local repository data, refetched whenever the repository updates
  //    (checkouts, fetches…). `createResource` alone fetches once per
  //    repository object.
  const repoLoaded = lib_hooks_useModelValue.useModelValue(() => props.localRepository, repo => repo.isPresent(), (repo, cb) => repo.onDidChangeState(cb));
  const [repoVersion, setRepoVersion] = solid.createSignal(0);
  solid.createEffect(solid.on(() => props.localRepository, repo => {
    const sub = repo.onDidUpdate(() => setRepoVersion(v => v + 1));
    solid.onCleanup(() => sub.dispose());
  }));
  const [repoData] = solid.createResource(() => repoLoaded() ? {
    repo: props.localRepository,
    version: repoVersion()
  } : false, ({
    repo
  }) => fetchRepositoryData(repo));
  // 2. A token for the current remote's host. We never prompt: no usable
  //    token means no decorations. (Re-runs when repoData changes; the original
  //    also re-fetched when the login model updated, so bump on
  //    `props.loginModel.onDidUpdate` the same way as above.)
  const [token] = solid.createResource(repoData, data => fetchToken(props.loginModel, data));
  const usableToken = () => {
    const t = token();
    return typeof t === 'string' ? t : null; // UNAUTHENTICATED, INSUFFICIENT, Error → null
  };
  const fetchRepositoryData = async repo => {
    const workingDirectoryPath = repo.getWorkingDirectoryPath();
    if (workingDirectoryPath === null) {
      throw new Error('Expected a working directory for a present repository');
    }
    let result = await index$1.pProps({
      branches: repo.getBranches(),
      remotes: repo.getRemotes(),
      currentRemote: repo.getCurrentGitHubRemote(),
      workingDirectoryPath
    });
    return result;
  };
  const fetchToken = async (loginModel, repoData) => {
    if (!repoData.currentRemote.isGithubRepo()) return null;
    try {
      const endpoint = repoData.currentRemote.getEndpoint();
      if (!endpoint) return null;
      return loginModel.getToken(endpoint.getLoginAccount());
    } catch (err) {
      console.error(err);
      return null;
    }
  };
  // 3. What to query: the head branch's push target, if it's a GitHub repo.
  const target = solid.createMemo(() => {
    const data = repoData();
    if (!data) return null;
    const head = data.branches.getHeadBranch();
    if (!head.isPresent()) return null;
    const push = head.getPush();
    if (!push.isPresent() || !push.isRemoteTracking()) return null;
    const pushRemote = data.remotes.withName(push.getRemoteName());
    if (!pushRemote.isPresent() || !pushRemote.isGithubRepo()) return null;
    const endpoint = data.currentRemote.getEndpoint();
    if (!endpoint) return null;
    return {
      endpoint,
      headOwner: pushRemote.getOwner(),
      headName: pushRemote.getRepo(),
      headRef: push.getRemoteRef(),
      repoData: data
    };
  });
  return solid.createComponent(solid.Show, {
    get when() {
      return web.memo(() => usableToken() !== null)() ? target() : null;
    },
    children: t => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      get token() {
        return usableToken();
      },
      get children() {
        return solid.createComponent(CommentDecorationsForBranch, solid.mergeProps(t, {
          get localRepository() {
            return props.localRepository;
          }
        }));
      }
    })
  });
}
const QUERY = lib_graphql_index.graphql(`
  query commentDecorationsContainerQuery(
    $headOwner: String!
    $headName: String!
    $headRef: String!
  ) {
    repository(owner: $headOwner, name: $headName) {
      ref(qualifiedName: $headRef) {
        associatedPullRequests(first: 1, states: [OPEN]) {
          nodes {
            id
            number
            headRefOid
            headRefName
            headRepository {
              name
              owner {
                login
              }
            }
            repository {
              name
              owner {
                login
              }
            }
          }
        }
      }
    }
  }
`);
function CommentDecorationsForBranch(props) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const $pr = index.useQuery(() => ({
    queryKey: lib_queries_keys.KEYS.commentDecorationsForBranch(props.endpoint.getHost(), props.headOwner, props.headName, props.headRef),
    queryFn: () => lib_hooks_useGithubClient.gqlQuery(client(), QUERY, {
      headOwner: props.headOwner,
      headName: props.headName,
      headRef: props.headRef
    })
  }));
  solid.createEffect(() => {
    if ($pr.error) console.warn('Error fetching comment decoration data:', $pr.error);
  });
  const pullRequest = () => $pr.data?.repository?.ref?.associatedPullRequests.nodes?.[0] ?? null;
  return solid.createComponent(solid.Show, {
    get when() {
      return pullRequest();
    },
    children: pr => solid.createComponent(lib_containers_aggregatedReviewsContainer.default, {
      get prId() {
        return pr().id;
      },
      children: ({
        errors,
        commentThreads
      }) => {
        if (errors?.length) {
          console.warn('Errors aggregating reviews:', ...errors);
          return null;
        }
        if (commentThreads.length === 0) return null;
        return solid.createComponent(CommentDecorationsForPullRequest, {
          get pullRequest() {
            return pr();
          },
          commentThreads: commentThreads,
          get endpoint() {
            return props.endpoint;
          },
          get repoData() {
            return props.repoData;
          },
          get localRepository() {
            return props.localRepository;
          }
        });
      }
    })
  });
}
function CommentDecorationsForPullRequest(props) {
  const base = () => props.pullRequest.repository;
  const $patch = lib_containers_prPatchContainer.usePullRequestPatch(() => ({
    owner: base().owner.login,
    repo: base().name,
    number: props.pullRequest.number,
    endpoint: props.endpoint
  }), {
    largeDiffThreshold: Infinity
  });
  solid.createEffect(() => {
    if ($patch.error) console.warn('Error fetching patch for current pull request:', $patch.error);
  });
  return solid.createComponent(solid.Show, {
    get when() {
      return $patch.data;
    },
    children: patch => solid.createComponent(CommentDecorationsForPatch, solid.mergeProps(props, {
      get multiFilePatch() {
        return patch();
      }
    }))
  });
}
/** Once the pull request's patch is loaded: place the comments, then decorate. */
function CommentDecorationsForPatch(props) {
  const base = () => props.pullRequest.repository;
  const translations = useCommentTranslations.useCommentTranslations({
    localRepository: () => props.localRepository,
    multiFilePatch: () => props.multiFilePatch,
    commentThreads: () => props.commentThreads,
    prCommitSha: () => props.pullRequest.headRefOid
  });
  return solid.createComponent(solid.Show, {
    get when() {
      return translations();
    },
    children: commentTranslations => solid.createComponent(lib_controllers_commentDecorationsController, {
      get endpoint() {
        return props.endpoint;
      },
      get owner() {
        return base().owner.login;
      },
      get repo() {
        return base().name;
      },
      get pullRequest() {
        return props.pullRequest;
      },
      get repoData() {
        return props.repoData;
      },
      get commentThreads() {
        return props.commentThreads;
      },
      get commentTranslations() {
        return commentTranslations();
      }
    })
  });
}

module.exports = CommentDecorationsContainer;
