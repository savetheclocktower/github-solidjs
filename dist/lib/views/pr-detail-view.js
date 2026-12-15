'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var lib_atom_ui_tabs = require('../../tabs.js');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_controllers_emojiReactionsController = require('../controllers/emoji-reactions-controller.js');
var lib_controllers_prCheckoutController = require('../controllers/pr-checkout-controller.js');
var lib_controllers_prTimelineController = require('../controllers/pr-timeline-controller.js');
var lib_containers_prChangedFilesContainer = require('../containers/pr-changed-files-container.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_items_issueishDetailItem = require('../items/issueish-detail-item.js');
var lib_periodicRefresher = require('../periodic-refresher.js');
var lib_views_checkoutButton = require('./checkout-button.js');
var lib_views_githubDotcomMarkdown = require('./github-dotcom-markdown.js');
var lib_views_issueishBadge = require('./issueish-badge.js');
var lib_views_issueishTimelineView = require('./issueish-timeline-view.js');
var lib_views_prCommitsView = require('./pr-commits-view.js');
var lib_views_prStatusesView = require('./pr-statuses-view.js');
var lib_views_queryErrorView = require('./query-error-view.js');
var lib_views_reviewsFooterView = require('./reviews-footer-view.js');
require('../../_commonjsHelpers.js');
require('../mutations/add-reaction.js');
require('../../index3.js');
require('../../use-github-client.js');
require('../../graphql.web.js');
require('../../console.js');
require('../atom-environment.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('fs');
require('atom');
require('../../index.js');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('./offline-view.js');
require('../mutations/remove-reaction.js');
require('./emoji-reactions-view.js');
require('../atom/tooltip.js');
require('../controllers/reaction-picker-controller.js');
require('./reaction-picker-view.js');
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
require('crypto');
require('../models/patch/file.js');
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
require('./git-timings-view.js');
require('../queries/keys.js');
require('./timeline-items/commit-comment-thread-view.js');
require('./timeline-items/commit-comment-view.js');
require('./time-ago.js');
require('../../moment.js');
require('./timeline-items/commits-view.js');
require('./timeline-items/commit-view.js');
require('./timeline-items/cross-referenced-events-view.js');
require('./timeline-items/cross-referenced-event-view.js');
require('./issueish-link.js');
require('./timeline-items/head-ref-force-pushed-event-view.js');
require('./timeline-items/issue-comment-view.js');
require('./timeline-items/merged-event-view.js');
require('./timeline-items/pull-request-review-view.js');
require('../models/review-state.js');
require('../controllers/multi-file-patch-controller.js');
require('./multi-file-patch-view.js');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('../controllers/comment-gutter-decoration-controller.js');
require('../items/reviews-item.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('./file-patch-header-view.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('./hunk-header-view.js');
require('../../keystroke.js');
require('./loading-view.js');
require('../containers/pr-patch-container.js');
require('../models/patch/filter.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('./pr-commit-view.js');
require('../emoji.js');
require('../models/build-status.js');
require('../hooks/use-pr-checks.js');
require('../accumulators/accumulator.js');
require('./check-run-view.js');
require('./check-suite-view.js');
require('./pr-status-context-view.js');
require('./status-donut-chart.js');
require('./donut-chart.js');

var _tmpl$ = /*#__PURE__*/web.template(`<span class=github-tab-count>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=github-IssueishDetailView-overview>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class=github-IssueishDetailView-buildStatus>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<div class="github-IssueishDetailView native-key-bindings"><div class=github-IssueishDetailView-container><header class=github-IssueishDetailView-header><div class=github-IssueishDetailView-headerColumn><a class=github-IssueishDetailView-avatar><img class=github-IssueishDetailView-avatarImage></a></div><div class="github-IssueishDetailView-headerColumn is-flexible"><div class="github-IssueishDetailView-headerRow is-fullwidth"><a class=github-IssueishDetailView-title></a></div><div class=github-IssueishDetailView-headerRow><a class=github-IssueishDetailView-headerLink title="open on GitHub.com">/<!>#</a><span class=github-IssueishDetailView-headerStatus></span></div><div class=github-IssueishDetailView-headerRow><span class=github-IssueishDetailView-meta><code class=github-IssueishDetailView-baseRefName></code> ‹ <code class=github-IssueishDetailView-headRefName></code></span></div></div><div class=github-IssueishDetailView-headerColumn>`);
const PR_DETAIL_VIEW_REPOSITORY = lib_graphql_index.graphql(`
  fragment prDetailView_repository on Repository {
    __typename
    id
    name
    owner {
      login
    }
  }
`);
const PR_DETAIL_VIEW_PULL_REQUEST = lib_graphql_index.graphql(`
    fragment prDetailView_pullRequest on PullRequest {
      id
      __typename
      url
      isCrossRepository
      changedFiles
      state
      number
      title
      bodyHTML
      baseRefName
      headRefName
      countedCommits: commits {
        totalCount
      }
      author {
        login
        avatarUrl
        url
      }

      ...prCommitsView_pullRequest
      ...prStatusesView_pullRequest
      # ...prTimelineController_pullRequest
      ...emojiReactionsController_reactable
    }
  `, [lib_views_prCommitsView.PR_COMMITS_VIEW_PULL_REQUEST, lib_views_prStatusesView.PR_STATUSES_VIEW_PULL_REQUEST, lib_controllers_emojiReactionsController.EMOJI_REACTIONS_CONTROLLER_REACTABLE]);
function PullRequestDetailView(props) {
  const reportQueryError = lib_views_queryErrorView.useReportQueryError();
  // Ignore a refresh requested while one is still running.
  const refresh = () => {
    if (props.isRefreshing) return Promise.resolve();
    return props.refresh().catch(err => {
      reportQueryError('Unable to refresh pull request details', err);
    });
  };
  const repo = () => lib_graphql_index.readFragment(PR_DETAIL_VIEW_REPOSITORY, props.repository);
  const pr = () => lib_graphql_index.readFragment(PR_DETAIL_VIEW_PULL_REQUEST, props.pullRequest);
  const author = () => pr().author || lib_helpers.GHOST_USER;
  const onBranch = () => props.checkoutOperation.why() === lib_controllers_prCheckoutController.CHECKOUT_STATES.CURRENT;
  // Auto-refresh is disabled for now until pagination is handled.
  let refresher = new lib_periodicRefresher(PullRequestDetailView, {
    interval: () => 5 * 60 * 1000,
    getCurrentId: () => pr().id,
    refresh,
    minimumIntervalPerId: 2 * 60 * 1000
  });
  solid.onCleanup(() => refresher.destroy());
  const timeline = lib_controllers_prTimelineController.usePullRequestTimeline(() => pr().url);
  const handleRefreshClick = event => {
    event.preventDefault();
    refresher?.refreshNow(true);
  };
  const refreshButtonClassNames = () => index.cx('github-IssueishDetailView-headerRefreshButton', {
    refreshing: props.isRefreshing
  });
  return (() => {
    var _el$ = _tmpl$4(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.firstChild,
      _el$5 = _el$4.firstChild,
      _el$6 = _el$5.firstChild,
      _el$7 = _el$4.nextSibling,
      _el$8 = _el$7.firstChild,
      _el$9 = _el$8.firstChild,
      _el$0 = _el$8.nextSibling,
      _el$1 = _el$0.firstChild,
      _el$10 = _el$1.firstChild,
      _el$12 = _el$10.nextSibling;
      _el$12.nextSibling;
      var _el$13 = _el$1.nextSibling,
      _el$14 = _el$0.nextSibling,
      _el$15 = _el$14.firstChild,
      _el$16 = _el$15.firstChild,
      _el$17 = _el$16.nextSibling,
      _el$18 = _el$17.nextSibling,
      _el$19 = _el$7.nextSibling;
    web.insert(_el$9, () => pr().title);
    web.insert(_el$0, solid.createComponent(lib_views_issueishBadge, {
      "class": "github-IssueishDetailView-headerBadge",
      get type() {
        return pr().__typename;
      },
      get state() {
        return pr().state;
      }
    }), _el$1);
    web.insert(_el$0, solid.createComponent(lib_atom_octicon, {
      icon: "repo-sync",
      get ["class"]() {
        return refreshButtonClassNames();
      },
      onClick: handleRefreshClick
    }), _el$1);
    web.insert(_el$1, () => repo().owner.login, _el$10);
    web.insert(_el$1, () => repo().name, _el$12);
    web.insert(_el$1, () => pr().number, null);
    web.insert(_el$13, solid.createComponent(lib_views_prStatusesView.default, {
      get pullRequest() {
        return pr();
      },
      displayType: "check",
      get switchToIssueish() {
        return props.switchToIssueish;
      }
    }));
    web.insert(_el$16, (() => {
      var _c$ = web.memo(() => !!pr().isCrossRepository);
      return () => _c$() ? `${repo().owner.login}/${pr().baseRefName}` : pr().baseRefName;
    })());
    web.insert(_el$18, (() => {
      var _c$2 = web.memo(() => !!pr().isCrossRepository);
      return () => _c$2() ? `${author().login}/${pr().headRefName}` : pr().headRefName;
    })());
    web.insert(_el$19, solid.createComponent(lib_views_checkoutButton, {
      get checkoutOperation() {
        return props.checkoutOperation;
      },
      classNamePrefix: "github-IssueishDetailView-checkoutButton--",
      "class": "github-IssueishDetailView-checkoutButton"
    }));
    web.insert(_el$2, solid.createComponent(lib_atom_ui_tabs.tabs_exports.Root, {
      "class": "github-tabs",
      get value() {
        return lib_items_issueishDetailItem.SubTab[props.selectedTab];
      },
      onValueChange: details => {
        props.onTabSelected(lib_items_issueishDetailItem.SubTab[details.value]);
      },
      get children() {
        return [solid.createComponent(lib_atom_ui_tabs.TabList, {
          "class": "github-tablist",
          get children() {
            return [solid.createComponent(lib_atom_ui_tabs.tabs_exports.Trigger, {
              "class": "github-tab",
              get value() {
                return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.OVERVIEW];
              },
              get children() {
                return [solid.createComponent(lib_atom_octicon, {
                  icon: "info",
                  "class": "github-tab-icon"
                }), "Overview"];
              }
            }), solid.createComponent(lib_atom_ui_tabs.tabs_exports.Trigger, {
              "class": "github-tab",
              get value() {
                return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.BUILD_STATUS];
              },
              get children() {
                return [solid.createComponent(lib_atom_octicon, {
                  icon: "checklist",
                  "class": "github-tab-icon"
                }), "Build Status"];
              }
            }), solid.createComponent(lib_atom_ui_tabs.tabs_exports.Trigger, {
              "class": "github-tab",
              get value() {
                return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.COMMITS];
              },
              get children() {
                return [solid.createComponent(lib_atom_octicon, {
                  icon: "git-commit",
                  "class": "github-tab-icon"
                }), "Commits", (() => {
                  var _el$20 = _tmpl$();
                  web.insert(_el$20, () => pr().countedCommits?.totalCount ?? '');
                  return _el$20;
                })()];
              }
            }), solid.createComponent(lib_atom_ui_tabs.tabs_exports.Trigger, {
              "class": "github-tab",
              get value() {
                return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.FILES];
              },
              get children() {
                return [solid.createComponent(lib_atom_octicon, {
                  icon: "diff",
                  "class": "github-tab-icon"
                }), "Files", (() => {
                  var _el$21 = _tmpl$();
                  web.insert(_el$21, () => pr().changedFiles);
                  return _el$21;
                })()];
              }
            })];
          }
        }), solid.createComponent(lib_atom_ui_tabs.tabs_exports.Content, {
          "class": "github-tab-panel",
          get value() {
            return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.OVERVIEW];
          },
          get children() {
            var _el$22 = _tmpl$2();
            web.insert(_el$22, solid.createComponent(lib_views_githubDotcomMarkdown.GithubDotcomMarkdown, {
              get html() {
                return pr().bodyHTML || '<em>No description provided.</em>';
              },
              get switchToIssueish() {
                return props.switchToIssueish;
              }
            }), null);
            web.insert(_el$22, solid.createComponent(lib_controllers_emojiReactionsController.default, {
              get reactable() {
                return pr();
              }
            }), null);
            web.insert(_el$22, solid.createComponent(solid.Show, {
              get when() {
                return timeline.pullRequest();
              },
              children: issueish => solid.createComponent(lib_views_issueishTimelineView, {
                get edges() {
                  return timeline.edges();
                },
                get issueish() {
                  return issueish();
                },
                get hasMore() {
                  return timeline.hasMore();
                },
                get isLoadingMore() {
                  return timeline.isLoadingMore();
                },
                get loadMore() {
                  return timeline.loadMore;
                },
                get switchToIssueish() {
                  return props.switchToIssueish;
                },
                get onBranch() {
                  return onBranch();
                },
                get openCommit() {
                  return props.openCommit;
                },
                get openReviews() {
                  return props.openReviews;
                }
              })
            }), null);
            return _el$22;
          }
        }), solid.createComponent(lib_atom_ui_tabs.tabs_exports.Content, {
          "class": "github-tab-panel",
          get value() {
            return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.BUILD_STATUS];
          },
          get children() {
            var _el$23 = _tmpl$3();
            web.insert(_el$23, solid.createComponent(lib_views_prStatusesView.default, {
              get pullRequest() {
                return pr();
              },
              displayType: "full",
              get switchToIssueish() {
                return props.switchToIssueish;
              }
            }));
            return _el$23;
          }
        }), solid.createComponent(lib_atom_ui_tabs.tabs_exports.Content, {
          "class": "github-tab-panel",
          get value() {
            return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.COMMITS];
          },
          get children() {
            return solid.createComponent(lib_views_prCommitsView.default, {
              get pullRequest() {
                return pr();
              },
              get onBranch() {
                return onBranch();
              },
              get openCommit() {
                return props.openCommit;
              }
            });
          }
        }), solid.createComponent(lib_atom_ui_tabs.tabs_exports.Content, {
          "class": "github-tab-panel github-IssueishDetailView-filesChanged",
          get value() {
            return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.FILES];
          },
          get children() {
            return solid.createComponent(lib_containers_prChangedFilesContainer, {
              get localRepository() {
                return props.localRepository;
              },
              get owner() {
                return repo().owner.login;
              },
              get repo() {
                return repo().name;
              },
              get number() {
                return pr().number;
              },
              get endpoint() {
                return props.endpoint;
              },
              get reviewCommentsLoading() {
                return props.reviewCommentsLoading;
              },
              get reviewCommentThreads() {
                return props.reviewCommentThreads;
              },
              get isRefreshing() {
                return props.isRefreshing;
              },
              get workdirPath() {
                return props.workdirPath;
              },
              get itemType() {
                return props.itemType;
              },
              get refEditor() {
                return props.refEditor;
              },
              get destroy() {
                return props.destroy;
              },
              get initChangedFilePath() {
                return props.initChangedFilePath;
              },
              get initChangedFilePosition() {
                return props.initChangedFilePosition;
              },
              get onOpenFilesTab() {
                return props.onOpenFilesTab;
              }
            });
          }
        })];
      }
    }), null);
    web.insert(_el$2, solid.createComponent(lib_views_reviewsFooterView, {
      get commentsResolved() {
        return props.reviewCommentsResolvedCount;
      },
      get totalComments() {
        return props.reviewCommentsTotalCount;
      },
      get openReviews() {
        return props.openReviews;
      },
      get pullRequestURL() {
        return `${pr().url}/files`;
      }
    }), null);
    solid.createRenderEffect(_p$ => {
      var _v$ = author().url,
        _v$2 = author().avatarUrl,
        _v$3 = author().login,
        _v$4 = author().login,
        _v$5 = pr().url,
        _v$6 = pr().url;
      _v$ !== _p$.e && web.setAttribute(_el$5, "href", _p$.e = _v$);
      _v$2 !== _p$.t && web.setAttribute(_el$6, "src", _p$.t = _v$2);
      _v$3 !== _p$.a && web.setAttribute(_el$6, "title", _p$.a = _v$3);
      _v$4 !== _p$.o && web.setAttribute(_el$6, "alt", _p$.o = _v$4);
      _v$5 !== _p$.i && web.setAttribute(_el$9, "href", _p$.i = _v$5);
      _v$6 !== _p$.n && web.setAttribute(_el$1, "href", _p$.n = _v$6);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined,
      o: undefined,
      i: undefined,
      n: undefined
    });
    return _el$;
  })();
}

exports.PR_DETAIL_VIEW_PULL_REQUEST = PR_DETAIL_VIEW_PULL_REQUEST;
exports.PR_DETAIL_VIEW_REPOSITORY = PR_DETAIL_VIEW_REPOSITORY;
exports.default = PullRequestDetailView;
