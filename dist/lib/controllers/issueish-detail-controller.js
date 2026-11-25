'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_items_commitDetailItem = require('../items/commit-detail-item.js');
var lib_items_reviewsItem = require('../items/reviews-item.js');
var lib_views_issueDetailView = require('../views/issue-detail-view.js');
var lib_views_prDetailView = require('../views/pr-detail-view.js');
var lib_controllers_prCheckoutController = require('./pr-checkout-controller.js');
require('../../graphql.web.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../atom/octicon.js');
require('./emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../../index3.js');
require('../hooks/use-github-client.js');
require('../../console.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../../helpers.js');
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
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../atom/tooltip.js');
require('./reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('./issue-timeline-controller.js');
require('../views/timeline-items/cross-referenced-events-view.js');
require('../views/time-ago.js');
require('../../moment.js');
require('../views/timeline-items/cross-referenced-event-view.js');
require('../views/issueish-badge.js');
require('../views/issueish-link.js');
require('electron');
require('../items/issueish-detail-item.js');
require('../views/timeline-items/issue-comment-view.js');
require('../views/github-dotcom-markdown.js');
require('../atom/commands.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../queries/keys.js');
require('../items/user-mention-tooltip-item.js');
require('../periodic-refresher.js');
require('./pr-timeline-controller.js');
require('../views/timeline-items/commit-comment-thread-view.js');
require('../views/timeline-items/commit-comment-view.js');
require('../views/timeline-items/commits-view.js');
require('../views/timeline-items/commit-view.js');
require('../views/timeline-items/head-ref-force-pushed-event-view.js');
require('../views/timeline-items/merged-event-view.js');
require('../views/timeline-items/pull-request-review-view.js');
require('../models/review-state.js');
require('../containers/pr-changed-files-container.js');
require('./multi-file-patch-controller.js');
require('../../git-shell-out-strategy.js');
require('@electron/remote');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../models/patch/file.js');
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
require('../views/multi-file-patch-view.js');
require('../atom/atom-text-editor.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('./comment-gutter-decoration-controller.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../views/file-patch-header-view.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../views/hunk-header-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');
require('../containers/pr-patch-container.js');
require('../models/patch/filter.js');
require('../views/checkout-button.js');
require('../views/issueish-timeline-view.js');
require('../views/pr-commits-view.js');
require('../views/pr-commit-view.js');
require('../../index5.js');
require('../views/pr-statuses-view.js');
require('../models/build-status.js');
require('../hooks/use-pr-checks.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../views/check-run-view.js');
require('../views/check-suite-view.js');
require('../views/pr-status-context-view.js');
require('../views/status-donut-chart.js');
require('../views/donut-chart.js');
require('../views/reviews-footer-view.js');
require('../models/enableable-operation.js');
require('../models/pull-request-checkout.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div>Issue/PR #<!> not found`);
// const DEBUG = true;
// const CONSOLE = new Console('[IssueishDetailController]', { enabled: DEBUG });
const ISSUEISH_DETAIL_CONTROLLER_REPOSITORY = lib_graphql_index.graphql(`
    fragment issueishDetailController_repository on Repository {
      ...issueDetailView_repository
      ...prCheckoutController_repository
      ...prDetailView_repository
      name
      owner {
        login
      }
      # issue: issueOrPullRequest(number: $issueishNumber) {
      #   __typename
      #   ... on Issue {
      #     title
      #     number
      #     ...issueDetailView_issue
      #   }
      # }
      # pullRequest: issueOrPullRequest(number: $issueishNumber) {
      #   __typename
      #   ... on PullRequest {
      #     title
      #     number
      #     ...prCheckoutController_pullRequest
      #     ...prDetailView_pullRequest
      #   }
      # }
      issueish: issueOrPullRequest(number: $issueishNumber) {
        __typename
        ... on Issue {
          title
          number
          ...issueDetailView_issue
        }
        ... on PullRequest {
          title
          number
          ...prCheckoutController_pullRequest
          ...prDetailView_pullRequest
        }
      }
    }
  `, [lib_views_issueDetailView.ISSUE_DETAIL_VIEW_REPOSITORY, lib_views_issueDetailView.ISSUE_DETAIL_VIEW_ISSUE, lib_controllers_prCheckoutController.PR_CHECKOUT_CONTROLLER_REPOSITORY, lib_views_prDetailView.PR_DETAIL_VIEW_REPOSITORY, lib_controllers_prCheckoutController.PR_CHECKOUT_CONTROLLER_PULL_REQUEST, lib_views_prDetailView.PR_DETAIL_VIEW_PULL_REQUEST]);
function IssueishDetailController(props) {
  const {
    workspace
  } = lib_atomEnvironment.useAtom();
  const fragment = () => lib_graphql_index.readFragment(ISSUEISH_DETAIL_CONTROLLER_REPOSITORY, props.repository);
  const typename = () => {
    return fragment()?.issueish?.__typename ?? null;
  };
  // Each narrows the issueish to one type, or returns `null`.
  const issue = () => {
    let issueish = fragment()?.issueish;
    return issueish?.__typename === 'Issue' ? issueish : null;
  };
  const pullRequest = () => {
    let issueish = fragment()?.issueish;
    return issueish?.__typename === 'PullRequest' ? issueish : null;
  };
  const openCommit = async ({
    sha
  }) => {
    if (!props.workdirPath) throw new Error('No workdir path');
    const uri = lib_items_commitDetailItem.buildURI(props.workdirPath, sha);
    return await workspace.open(uri, {
      pending: true
    });
  };
  const openReviews = async () => {
    if (typename() !== 'PullRequest' || !props.workdirPath) {
      throw new Error('Cannot open review');
    }
    const uri = lib_items_reviewsItem.buildURI({
      host: props.endpoint.getHost(),
      owner: fragment()?.owner.login ?? '',
      repo: fragment()?.name ?? '',
      number: String(props.issueishNumber),
      workdir: props.workdirPath
    });
    return await workspace.open(uri);
  };
  const prCheckoutPullRequest = () => {
    let frag = fragment();
    return frag.issueish?.__typename === 'Issue' ? null : frag.issueish;
  };
  // let fragment = readFragment(
  //   ISSUEISH_DETAIL_CONTROLLER_REPOSITORY,
  //   props.repository
  // );
  // let prCheckoutControllerPullRequestFragment = () => {
  //   if (!props.repository) return null;
  //   let candidateFragment = readFragment(
  //     PR_CHECKOUT_CONTROLLER_PULL_REQUEST,
  //     fragment().issueish
  //   );
  //   if (!candidateFragment) return null;
  //   if (candidateFragment.__typename === 'Issue') {
  //     return null;
  //   }
  //   return candidateFragment;
  // };
  // ...
  // {
  /* <Show when={narrow(result, v => 'msg' in v)}>{success =>
    <ShowSuccess success={success()} />
  }</Show> */
  // }
  // ...
  solid.createEffect(() => {
    const repo = fragment();
    const issueish = repo?.issueish;
    if (!repo || !issueish) return;
    const prefix = issueish.__typename === 'PullRequest' ? 'PR:' : 'Issue:';
    props.onTitleChange(`${prefix} ${repo.owner.login}/${repo.name}#${issueish.number} — ${issueish.title}`);
  });
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return !fragment() || !issue() && !pullRequest();
        },
        get children() {
          var _el$ = _tmpl$(),
            _el$2 = _el$.firstChild,
            _el$4 = _el$2.nextSibling;
            _el$4.nextSibling;
          web.insert(_el$, () => props.issueishNumber, _el$4);
          return _el$;
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return issue();
        },
        children: issueish => solid.createComponent(lib_views_issueDetailView.default, {
          get repository() {
            return fragment();
          },
          get issue() {
            return issueish();
          },
          get switchToIssueish() {
            return props.switchToIssueish;
          },
          get refresh() {
            return props.refresh;
          },
          get isRefreshing() {
            return props.isRefreshing;
          }
        })
      }), solid.createComponent(solid.Match, {
        get when() {
          return web.memo(() => !!prCheckoutPullRequest())() && pullRequest();
        },
        children: pr => solid.createComponent(lib_controllers_prCheckoutController.default, {
          get repository() {
            return fragment();
          },
          get pullRequest() {
            return prCheckoutPullRequest();
          },
          get localRepository() {
            return props.localRepository;
          },
          get isAbsent() {
            return props.isAbsent;
          },
          get isLoading() {
            return props.isLoading;
          },
          get isPresent() {
            return props.isPresent;
          },
          get isMerging() {
            return props.isMerging;
          },
          get isRebasing() {
            return props.isRebasing;
          },
          get branches() {
            return props.branches;
          },
          get remotes() {
            return props.remotes;
          },
          children: checkoutOperation => solid.createComponent(lib_views_prDetailView.default, {
            get repository() {
              return props.repository;
            },
            get pullRequest() {
              return pr();
            },
            get refresh() {
              return props.refresh;
            },
            get isRefreshing() {
              return props.isRefreshing;
            },
            checkoutOperation: checkoutOperation,
            get localRepository() {
              return props.localRepository;
            },
            get reviewCommentsLoading() {
              return props.reviewCommentsLoading;
            },
            get reviewCommentsTotalCount() {
              return props.reviewCommentsTotalCount;
            },
            get reviewCommentsResolvedCount() {
              return props.reviewCommentsResolvedCount;
            },
            get reviewCommentThreads() {
              return props.reviewCommentThreads;
            },
            get endpoint() {
              return props.endpoint;
            },
            openCommit: openCommit,
            openReviews: openReviews,
            get switchToIssueish() {
              return props.switchToIssueish;
            },
            get destroy() {
              return props.destroy;
            },
            get itemType() {
              return props.itemType;
            },
            get refEditor() {
              return props.refEditor;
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
            get workdirPath() {
              return props.workdirPath;
            }
          })
        })
      })];
    }
  });
}

exports.ISSUEISH_DETAIL_CONTROLLER_REPOSITORY = ISSUEISH_DETAIL_CONTROLLER_REPOSITORY;
exports.default = IssueishDetailController;
