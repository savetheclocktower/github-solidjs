'use strict';

var index$3 = require('./index8.js');
var index$2 = require('./index5.js');
var lib_graphql_index = require('./lib/graphql/index.js');
var lib_gitPromptServer = require('./worker-manager.js');
var lib_hooks_useGithubClient = require('./lib/hooks/use-github-client.js');
var lib_queries_keys = require('./lib/queries/keys.js');
var web = require('./web.js');
var solid = require('./solid.js');
var lib_atom_octicon = require('./lib/atom/octicon.js');
var lib_models_buildStatus = require('./lib/models/build-status.js');
var atom$1 = require('atom');
var index = require('./index4.js');
var lib_items_issueishTooltipItem = require('./lib/items/issueish-tooltip-item.js');
var lib_items_userMentionTooltipItem = require('./lib/items/user-mention-tooltip-item.js');
var require$$0 = require('electron');
var url = require('url');
var lib_atom_paneItem = require('./lib/atom/pane-item.js');
var lib_models_endpoint = require('./lib/models/endpoint.js');
var lib_models_repository = require('./lib/models/repository.js');
var index$1 = require('./index2.js');
var lib_items_commitDetailItem = require('./lib/items/commit-detail-item.js');
var lib_models_modelObserver = require('./lib/models/model-observer.js');
var path = require('path');
var lib_mutations_addPrReview = require('./lib/mutations/add-pr-review.js');
var lib_mutations_addPrReviewComment = require('./lib/mutations/add-pr-review-comment.js');
var lib_mutations_resolveReviewThread = require('./lib/mutations/resolve-review-thread.js');
var lib_mutations_submitPrReview = require('./lib/mutations/submit-pr-review.js');
var lib_mutations_unresolveReviewThread = require('./lib/mutations/unresolve-review-thread.js');
var lib_views_queryErrorView = require('./lib/views/query-error-view.js');
var eventKit = require('./event-kit.js');
var lib_atom_commands = require('./lib/atom/commands.js');
var lib_controllers_prCheckoutController = require('./lib/controllers/pr-checkout-controller.js');
var lib_views_actionableReviewView = require('./lib/views/actionable-review-view.js');
var lib_views_checkoutButton = require('./lib/views/checkout-button.js');
var lib_views_timeAgo = require('./lib/views/time-ago.js');
var lib_hooks_useGithubLogin = require('./lib/hooks/use-github-login.js');
var lib_shared_keytarStrategy = require('./lib/shared/keytar-strategy.js');
var lib_views_errorView = require('./lib/views/error-view.js');
var lib_views_githubLoginView = require('./lib/views/github-login-view.js');
var lib_views_loadingView = require('./lib/views/loading-view.js');
var lib_containers_aggregatedReviewsContainer = require('./lib/containers/aggregated-reviews-container.js');
var lib_containers_commentPositioningContainer = require('./lib/containers/comment-positioning-container.js');
var lib_containers_prPatchContainer = require('./lib/containers/pr-patch-container.js');
var lib_utils_console = require('./lib/utils/console.js');
var lib_views_issueDetailView = require('./lib/views/issue-detail-view.js');
var lib_controllers_emojiReactionsController = require('./lib/controllers/emoji-reactions-controller.js');
var lib_periodicRefresher = require('./lib/periodic-refresher.js');
var lib_views_issueishBadge = require('./lib/views/issueish-badge.js');
var lib_views_prCommitsView = require('./lib/views/pr-commits-view.js');
var lib_accumulators_accumulator = require('./lib/accumulators/accumulator.js');
var lib_views_prStatusContextView = require('./lib/views/pr-status-context-view.js');
var lib_views_statusDonutChart = require('./lib/views/status-donut-chart.js');
var lib_views_reviewsFooterView = require('./lib/views/reviews-footer-view.js');

function _interopNamespaceDefault(e) {
    var n = Object.create(null);
    if (e) {
        Object.keys(e).forEach(function (k) {
            if (k !== 'default') {
                var d = Object.getOwnPropertyDescriptor(e, k);
                Object.defineProperty(n, k, d.get ? d : {
                    enumerable: true,
                    get: function () { return e[k]; }
                });
            }
        });
    }
    n.default = e;
    return Object.freeze(n);
}

var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);

var _tmpl$$a = /*#__PURE__*/web.template(`<span class="github-Review-authorAssociationBadge badge">`),
  _tmpl$7 = /*#__PURE__*/web.template(`<span class=github-Review-edited>&nbsp;•&nbsp;<a class=github-Review-edited>edited`),
  _tmpl$11 = /*#__PURE__*/web.template(`<div class=github-Reviews-emptyState><img src=atom://github/img/mona.svg alt="Mona the octocat in spaaaccee"class=github-Reviews-emptyImg><div class=github-Reviews-emptyText>pull request has no reviews</div><button class="github-Reviews-emptyCallToActionButton btn"><a>Start a new review`),
  _tmpl$12 = /*#__PURE__*/web.template(`<details class="github-Reviews-section summaries"><summary class=github-Reviews-header><span class=github-Reviews-title>Summaries</span></summary><main class=github-Reviews-container>`),
  _tmpl$13 = /*#__PURE__*/web.template(`<div class=github-Reviews><header class=github-Reviews-topHeader><span class="icon icon-comment-discussion"></span><span class=github-Reviews-headerTitle>Reviews for&nbsp;<span class=github-Reviews-clickable>/<!>#</span></span><button></button></header><div class=github-Reviews-list>`),
  _tmpl$14 = /*#__PURE__*/web.template(`<div class=github-ReviewSummary>`),
  _tmpl$15 = /*#__PURE__*/web.template(`<header class=github-Review-header><div class=github-Review-header-authorData><span></span><img class=github-ReviewSummary-avatar><a class=github-ReviewSummary-username></a><span class=github-ReviewSummary-type>`),
  _tmpl$16 = /*#__PURE__*/web.template(`<main class=github-ReviewSummary-comment>`);
const REVIEW_DECISION_MAP = {
  APPROVED: {
    icon: 'icon-check',
    copy: 'approved these changes'
  },
  COMMENTED: {
    icon: 'icon-comment',
    copy: 'commented'
  },
  CHANGES_REQUESTED: {
    icon: 'icon-alert',
    copy: 'requested changes'
  }
};
function iconAndCopyForReviewState(state) {
  return REVIEW_DECISION_MAP[state] ?? {
    icon: '',
    copy: ''
  };
}
const authorAssociationText = {
  MEMBER: 'Member',
  OWNER: 'Owner',
  COLLABORATOR: 'Collaborator',
  CONTRIBUTOR: 'Contributor',
  FIRST_TIME_CONTRIBUTOR: 'First-time contributor',
  FIRST_TIMER: 'First-timer',
  NONE: null,
  MANNEQUIN: null
};
function ReviewsView(props) {
  const replyEditors = new Map();
  const threadHolders = new Map();
  const [isRefreshing, setIsRefreshing] = solid.createSignal(false);
  let subs = new eventKit.eventKitExports.CompositeDisposable();
  const renderAuthorAssociation = entity => {
    let text = authorAssociationText[entity.authorAssociation];
    if (!text) return null;
    return (() => {
      var _el$ = _tmpl$$a();
      web.insert(_el$, text);
      return _el$;
    })();
  };
  const scrollToThread = threadID => {
    let threadHolder = threadHolders.get(threadID);
    // @ts-ignore Non-standard
    threadHolder?.scrollIntoViewIfNeeded();
  };
  const switchToIssueish = async (owner, name, number) => {
    await props.openIssueish(owner, name, number);
  };
  const openIssueishLinkUrlInNewTab = url => {
    const {
      repoOwner,
      repoName,
      issueishNumber
    } = getDataFromGithubUrl(url);
    return props.openIssueish(repoOwner, repoName, issueishNumber);
  };
  const toggleSummaries = event => {
    event.preventDefault();
    if (props.summarySectionOpen) {
      props.hideSummaries();
    } else {
      props.showSummaries();
    }
  };
  const submitReply = (replyEditor, thread, lastComment) => {
    if (!replyEditor) {
      throw new Error('No reply editor');
    }
    if (!lastComment) {
      throw new Error('No parent comment');
    }
    let body = replyEditor.getText();
    const didSubmitComment = () => {
      replyEditor.setText('', {
        bypassReadOnly: true
      });
    };
    const didFailComment = () => {
      replyEditor.setText(body, {
        bypassReadOnly: true
      });
    };
    return props.addSingleComment(body, thread.id, lastComment.id, lastComment.path, lastComment.line,
    // lastComment.position,
    {
      didSubmitComment,
      didFailComment
    });
  };
  const submitCurrentComment = event => {
    if (!(event.currentTarget instanceof HTMLElement)) return;
    let threadID = event.currentTarget.dataset.threadID;
    if (!threadID) return null;
    let {
      thread,
      comments
    } = props.commentThreads.find(each => each.thread.id === threadID);
    let replyEditor = replyEditors.get(threadID);
    return submitReply(replyEditor, thread, lib_gitPromptServer.last(comments));
  };
  solid.onMount(() => {
    if (props.scrollToThreadID) {
      scrollToThread(props.scrollToThreadID);
    }
  });
  solid.createEffect(solid.on(() => props.scrollToThreadID, threadID => {
    if (!threadID) return;
    scrollToThread(threadID);
  }));
  const refresh = () => {
    if (isRefreshing()) return;
    setIsRefreshing(true);
    let sub;
    let result = props.refetch(() => {
      if (sub) subs.remove(sub);
      setIsRefreshing(false);
    });
    if (lib_gitPromptServer.isDisposable(result)) {
      sub = result;
      subs.add(sub);
    }
  };
  const [refRoot, setRefRoot] = solid.createSignal();
  const refreshButtonClassNames = () => index.classnames('github-Reviews-headerButton github-Reviews-clickable icon icon-repo-sync', {
    refreshing: isRefreshing()
  });
  function renderEditedLink(entity) {
    if (!entity.lastEditedAt) return null;
    return (() => {
      var _el$0 = _tmpl$7(),
        _el$1 = _el$0.firstChild,
        _el$10 = _el$1.nextSibling;
      solid.createRenderEffect(() => web.setAttribute(_el$10, "href", entity.url));
      return _el$0;
    })();
  }
  const renderReviewCommentThreads = () => {
    let commentThreads = props.commentThreads;
    if (commentThreads.length === 0) return null;
    commentThreads.filter(pair => pair.thread.isResolved);
    commentThreads.filter(pair => !pair.thread.isResolved);
  };
  const renderEmptyState = () => {
    let {
      number,
      repo,
      owner
    } = props;
    // TODO: Make open the review flow in Pulsar instead of on GitHub
    const pullRequestURL = `https://www.github.com/${owner}/${repo}/pull/${number}/files/`;
    return (() => {
      var _el$37 = _tmpl$11(),
        _el$38 = _el$37.firstChild,
        _el$39 = _el$38.nextSibling,
        _el$40 = _el$39.nextSibling,
        _el$41 = _el$40.firstChild;
      web.setAttribute(_el$41, "href", pullRequestURL);
      return _el$37;
    })();
  };
  return (() => {
    var _el$42 = _tmpl$13(),
      _el$43 = _el$42.firstChild,
      _el$44 = _el$43.firstChild,
      _el$45 = _el$44.nextSibling,
      _el$46 = _el$45.firstChild,
      _el$47 = _el$46.nextSibling,
      _el$48 = _el$47.firstChild,
      _el$50 = _el$48.nextSibling;
      _el$50.nextSibling;
      var _el$51 = _el$45.nextSibling,
      _el$52 = _el$43.nextSibling;
    web.use(setRefRoot, _el$42);
    web.insert(_el$42, solid.createComponent(lib_atom_commands.default, {
      get registry() {
        return props.commands;
      },
      get target() {
        return refRoot();
      },
      get children() {
        return [solid.createComponent(lib_atom_commands.Command, {
          command: "github:more-context",
          get callback() {
            return props.moreContext;
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github:less-context",
          get callback() {
            return props.lessContext;
          }
        })];
      }
    }), _el$43);
    web.insert(_el$42, solid.createComponent(lib_atom_commands.default, {
      get registry() {
        return props.commands;
      },
      target: ".github-Review-reply",
      get children() {
        return solid.createComponent(lib_atom_commands.Command, {
          command: "github:submit-comment",
          callback: submitCurrentComment
        });
      }
    }), _el$43);
    web.addEventListener(_el$47, "click", props.openPR, true);
    web.insert(_el$47, () => props.owner, _el$48);
    web.insert(_el$47, () => props.repo, _el$50);
    web.insert(_el$47, () => props.number, null);
    _el$51.$$click = refresh;
    web.insert(_el$43, solid.createComponent(lib_views_checkoutButton, {
      get checkoutOperation() {
        return props.checkoutOperation;
      },
      classNamePrefix: "github-Reviews-checkoutButton--",
      "class": "github-Reviews-headerButton"
    }), null);
    web.insert(_el$52, solid.createComponent(solid.Switch, {
      get fallback() {
        return renderEmptyState();
      },
      get children() {
        return solid.createComponent(solid.Match, {
          get when() {
            return props.summaries.length > 0;
          },
          get children() {
            var _el$53 = _tmpl$12(),
              _el$54 = _el$53.firstChild,
              _el$55 = _el$54.nextSibling;
            _el$54.$$click = toggleSummaries;
            web.insert(_el$55, solid.createComponent(solid.For, {
              get each() {
                return props.summaries;
              },
              children: review => {
                let {
                  icon,
                  copy
                } = iconAndCopyForReviewState(review.state);
                // Filter non-actionable empty summary comments from this
                // view.
                if (review.state === 'PENDING' || review.state === 'COMMENTED' && review.bodyHTML === '') {
                  return null;
                }
                const author = review.author || lib_gitPromptServer.GHOST_USER;
                return (() => {
                  var _el$56 = _tmpl$14();
                  web.insert(_el$56, solid.createComponent(lib_views_actionableReviewView, {
                    originalContent: review,
                    get confirm() {
                      return props.confirm;
                    },
                    get commands() {
                      return props.commands;
                    },
                    get contentUpdater() {
                      return props.updateSummary;
                    },
                    render: showActionsMenu => {
                      return [(() => {
                        var _el$57 = _tmpl$15(),
                          _el$58 = _el$57.firstChild,
                          _el$59 = _el$58.firstChild,
                          _el$60 = _el$59.nextSibling,
                          _el$61 = _el$60.nextSibling,
                          _el$62 = _el$61.nextSibling;
                        web.className(_el$59, `github-ReviewSummary-icon icon ${icon}`);
                        web.insert(_el$61, () => author.login);
                        web.insert(_el$62, copy);
                        web.insert(_el$58, () => renderEditedLink(review), null);
                        web.insert(_el$58, () => renderAuthorAssociation(review), null);
                        web.insert(_el$57, solid.createComponent(lib_views_timeAgo, {
                          "class": "github-ReviewSummary-timeAgo",
                          get time() {
                            return review.submittedAt ?? '';
                          },
                          displayStyle: "short"
                        }), null);
                        web.insert(_el$57, solid.createComponent(lib_atom_octicon, {
                          icon: "ellipses",
                          "class": "github-Review-actionsMenu",
                          onClick: event => showActionsMenu(event, review, review.author)
                        }), null);
                        solid.createRenderEffect(_p$ => {
                          var _v$0 = author.avatarUrl,
                            _v$1 = author.login,
                            _v$10 = author.url;
                          _v$0 !== _p$.e && web.setAttribute(_el$60, "src", _p$.e = _v$0);
                          _v$1 !== _p$.t && web.setAttribute(_el$60, "alt", _p$.t = _v$1);
                          _v$10 !== _p$.a && web.setAttribute(_el$61, "href", _p$.a = _v$10);
                          return _p$;
                        }, {
                          e: undefined,
                          t: undefined,
                          a: undefined
                        });
                        return _el$57;
                      })(), (() => {
                        var _el$63 = _tmpl$16();
                        web.insert(_el$63, solid.createComponent(GithubDotcomMarkdown, {
                          get markdown() {
                            return review.bodyHTML;
                          },
                          switchToIssueish: switchToIssueish,
                          openIssueishLinkInNewTab: openIssueishLinkUrlInNewTab
                        }));
                        return _el$63;
                      })()];
                    }
                  }));
                  return _el$56;
                })();
              }
            }));
            solid.createRenderEffect(() => _el$53.open = props.summarySectionOpen);
            return _el$53;
          }
        });
      }
    }), null);
    web.insert(_el$52, renderReviewCommentThreads, null);
    solid.createRenderEffect(() => web.className(_el$51, refreshButtonClassNames()));
    return _el$42;
  })();
}
web.delegateEvents(["click"]);

// Milliseconds to update highlightedThreadIDs
const FLASH_DELAY = 1500;
const REVIEWS_CONTROLLER_REPOSITORY = lib_graphql_index.graphql(`
    fragment reviewsController_repository on Repository {
      ...prCheckoutController_repository
    }
  `, [lib_controllers_prCheckoutController.PR_CHECKOUT_CONTROLLER_REPOSITORY]);
const REVIEWS_CONTROLLER_VIEWER = lib_graphql_index.graphql(`
  fragment reviewsController_viewer on User {
    id
    login
    avatarUrl
  }
`);
const REVIEWS_CONTROLLER_PULL_REQUEST = lib_graphql_index.graphql(`
    fragment reviewsController_pullRequest on PullRequest {
      id
      ...prCheckoutController_pullRequest
    }
  `, [lib_controllers_prCheckoutController.PR_CHECKOUT_CONTROLLER_PULL_REQUEST]);
const ImmutableSet = {
  copy(existing) {
    return new Set(Array.from(existing));
  },
  add(existing, item) {
    let copied = this.copy(existing);
    copied.add(item);
    return copied;
  },
  delete(existing, item) {
    let copied = this.copy(existing);
    copied.delete(item);
    return copied;
  }
};
function ReviewsController(props) {
  const addReview = lib_mutations_addPrReview();
  const addReviewComment = lib_mutations_addPrReviewComment();
  const resolveReviewThread = lib_mutations_resolveReviewThread();
  const submitReview = lib_mutations_submitPrReview();
  const unresolveReviewThread = lib_mutations_unresolveReviewThread();
  const [contextLines, setContextLines] = solid.createSignal(4);
  const [postingToThreadID, setPostingToThreadID] = solid.createSignal(null);
  const [scrollToThreadID, setScrollToThreadID] = solid.createSignal(props.initThreadID);
  const [summarySectionOpen, setSummarySectionOpen] = solid.createSignal(true);
  const [commentSectionOpen, setCommentSectionOpen] = solid.createSignal(true);
  const [threadIDsOpen, setThreadIDsOpen] = solid.createSignal(new Set(props.initThreadID ? [props.initThreadID] : []));
  const [highlightedThreadIDs, setHighlightedThreadIDs] = solid.createSignal(new Set());
  const pr = () => lib_graphql_index.readFragment(REVIEWS_CONTROLLER_PULL_REQUEST, props.pullRequest);
  const repo = () => lib_graphql_index.readFragment(REVIEWS_CONTROLLER_REPOSITORY, props.repository);
  const openFile = async (filePath, lineNumber) => {
    await props.workspace.open(path__namespace.join(props.workdir, filePath), {
      initialLine: lineNumber - 1,
      initialColumn: 0,
      pending: true
    });
  };
  const openDiff = async (filePath, lineNumber) => {
    let item = await openPRDetailItem();
    // @ts-ignore TODO
    item.openFilesTab({
      changedFilePath: filePath,
      changedFilePosition: lineNumber
    });
  };
  const openPR = async () => {
    await openPRDetailItem();
  };
  const openPRDetailItem = async () => {
    let uri = IssueishDetailItem.buildURI({
      host: props.endpoint.getHost(),
      owner: props.owner,
      repo: props.repo,
      number: props.number,
      workdir: props.workdir
    });
    return await props.workspace.open(uri, {
      pending: true,
      searchAllPanes: true
    });
  };
  const moreContext = () => {
    setContextLines(prev => prev + 1);
  };
  const lessContext = () => {
    setContextLines(prev => Math.max(prev - 1, 1));
  };
  const openIssueish = async (owner, repo, number) => {
    let host = props.endpoint.getHost();
    const localHasGithubRemote = await props.localRepository.hasGitHubRemote(host, owner, repo);
    const homeRepository = localHasGithubRemote ? props.localRepository : (await props.workdirContextPool.getMatchingContext(host, owner, repo))?.getRepository();
    if (!homeRepository) {
      throw new Error('No such repository');
    }
    const uri = IssueishDetailItem.buildURI({
      host,
      owner,
      repo,
      number,
      workdir: homeRepository.getWorkingDirectoryPath()
    });
    return props.workspace.open(uri, {
      pending: true,
      searchAllPanes: true
    });
  };
  const showSummaries = () => setSummarySectionOpen(true);
  const hideSummaries = () => setSummarySectionOpen(false);
  const showComments = () => setCommentSectionOpen(true);
  const hideComments = () => setCommentSectionOpen(false);
  const showThreadID = commentID => {
    setThreadIDsOpen(ImmutableSet.add(threadIDsOpen(), commentID));
  };
  const hideThreadID = commentID => {
    setThreadIDsOpen(ImmutableSet.delete(threadIDsOpen(), commentID));
  };
  const highlightThread = threadId => {
    setHighlightedThreadIDs(ImmutableSet.add(highlightedThreadIDs(), threadId));
    setTimeout(() => {
      setHighlightedThreadIDs(ImmutableSet.delete(highlightedThreadIDs(), threadId));
    }, FLASH_DELAY);
  };
  const resolveThread = async thread => {
    if (!thread.viewerCanResolve) return;
    // Optimistically hide the thread to avoid jankiness; if the operation
    // fails, the `onError` callback will revert it.
    hideThreadID(thread.id);
    try {
      resolveReviewThread.mutateAsync({
        threadId: thread.id
        // viewerID: props.viewer.id,
        // viewerLogin: props.viewer.login
      });
    } catch (err) {
      showThreadID(thread.id);
      console.error('Unable to resolve the comment thread:', err);
    }
  };
  const unresolveThread = async thread => {
    if (!thread.viewerCanUnresolve) return;
    try {
      unresolveReviewThread.mutateAsync({
        threadId: thread.id
        // viewerID: props.viewer.id,
        // viewerLogin: props.viewer.login
      });
      highlightThread(thread.id);
    } catch (err) {
      console.error('Unable to unresolve the comment thread:', err);
    }
  };
  const addSingleComment = async (commentBody, threadID, replyToID, commentPath, position, callbacks = {}) => {
    let pendingReviewID = null;
    try {
      setPostingToThreadID(threadID);
      // Starts a review. (A review isn't submitted until one includes the
      // `event` parameter to add a status.)
      const reviewResult = await addReview.mutateAsync({
        pullRequestId: pr().id
        // viewerID: props.viewer.id
      });
      const reviewID = reviewResult.reviewEdge?.node?.id;
      pendingReviewID = reviewID;
      const commentPromise = addReviewComment.mutateAsync({
        body: commentBody,
        // inReplyTo: replyToID,
        pullRequestReviewId: reviewID,
        pullRequestReviewThreadId: threadID
        // viewerID: props.viewer.id,
        // path: commentPath,
        // position
      });
      callbacks.didSubmitComment?.();
      await commentPromise;
      pendingReviewID = null;
      await submitReview.mutateAsync({
        event: 'COMMENT',
        pullRequestReviewId: reviewID
      });
    } catch (error) {
      callbacks.didFailComment?.();
      if (pendingReviewID !== null) {
        try {
          await Promise.reject('Unimplemented');
          // TODO
          // await deleteReviewMutation.mutateAsync({
          //   reviewID: pendingReviewID,
          //   pullRequestID: props.pullRequest.id
          // });
        } catch (e) {
          if (lib_views_queryErrorView.QueryError.is(error) && lib_views_queryErrorView.QueryError.is(e)) {
            error.addErrors(...(e.errors ?? []));
          } else {
            console.warn('Unable to delete pending review', e);
          }
        }
      }
      // TODO: Report error?
    } finally {
      setPostingToThreadID(null);
    }
  };
  const updateComment = async (commentId, commentBody) => {
    try {
      await Promise.reject('Unimplemented');
      // TODO
      // await updatePrReviewCommentMutation.mutateAsync({
      //   commentId,
      //   commentBody
      // });
    } catch (error) {
      // TODO: Report?
      throw error;
    }
  };
  const updateSummary = async (reviewId, reviewBody) => {
    try {
      await Promise.reject('Unimplemented');
      // TODO
      // await updatePrReviewSummaryMutation.mutateAsync({
      //   reviewId,
      //   reviewBody
      // });
    } catch (error) {
      // TODO: Report?
      throw error;
    }
  };
  solid.onMount(() => {
    let threadId = scrollToThreadID();
    if (threadId) {
      highlightThread(threadId);
    }
  });
  solid.createEffect(solid.on(() => props.initThreadID, currentID => {
    if (!currentID) {
      setScrollToThreadID(undefined);
    } else {
      setThreadIDsOpen(ImmutableSet.add(threadIDsOpen(), currentID));
      highlightThread(currentID);
      setCommentSectionOpen(true);
      setScrollToThreadID(currentID);
    }
  }));
  return solid.createComponent(lib_controllers_prCheckoutController.default, {
    get repository() {
      return repo();
    },
    get pullRequest() {
      return pr();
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
    children: checkoutOperation => {
      return solid.createComponent(ReviewsView, solid.mergeProps({
        checkoutOperation: checkoutOperation,
        get contextLines() {
          return contextLines();
        },
        get postingToThreadID() {
          return postingToThreadID() ?? undefined;
        },
        get summarySectionOpen() {
          return summarySectionOpen();
        },
        get commentSectionOpen() {
          return commentSectionOpen();
        },
        get threadIDsOpen() {
          return threadIDsOpen();
        },
        get highlightedThreadIDs() {
          return highlightedThreadIDs();
        },
        get scrollToThreadID() {
          return scrollToThreadID();
        },
        moreContext: moreContext,
        lessContext: lessContext,
        openFile: openFile,
        openDiff: openDiff,
        openPR: openPR,
        openIssueish: openIssueish,
        showSummaries: showSummaries,
        hideSummaries: hideSummaries,
        showComments: showComments,
        hideComments: hideComments,
        showThreadID: showThreadID,
        hideThreadID: hideThreadID,
        resolveThread: resolveThread,
        unresolveThread: unresolveThread,
        addSingleComment: addSingleComment,
        updateComment: updateComment,
        updateSummary: updateSummary
      }, props));
    }
  });
}

var _tmpl$$9 = /*#__PURE__*/web.template(`<p>Your token no longer has sufficient authorizations. Please re-authenticate and generate a new one.`),
  _tmpl$2$6 = /*#__PURE__*/web.template(`<p>Your token is longer valid for unknown reasons. Please re-authenticate and generate a new one`);
const QUERY$5 = lib_graphql_index.graphql(`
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
  `, [REVIEWS_CONTROLLER_REPOSITORY, REVIEWS_CONTROLLER_PULL_REQUEST, REVIEWS_CONTROLLER_VIEWER, lib_containers_aggregatedReviewsContainer.AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST]);
function useReviewsContainerQuery({
  owner,
  repo,
  number
}, queryOptions = () => ({})) {
  const params = () => ({
    repoOwner: owner,
    repoName: repo,
    prNumber: number,
    reviewCount: lib_gitPromptServer.PAGE_SIZE,
    threadCount: lib_gitPromptServer.PAGE_SIZE,
    commentCount: lib_gitPromptServer.PAGE_SIZE
  });
  const client = lib_hooks_useGithubClient.useGithubClient();
  return index$2.useQuery(() => ({
    queryKey: lib_queries_keys.KEYS.reviewsContainerQuery(owner, repo, number),
    async queryFn() {
      return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY$5, params());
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
              return _tmpl$$9();
            }
          });
        }
      }), solid.createComponent(solid.Match, {
        when: !tokenIsValid,
        get children() {
          return _tmpl$2$6();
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
    return index$1.pProps({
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
                          return solid.createComponent(ReviewsController, solid.mergeProps(props, aggregationResult, {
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

function ReviewsItemView(props) {
  const paneItemContextValue = solid.useContext(lib_atom_paneItem.PaneItemContext);
  if (!paneItemContextValue) {
    throw new Error('Must exist beneath a PaneItem component');
  }
  const {
    params,
    item
  } = paneItemContextValue;
  let derivedParams = () => {
    return {
      host: params.host,
      owner: params.owner,
      repo: params.repo,
      workdir: params.workdir,
      number: parseInt(params.number, 10)
    };
  };
  const title = () => `Reviews #${params.number}`;
  solid.createEffect(() => {
    item?.setTitle(title());
  });
  const [initThreadId, setInitThreadId] = solid.createSignal(null);
  if (item) {
    item.jumpToThread = id => {
      if (initThreadId() === id) {
        setInitThreadId(null);
      }
      setInitThreadId(id);
    };
  }
  const repository = () => {
    if (params.workdir.length === 0) return lib_models_repository.absent();
    return props.workdirContextPool.add(params.workdir).getRepository();
  };
  const endpoint = () => lib_models_endpoint.getEndpoint(params.host);
  return solid.createComponent(ReviewsContainer, solid.mergeProps({
    get endpoint() {
      return endpoint();
    },
    get repository() {
      return repository();
    },
    get initThreadID() {
      return initThreadId() ?? undefined;
    }
  }, derivedParams, props));
}
const ReviewsItem = {
  URI_PATTERN: 'atom-github://reviews/{host}/{owner}/{repo}/{number}?workdir={workdir}',
  buildURI({
    host,
    owner,
    repo,
    number,
    workdir
  }) {
    return 'atom-github://reviews/' + encodeURIComponent(host) + '/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + '/' + encodeURIComponent(number) + '?workdir=' + encodeURIComponent(workdir || '');
  },
  OVERRIDES: {
    getDefaultLocation() {
      return 'right';
    },
    getPreferredWidth() {
      return 400;
    }
  },
  View: ReviewsItemView
};

// src/utils/compose-refs.ts
var isRefFn = (ref) => typeof ref === "function";
var setRefs = (refs, node) => {
  for (const ref of refs) {
    if (isRefFn(ref)) {
      ref(node);
    }
  }
};
function composeRefs(...refs) {
  let node = null;
  solid.createEffect(() => {
    setRefs(refs, node);
  });
  return (el) => {
    node = el;
    setRefs(refs, el);
  };
}

// src/utils/create-split-props.ts
var createSplitProps = () => (props, keys) => solid.splitProps(props, keys);

// src/utils/create-context.ts
function getErrorMessage(hook, provider) {
  return `${hook} returned \`undefined\`. Seems you forgot to wrap component within ${provider}`;
}
function createContext(options = {}) {
  const { strict = true, hookName = "useContext", providerName = "Provider", errorMessage, defaultValue } = options;
  const Context = solid.createContext(defaultValue);
  function useContext$1() {
    const context = solid.useContext(Context);
    if (!context && strict) {
      const error = new Error(errorMessage ?? getErrorMessage(hookName, providerName));
      error.name = "ContextError";
      Error.captureStackTrace?.(error, useContext$1);
      throw error;
    }
    return context;
  }
  return [Context.Provider, useContext$1, Context];
}

// src/utils/render-strategy.ts
var [RenderStrategyProvider, useRenderStrategyContext] = createContext({
  hookName: "useRenderStrategyContext",
  providerName: "<RenderStrategyProvider />"
});
var splitRenderStrategyProps = (props) => createSplitProps()(props, ["lazyMount", "unmountOnExit"]);

// src/array.ts
function toArray(v) {
  if (v == null) return [];
  return Array.isArray(v) ? v : [v];
}
var first = (v) => v[0];
var last = (v) => v[v.length - 1];

// src/equal.ts
var isArrayLike = (value) => value?.constructor.name === "Array";
var isArrayEqual = (a, b) => {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (!isEqual(a[i], b[i])) return false;
  }
  return true;
};
var isEqual = (a, b) => {
  if (Object.is(a, b)) return true;
  if (a == null && b != null || a != null && b == null) return false;
  if (typeof a?.isEqual === "function" && typeof b?.isEqual === "function") {
    return a.isEqual(b);
  }
  if (typeof a === "function" && typeof b === "function") {
    return a.toString() === b.toString();
  }
  if (isArrayLike(a) && isArrayLike(b)) {
    return isArrayEqual(Array.from(a), Array.from(b));
  }
  if (!(typeof a === "object") || !(typeof b === "object")) return false;
  const keys = Object.keys(b ?? /* @__PURE__ */ Object.create(null));
  const length = keys.length;
  for (let i = 0; i < length; i++) {
    const hasKey = Reflect.has(a, keys[i]);
    if (!hasKey) return false;
  }
  for (let i = 0; i < length; i++) {
    const key = keys[i];
    if (!isEqual(a[key], b[key])) return false;
  }
  return true;
};
var isArray = (v) => Array.isArray(v);
var isObjectLike = (v) => v != null && typeof v === "object";
var isObject$1 = (v) => isObjectLike(v) && !isArray(v);
var isNumber = (v) => typeof v === "number" && !Number.isNaN(v);
var isString = (v) => typeof v === "string";
var isFunction$1 = (v) => typeof v === "function";
var hasProp = (obj, prop) => Object.prototype.hasOwnProperty.call(obj, prop);
var baseGetTag = (v) => Object.prototype.toString.call(v);
var fnToString = Function.prototype.toString;
var objectCtorString = fnToString.call(Object);
var isPlainObject = (v) => {
  if (!isObjectLike(v) || baseGetTag(v) != "[object Object]" || isFrameworkElement(v)) return false;
  const proto = Object.getPrototypeOf(v);
  if (proto === null) return true;
  const Ctor = hasProp(proto, "constructor") && proto.constructor;
  return typeof Ctor == "function" && Ctor instanceof Ctor && fnToString.call(Ctor) == objectCtorString;
};
var isReactElement = (x) => typeof x === "object" && x !== null && "$$typeof" in x && "props" in x;
var isVueElement = (x) => typeof x === "object" && x !== null && "__v_isVNode" in x;
var isFrameworkElement = (x) => isReactElement(x) || isVueElement(x);
var callAll = (...fns) => (...a) => {
  fns.forEach(function(fn) {
    fn?.(...a);
  });
};

// src/object.ts
function compact(obj) {
  if (!isPlainObject(obj) || obj === void 0) return obj;
  const keys = Reflect.ownKeys(obj).filter((key) => typeof key === "string");
  const filtered = {};
  for (const key of keys) {
    const value = obj[key];
    if (value !== void 0) {
      filtered[key] = compact(value);
    }
  }
  return filtered;
}

// src/warning.ts
function warn(...a) {
  const m = a.length === 1 ? a[0] : a[1];
  const c = a.length === 2 ? a[0] : true;
  if (c && process.env.NODE_ENV !== "production") {
    console.warn(m);
  }
}
function ensure(c, m) {
  if (c == null) throw new Error(m());
}

// src/caret.ts
var noop = () => void 0;
var isObject = (v) => typeof v === "object" && v !== null;
var dataAttr = (guard) => guard ? "" : void 0;

// src/node.ts
var ELEMENT_NODE = 1;
var DOCUMENT_NODE = 9;
var DOCUMENT_FRAGMENT_NODE = 11;
var isHTMLElement = (el) => isObject(el) && el.nodeType === ELEMENT_NODE && typeof el.nodeName === "string";
var isDocument = (el) => isObject(el) && el.nodeType === DOCUMENT_NODE;
var isWindow = (el) => isObject(el) && el === el.window;
var isNode = (el) => isObject(el) && el.nodeType !== void 0;
var isShadowRoot = (el) => isNode(el) && el.nodeType === DOCUMENT_FRAGMENT_NODE && "host" in el;
var isAnchorElement = (el) => !!el?.matches("a[href]");
var isElementVisible = (el) => {
  if (!isHTMLElement(el)) return false;
  return el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0;
};
function contains(parent, child) {
  if (!parent || !child) return false;
  if (!isHTMLElement(parent) || !isHTMLElement(child)) return false;
  const rootNode = child.getRootNode?.();
  if (parent === child) return true;
  if (parent.contains(child)) return true;
  if (rootNode && isShadowRoot(rootNode)) {
    let next = child;
    while (next) {
      if (parent === next) return true;
      next = next.parentNode || next.host;
    }
  }
  return false;
}
function getDocument(el) {
  if (isDocument(el)) return el;
  if (isWindow(el)) return el.document;
  return el?.ownerDocument ?? document;
}
function getWindow(el) {
  if (isShadowRoot(el)) return getWindow(el.host);
  if (isDocument(el)) return el.defaultView ?? window;
  if (isHTMLElement(el)) return el.ownerDocument?.defaultView ?? window;
  return window;
}
function getActiveElement(rootNode) {
  let activeElement = rootNode.activeElement;
  while (activeElement?.shadowRoot) {
    const el = activeElement.shadowRoot.activeElement;
    if (el === activeElement) break;
    else activeElement = el;
  }
  return activeElement;
}

// src/computed-style.ts
var styleCache = /* @__PURE__ */ new WeakMap();
function getComputedStyle(el) {
  if (!styleCache.has(el)) {
    styleCache.set(el, getWindow(el).getComputedStyle(el));
  }
  return styleCache.get(el);
}

// src/platform.ts
var isDom = () => typeof document !== "undefined";
function getPlatform() {
  const agent = navigator.userAgentData;
  return agent?.platform ?? navigator.platform;
}
function getUserAgent() {
  const ua2 = navigator.userAgentData;
  if (ua2 && Array.isArray(ua2.brands)) {
    return ua2.brands.map(({ brand, version }) => `${brand}/${version}`).join(" ");
  }
  return navigator.userAgent;
}
var pt = (v) => isDom() && v.test(getPlatform());
var ua = (v) => isDom() && v.test(getUserAgent());
var vn = (v) => isDom() && v.test(navigator.vendor);
var isIPhone = () => pt(/^iPhone/i);
var isIPad = () => pt(/^iPad/i) || isMac() && navigator.maxTouchPoints > 1;
var isIos = () => isIPhone() || isIPad();
var isApple = () => isMac() || isIos();
var isMac = () => pt(/^Mac/i);
var isSafari = () => isApple() && vn(/apple/i);
var isFirefox = () => ua(/Firefox/i);
function getComposedPath(event) {
  return event.composedPath?.() ?? event.nativeEvent?.composedPath?.();
}
function getEventTarget(event) {
  const composedPath = getComposedPath(event);
  return composedPath?.[0] ?? event.target;
}
var isSelfTarget = (event) => {
  return contains(event.currentTarget, getEventTarget(event));
};
function isOpeningInNewTab(event) {
  const element = event.currentTarget;
  if (!element) return false;
  const validElement = element.matches("a[href], button[type='submit'], input[type='submit']");
  if (!validElement) return false;
  const isMiddleClick = event.button === 1;
  const isModKeyClick = isCtrlOrMetaKey(event);
  return isMiddleClick || isModKeyClick;
}
function isComposingEvent(event) {
  return getNativeEvent(event).isComposing || event.keyCode === 229;
}
function isCtrlOrMetaKey(e) {
  if (isMac()) return e.metaKey;
  return e.ctrlKey;
}
var keyMap = {
  Up: "ArrowUp",
  Down: "ArrowDown",
  Esc: "Escape",
  " ": "Space",
  ",": "Comma",
  Left: "ArrowLeft",
  Right: "ArrowRight"
};
var rtlKeyMap = {
  ArrowLeft: "ArrowRight",
  ArrowRight: "ArrowLeft"
};
function getEventKey(event, options = {}) {
  const { dir = "ltr", orientation = "horizontal" } = options;
  let key = event.key;
  key = keyMap[key] ?? key;
  const isRtl = dir === "rtl" && orientation === "horizontal";
  if (isRtl && key in rtlKeyMap) key = rtlKeyMap[key];
  return key;
}
function getNativeEvent(event) {
  return event.nativeEvent ?? event;
}

// src/tabbable.ts
var isFrame = (el) => isHTMLElement(el) && el.tagName === "IFRAME";
var focusableSelector = "input:not([type='hidden']):not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], button:not([disabled]), [tabindex], iframe, object, embed, area[href], audio[controls], video[controls], [contenteditable]:not([contenteditable='false']), details > summary:first-of-type";
var getFocusables = (container, includeContainer = false) => {
  if (!container) return [];
  const elements = Array.from(container.querySelectorAll(focusableSelector));
  const include = includeContainer == true || includeContainer == "if-empty" && elements.length === 0;
  if (include && isHTMLElement(container) && isFocusable(container)) {
    elements.unshift(container);
  }
  const focusableElements = elements.filter(isFocusable);
  focusableElements.forEach((element, i) => {
    if (isFrame(element) && element.contentDocument) {
      const frameBody = element.contentDocument.body;
      focusableElements.splice(i, 1, ...getFocusables(frameBody));
    }
  });
  return focusableElements;
};
function isFocusable(element) {
  if (!element || element.closest("[inert]")) return false;
  return element.matches(focusableSelector) && isElementVisible(element);
}

// src/raf.ts
function nextTick(fn) {
  const set = /* @__PURE__ */ new Set();
  function raf2(fn2) {
    const id = globalThis.requestAnimationFrame(fn2);
    set.add(() => globalThis.cancelAnimationFrame(id));
  }
  raf2(() => raf2(fn));
  return function cleanup() {
    set.forEach((fn2) => fn2());
  };
}
function raf(fn) {
  let cleanup;
  const id = globalThis.requestAnimationFrame(() => {
    cleanup = fn();
  });
  return () => {
    globalThis.cancelAnimationFrame(id);
    cleanup?.();
  };
}
function queueBeforeEvent(el, type, cb) {
  const cancelTimer = raf(() => {
    el.removeEventListener(type, exec, true);
    cb();
  });
  const exec = () => {
    cancelTimer();
    cb();
  };
  el.addEventListener(type, exec, { once: true, capture: true });
  return cancelTimer;
}

// src/navigate.ts
function clickIfLink(el) {
  const click = () => {
    const win = getWindow(el);
    el.dispatchEvent(new win.MouseEvent("click"));
  };
  if (isFirefox()) {
    queueBeforeEvent(el, "keyup", click);
  } else {
    queueMicrotask(click);
  }
}

// src/query.ts
function queryAll(root, selector) {
  return Array.from(root?.querySelectorAll(selector) ?? []);
}
var defaultItemToId = (v) => v.id;
function itemById(v, id, itemToId = defaultItemToId) {
  return v.find((item) => itemToId(item) === id);
}
function indexOfId(v, id, itemToId = defaultItemToId) {
  const item = itemById(v, id, itemToId);
  return item ? v.indexOf(item) : -1;
}
function nextById(v, id, loop = true) {
  let idx = indexOfId(v, id);
  idx = loop ? (idx + 1) % v.length : Math.min(idx + 1, v.length - 1);
  return v[idx];
}
function prevById(v, id, loop = true) {
  let idx = indexOfId(v, id);
  if (idx === -1) return loop ? v[v.length - 1] : null;
  idx = loop ? (idx - 1 + v.length) % v.length : Math.max(0, idx - 1);
  return v[idx];
}

// src/resize-observer.ts
function trackElementRect(elements, options) {
  const { onEntry, measure, box = "border-box" } = options;
  const elems = (Array.isArray(elements) ? elements : [elements]).filter(isHTMLElement);
  const win = getWindow(elems[0]);
  const trigger = (entries) => {
    const rects = elems.map((el) => measure(el));
    onEntry({ rects, entries });
  };
  trigger([]);
  const obs = new win.ResizeObserver(trigger);
  elems.forEach((el) => obs.observe(el, { box }));
  return () => obs.disconnect();
}
function setStyle(el, style) {
  if (!el) return noop;
  const prev = Object.keys(style).reduce((acc, key) => {
    acc[key] = el.style.getPropertyValue(key);
    return acc;
  }, {});
  Object.assign(el.style, style);
  return () => {
    Object.assign(el.style, prev);
    if (el.style.length === 0) {
      el.removeAttribute("style");
    }
  };
}

// src/merge-props.ts
var clsx = (...args) => args.map((str) => str?.trim?.()).filter(Boolean).join(" ");
var CSS_REGEX = /((?:--)?(?:\w+-?)+)\s*:\s*([^;]*)/g;
var serialize = (style) => {
  const res = {};
  let match;
  while (match = CSS_REGEX.exec(style)) {
    res[match[1]] = match[2];
  }
  return res;
};
var css = (a, b) => {
  if (isString(a)) {
    if (isString(b)) return `${a};${b}`;
    a = serialize(a);
  } else if (isString(b)) {
    b = serialize(b);
  }
  return Object.assign({}, a ?? {}, b ?? {});
};
function mergeProps(...args) {
  let result = {};
  for (let props of args) {
    for (let key in result) {
      if (key.startsWith("on") && typeof result[key] === "function" && typeof props[key] === "function") {
        result[key] = callAll(props[key], result[key]);
        continue;
      }
      if (key === "className" || key === "class") {
        result[key] = clsx(result[key], props[key]);
        continue;
      }
      if (key === "style") {
        result[key] = css(result[key], props[key]);
        continue;
      }
      result[key] = props[key] !== void 0 ? props[key] : result[key];
    }
    for (let key in props) {
      if (result[key] === void 0) {
        result[key] = props[key];
      }
    }
  }
  return result;
}

// src/create-machine.ts
function createGuards() {
  return {
    and: (...guards) => {
      return function andGuard(params) {
        return guards.every((str) => params.guard(str));
      };
    },
    or: (...guards) => {
      return function orGuard(params) {
        return guards.some((str) => params.guard(str));
      };
    },
    not: (guard) => {
      return function notGuard(params) {
        return !params.guard(guard);
      };
    }
  };
}
function createMachine$1(config) {
  return config;
}
function setup() {
  return {
    guards: createGuards(),
    createMachine: (config) => {
      return createMachine$1(config);
    },
    choose: (transitions) => {
      return function chooseFn({ choose }) {
        return choose(transitions)?.actions;
      };
    }
  };
}

// src/types.ts
var MachineStatus = /* @__PURE__ */ ((MachineStatus2) => {
  MachineStatus2["NotStarted"] = "Not Started";
  MachineStatus2["Started"] = "Started";
  MachineStatus2["Stopped"] = "Stopped";
  return MachineStatus2;
})(MachineStatus || {});
var INIT_STATE = "__init__";
function createScope(props) {
  const getRootNode = () => props.getRootNode?.() ?? document;
  const getDoc = () => getDocument(getRootNode());
  const getWin = () => getDoc().defaultView ?? window;
  const getActiveElementFn = () => getActiveElement(getRootNode());
  const isActiveElement = (elem) => elem === getActiveElementFn();
  const getById = (id) => getRootNode().getElementById(id);
  return {
    ...props,
    getRootNode,
    getDoc,
    getWin,
    getActiveElement: getActiveElementFn,
    isActiveElement,
    getById
  };
}

// src/prop-types.ts
function createNormalizer(fn) {
  return new Proxy({}, {
    get(_target, key) {
      if (key === "style")
        return (props) => {
          return fn({ style: props }).style;
        };
      return fn;
    }
  });
}

// src/create-props.ts
var createProps = () => (props) => Array.from(new Set(props));

// src/index.ts
function createBindable(props) {
  const initial = props().value ?? props().defaultValue;
  const eq = props().isEqual ?? Object.is;
  const [value, setValue] = solid.createSignal(initial);
  const controlled = solid.createMemo(() => props().value != void 0);
  const valueRef = { current: value() };
  const prevValue = { current: void 0 };
  solid.createEffect(() => {
    const v = controlled() ? props().value : value();
    prevValue.current = v;
    valueRef.current = v;
  });
  const set = (v) => {
    const prev = prevValue.current;
    const next = isFunction$1(v) ? v(valueRef.current) : v;
    if (props().debug) {
      console.log(`[bindable > ${props().debug}] setValue`, { next, prev });
    }
    if (!controlled()) setValue(next);
    if (!eq(next, prev)) {
      props().onChange?.(next, prev);
    }
  };
  function get() {
    const v = controlled() ? props().value : value;
    return isFunction$1(v) ? v() : v;
  }
  return {
    initial,
    ref: valueRef,
    get,
    set,
    invoke(nextValue, prevValue2) {
      props().onChange?.(nextValue, prevValue2);
    },
    hash(value2) {
      return props().hash?.(value2) ?? String(value2);
    }
  };
}
createBindable.cleanup = (fn) => {
  solid.onCleanup(() => fn());
};
createBindable.ref = (defaultValue) => {
  let value = defaultValue;
  return {
    get: () => value,
    set: (next) => {
      value = next;
    }
  };
};

// src/refs.ts
function createRefs(refs) {
  const ref = { current: refs };
  return {
    get(key) {
      return ref.current[key];
    },
    set(key, value) {
      ref.current[key] = value;
    }
  };
}
function access(v) {
  if (isFunction$1(v)) return v();
  return v;
}
var createTrack = (deps, effect) => {
  let prevDeps = [];
  let isFirstRun = true;
  solid.createEffect(() => {
    if (isFirstRun) {
      prevDeps = deps.map((d) => access(d));
      isFirstRun = false;
      return;
    }
    let changed = false;
    for (let i = 0; i < deps.length; i++) {
      if (!isEqual(prevDeps[i], access(deps[i]))) {
        changed = true;
        break;
      }
    }
    if (changed) {
      prevDeps = deps.map((d) => access(d));
      effect();
    }
  });
};

// src/machine.ts
function useMachine(machine, userProps = {}) {
  const scope = solid.createMemo(() => {
    const { id, ids, getRootNode } = access2(userProps);
    return createScope({ id, ids, getRootNode });
  });
  const debug = (...args) => {
    if (machine.debug) console.log(...args);
  };
  const props = solid.createMemo(
    () => machine.props?.({
      props: compact(access2(userProps)),
      scope: scope()
    }) ?? access2(userProps)
  );
  const prop = createProp(props);
  const context = machine.context?.({
    prop,
    bindable: createBindable,
    get scope() {
      return scope();
    },
    flush,
    getContext() {
      return ctx;
    },
    getComputed() {
      return computed;
    },
    getRefs() {
      return refs;
    },
    getEvent() {
      return getEvent();
    }
  });
  const ctx = {
    get(key) {
      return context?.[key].get();
    },
    set(key, value) {
      context?.[key].set(value);
    },
    initial(key) {
      return context?.[key].initial;
    },
    hash(key) {
      const current = context?.[key].get();
      return context?.[key].hash(current);
    }
  };
  const effects = { current: /* @__PURE__ */ new Map() };
  const transitionRef = { current: null };
  const previousEventRef = { current: null };
  const eventRef = { current: { type: "" } };
  const getEvent = () => solid.mergeProps(eventRef.current, {
    current() {
      return eventRef.current;
    },
    previous() {
      return previousEventRef.current;
    }
  });
  const getState = () => solid.mergeProps(state, {
    matches(...values) {
      const current = state.get();
      return values.includes(current);
    },
    hasTag(tag) {
      const current = state.get();
      return !!machine.states[current]?.tags?.includes(tag);
    }
  });
  const refs = createRefs(machine.refs?.({ prop, context: ctx }) ?? {});
  const getParams = () => ({
    state: getState(),
    context: ctx,
    event: getEvent(),
    prop,
    send,
    action,
    guard,
    track: createTrack,
    refs,
    computed,
    flush,
    get scope() {
      return scope();
    },
    choose
  });
  const action = (keys) => {
    const strs = isFunction$1(keys) ? keys(getParams()) : keys;
    if (!strs) return;
    const fns = strs.map((s) => {
      const fn = machine.implementations?.actions?.[s];
      if (!fn) warn(`[zag-js] No implementation found for action "${JSON.stringify(s)}"`);
      return fn;
    });
    for (const fn of fns) {
      fn?.(getParams());
    }
  };
  const guard = (str) => {
    if (isFunction$1(str)) return str(getParams());
    return machine.implementations?.guards?.[str](getParams());
  };
  const effect = (keys) => {
    const strs = isFunction$1(keys) ? keys(getParams()) : keys;
    if (!strs) return;
    const fns = strs.map((s) => {
      const fn = machine.implementations?.effects?.[s];
      if (!fn) warn(`[zag-js] No implementation found for effect "${JSON.stringify(s)}"`);
      return fn;
    });
    const cleanups = [];
    for (const fn of fns) {
      const cleanup = fn?.(getParams());
      if (cleanup) cleanups.push(cleanup);
    }
    return () => cleanups.forEach((fn) => fn?.());
  };
  const choose = (transitions) => {
    return toArray(transitions).find((t) => {
      let result = !t.guard;
      if (isString(t.guard)) result = !!guard(t.guard);
      else if (isFunction$1(t.guard)) result = t.guard(getParams());
      return result;
    });
  };
  const computed = (key) => {
    ensure(machine.computed, () => `[zag-js] No computed object found on machine`);
    const fn = machine.computed[key];
    return fn({
      context: ctx,
      event: eventRef.current,
      prop,
      refs,
      scope: scope(),
      computed
    });
  };
  const state = createBindable(() => ({
    defaultValue: machine.initialState({ prop }),
    onChange(nextState, prevState) {
      if (prevState) {
        const exitEffects = effects.current.get(prevState);
        exitEffects?.();
        effects.current.delete(prevState);
      }
      if (prevState) {
        action(machine.states[prevState]?.exit);
      }
      action(transitionRef.current?.actions);
      const cleanup = effect(machine.states[nextState]?.effects);
      if (cleanup) effects.current.set(nextState, cleanup);
      if (prevState === INIT_STATE) {
        action(machine.entry);
        const cleanup2 = effect(machine.effects);
        if (cleanup2) effects.current.set(INIT_STATE, cleanup2);
      }
      action(machine.states[nextState]?.entry);
    }
  }));
  let status = MachineStatus.NotStarted;
  solid.onMount(() => {
    const started = status === MachineStatus.Started;
    status = MachineStatus.Started;
    debug(started ? "rehydrating..." : "initializing...");
    state.invoke(state.initial, INIT_STATE);
  });
  solid.onCleanup(() => {
    debug("unmounting...");
    status = MachineStatus.Stopped;
    const fns = effects.current;
    fns.forEach((fn) => fn?.());
    effects.current = /* @__PURE__ */ new Map();
    transitionRef.current = null;
    action(machine.exit);
  });
  const send = (event) => {
    if (status !== MachineStatus.Started) return;
    previousEventRef.current = eventRef.current;
    eventRef.current = event;
    let currentState = state.get();
    const transitions = (
      // @ts-ignore
      machine.states[currentState].on?.[event.type] ?? // @ts-ignore
      machine.on?.[event.type]
    );
    const transition = choose(transitions);
    if (!transition) return;
    transitionRef.current = transition;
    const target = transition.target ?? currentState;
    debug("transition", event.type, transition.target || currentState, `(${transition.actions})`);
    const changed = target !== currentState;
    if (changed) {
      state.set(target);
    } else if (transition.reenter && !changed) {
      state.invoke(currentState, currentState);
    } else {
      action(transition.actions);
    }
  };
  machine.watch?.(getParams());
  return {
    state: getState(),
    send,
    context: ctx,
    prop,
    get scope() {
      return scope();
    },
    refs,
    computed,
    event: getEvent(),
    getStatus: () => status
  };
}
function flush(fn) {
  fn();
}
function access2(value) {
  return isFunction$1(value) ? value() : value;
}
function createProp(value) {
  return function get(key) {
    return value()[key];
  };
}
function mergeProps2(...sources) {
  const target = {};
  for (let i = 0; i < sources.length; i++) {
    let source = sources[i];
    if (typeof source === "function") source = source();
    if (source) {
      const descriptors = Object.getOwnPropertyDescriptors(source);
      for (const key in descriptors) {
        if (key in target) continue;
        Object.defineProperty(target, key, {
          enumerable: true,
          get() {
            let e = {};
            if (key === "style" || key === "class" || key === "className" || key.startsWith("on")) {
              for (let i2 = 0; i2 < sources.length; i2++) {
                let s = sources[i2];
                if (typeof s === "function") s = s();
                e = mergeProps(e, { [key]: (s || {})[key] });
              }
              return e[key];
            }
            for (let i2 = sources.length - 1; i2 >= 0; i2--) {
              let v, s = sources[i2];
              if (typeof s === "function") s = s();
              v = (s || {})[key];
              if (v !== void 0) return v;
            }
          }
        });
      }
    }
  }
  return target;
}
var eventMap = {
  onFocus: "onFocusIn",
  onBlur: "onFocusOut",
  onDoubleClick: "onDblClick",
  onChange: "onInput",
  defaultChecked: "checked",
  defaultValue: "value",
  htmlFor: "for",
  className: "class"
};
var format = (v) => v.startsWith("--") ? v : hyphenateStyleName(v);
function toSolidProp(prop) {
  return prop in eventMap ? eventMap[prop] : prop;
}
var normalizeProps = createNormalizer((props) => {
  const normalized = {};
  for (const key in props) {
    const value = props[key];
    if (key === "readOnly" && value === false) {
      continue;
    }
    if (key === "style" && isObject$1(value)) {
      normalized["style"] = cssify(value);
      continue;
    }
    if (key === "children") {
      if (isString(value)) {
        normalized["textContent"] = value;
      }
      continue;
    }
    normalized[toSolidProp(key)] = value;
  }
  return normalized;
});
function cssify(style) {
  let css = {};
  for (const property in style) {
    const value = style[property];
    if (!isString(value) && !isNumber(value)) continue;
    css[format(property)] = value;
  }
  return css;
}
var uppercasePattern = /[A-Z]/g;
var msPattern = /^ms-/;
function toHyphenLower(match) {
  return "-" + match.toLowerCase();
}
var cache = {};
function hyphenateStyleName(name) {
  if (cache.hasOwnProperty(name)) return cache[name];
  var hName = name.replace(uppercasePattern, toHyphenLower);
  return cache[name] = msPattern.test(hName) ? "-" + hName : hName;
}

// src/components/factory.tsx
var withAsProp = (Component) => {
  const ArkComponent = (props) => {
    const [localProps, parentProps] = solid.splitProps(props, ["asChild"]);
    if (localProps.asChild) {
      const propsFn = (userProps) => {
        const [, restProps] = solid.splitProps(parentProps, ["ref"]);
        return mergeProps2(restProps, userProps);
      };
      return localProps.asChild(propsFn);
    }
    return solid.createComponent(web.Dynamic, solid.mergeProps({
      component: Component
    }, parentProps));
  };
  return ArkComponent;
};
function jsxFactory() {
  const cache = /* @__PURE__ */ new Map();
  return new Proxy(withAsProp, {
    apply(_target, _thisArg, argArray) {
      return withAsProp(argArray[0]);
    },
    get(_, element) {
      const asElement = element;
      if (!cache.has(asElement)) {
        cache.set(asElement, withAsProp(asElement));
      }
      return cache.get(asElement);
    }
  });
}
var ark = jsxFactory();

// src/utils/run-if-fn.ts
var isFunction = (value) => typeof value === "function";
var runIfFn = (valueOrFn, ...args) => isFunction(valueOrFn) ? valueOrFn(...args) : valueOrFn;

// src/presence.connect.ts
function connect$1(service, _normalize) {
  const { state, send, context } = service;
  const present = state.matches("mounted", "unmountSuspended");
  return {
    skip: !context.get("initial"),
    present,
    setNode(node) {
      if (!node) return;
      send({ type: "NODE.SET", node });
    },
    unmount() {
      send({ type: "UNMOUNT" });
    }
  };
}
var machine$1 = createMachine$1({
  props({ props: props2 }) {
    return { ...props2, present: !!props2.present };
  },
  initialState({ prop }) {
    return prop("present") ? "mounted" : "unmounted";
  },
  refs() {
    return {
      node: null,
      styles: null
    };
  },
  context({ bindable }) {
    return {
      unmountAnimationName: bindable(() => ({ defaultValue: null })),
      prevAnimationName: bindable(() => ({ defaultValue: null })),
      present: bindable(() => ({ defaultValue: false })),
      initial: bindable(() => ({
        sync: true,
        defaultValue: false
      }))
    };
  },
  exit: ["clearInitial", "cleanupNode"],
  watch({ track, prop, send }) {
    track([() => prop("present")], () => {
      send({ type: "PRESENCE.CHANGED" });
    });
  },
  on: {
    "NODE.SET": {
      actions: ["setupNode"]
    },
    "PRESENCE.CHANGED": {
      actions: ["setInitial", "syncPresence"]
    }
  },
  states: {
    mounted: {
      on: {
        UNMOUNT: {
          target: "unmounted",
          actions: ["clearPrevAnimationName", "invokeOnExitComplete"]
        },
        "UNMOUNT.SUSPEND": {
          target: "unmountSuspended"
        }
      }
    },
    unmountSuspended: {
      effects: ["trackAnimationEvents"],
      on: {
        MOUNT: {
          target: "mounted",
          actions: ["setPrevAnimationName"]
        },
        UNMOUNT: {
          target: "unmounted",
          actions: ["clearPrevAnimationName", "invokeOnExitComplete"]
        }
      }
    },
    unmounted: {
      on: {
        MOUNT: {
          target: "mounted",
          actions: ["setPrevAnimationName"]
        }
      }
    }
  },
  implementations: {
    actions: {
      setInitial: ({ context }) => {
        if (context.get("initial")) return;
        queueMicrotask(() => {
          context.set("initial", true);
        });
      },
      clearInitial: ({ context }) => {
        context.set("initial", false);
      },
      invokeOnExitComplete: ({ prop }) => {
        prop("onExitComplete")?.();
      },
      setupNode: ({ refs, event }) => {
        if (refs.get("node") === event.node) return;
        refs.set("node", event.node);
        refs.set("styles", getComputedStyle(event.node));
      },
      cleanupNode: ({ refs }) => {
        refs.set("node", null);
        refs.set("styles", null);
      },
      syncPresence: ({ context, refs, send, prop }) => {
        const presentProp = prop("present");
        if (presentProp) {
          return send({ type: "MOUNT", src: "presence.changed" });
        }
        const node = refs.get("node");
        if (!presentProp && node?.ownerDocument.visibilityState === "hidden") {
          return send({ type: "UNMOUNT", src: "visibilitychange" });
        }
        raf(() => {
          const animationName = getAnimationName(refs.get("styles"));
          context.set("unmountAnimationName", animationName);
          if (animationName === "none" || animationName === context.get("prevAnimationName") || refs.get("styles")?.display === "none" || refs.get("styles")?.animationDuration === "0s") {
            send({ type: "UNMOUNT", src: "presence.changed" });
          } else {
            send({ type: "UNMOUNT.SUSPEND" });
          }
        });
      },
      setPrevAnimationName: ({ context, refs }) => {
        raf(() => {
          context.set("prevAnimationName", getAnimationName(refs.get("styles")));
        });
      },
      clearPrevAnimationName: ({ context }) => {
        context.set("prevAnimationName", null);
      }
    },
    effects: {
      trackAnimationEvents: ({ context, refs, send }) => {
        const node = refs.get("node");
        if (!node) return;
        const onStart = (event) => {
          const target = event.composedPath?.()?.[0] ?? event.target;
          if (target === node) {
            context.set("prevAnimationName", getAnimationName(refs.get("styles")));
          }
        };
        const onEnd = (event) => {
          const animationName = getAnimationName(refs.get("styles"));
          const target = getEventTarget(event);
          if (target === node && animationName === context.get("unmountAnimationName")) {
            send({ type: "UNMOUNT", src: "animationend" });
          }
        };
        node.addEventListener("animationstart", onStart);
        node.addEventListener("animationcancel", onEnd);
        node.addEventListener("animationend", onEnd);
        const cleanupStyles = setStyle(node, { animationFillMode: "forwards" });
        return () => {
          node.removeEventListener("animationstart", onStart);
          node.removeEventListener("animationcancel", onEnd);
          node.removeEventListener("animationend", onEnd);
          nextTick(() => cleanupStyles());
        };
      }
    }
  }
});
function getAnimationName(styles) {
  return styles?.animationName || "none";
}
createProps()(["onExitComplete", "present", "immediate"]);

var usePresence = (props) => {
  const [renderStrategyProps, localProps] = splitRenderStrategyProps(runIfFn(props));
  const [wasEverPresent, setWasEverPresent] = solid.createSignal(false);
  const service = useMachine(machine$1, props);
  const api = solid.createMemo(() => connect$1(service));
  solid.createEffect(() => {
    const present = api().present;
    if (present) setWasEverPresent(true);
  });
  return solid.createMemo(() => ({
    unmounted: !api().present && !wasEverPresent() && renderStrategyProps.lazyMount || renderStrategyProps.unmountOnExit && !api().present && wasEverPresent(),
    present: api().present,
    ref: api().setNode,
    presenceProps: {
      hidden: !api().present,
      "data-state": api().skip && localProps.skipAnimationOnMount ? void 0 : localProps.present ? "open" : "closed"
    }
  }));
};

// src/components/presence/use-presence-context.ts
var [PresenceProvider, usePresenceContext] = createContext({
  hookName: "usePresenceContext",
  providerName: "<PresenceProvider />"
});

// src/providers/environment/use-environment-context.ts
var [EnvironmentContextProvider, useEnvironmentContext] = createContext({
  hookName: "useEnvironmentContext",
  providerName: "<EnvironmentProvider />",
  strict: false,
  defaultValue: () => ({
    getRootNode: () => document,
    getDocument: () => document,
    getWindow: () => window
  })
});

// src/providers/locale/use-locale-context.ts
var [LocaleContextProvider, useLocaleContext] = createContext({
  hookName: "useEnvironmentContext",
  providerName: "<EnvironmentProvider />",
  strict: false,
  defaultValue: () => ({ dir: "ltr", locale: "en-US" })
});

var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/create-anatomy.ts
var createAnatomy = (name, parts = []) => ({
  parts: (...values) => {
    if (isEmpty(parts)) {
      return createAnatomy(name, values);
    }
    throw new Error("createAnatomy().parts(...) should only be called once. Did you mean to use .extendWith(...) ?");
  },
  extendWith: (...values) => createAnatomy(name, [...parts, ...values]),
  omit: (...values) => createAnatomy(name, parts.filter((part) => !values.includes(part))),
  rename: (newName) => createAnatomy(newName, parts),
  keys: () => parts,
  build: () => [...new Set(parts)].reduce(
    (prev, part) => Object.assign(prev, {
      [part]: {
        selector: [
          `&[data-scope="${toKebabCase(name)}"][data-part="${toKebabCase(part)}"]`,
          `& [data-scope="${toKebabCase(name)}"][data-part="${toKebabCase(part)}"]`
        ].join(", "),
        attrs: { "data-scope": toKebabCase(name), "data-part": toKebabCase(part) }
      }
    }),
    {}
  )
});
var toKebabCase = (value) => value.replace(/([A-Z])([A-Z])/g, "$1-$2").replace(/([a-z])([A-Z])/g, "$1-$2").replace(/[\s_]+/g, "-").toLowerCase();
var isEmpty = (v) => v.length === 0;

// src/tabs.anatomy.ts
var anatomy = createAnatomy("tabs").parts("root", "list", "trigger", "content", "indicator");
var parts = anatomy.build();
var getRootId = (ctx) => ctx.ids?.root ?? `tabs:${ctx.id}`;
var getListId = (ctx) => ctx.ids?.list ?? `tabs:${ctx.id}:list`;
var getContentId = (ctx, id) => ctx.ids?.content ?? `tabs:${ctx.id}:content-${id}`;
var getTriggerId = (ctx, id) => ctx.ids?.trigger ?? `tabs:${ctx.id}:trigger-${id}`;
var getIndicatorId = (ctx) => ctx.ids?.indicator ?? `tabs:${ctx.id}:indicator`;
var getListEl = (ctx) => ctx.getById(getListId(ctx));
var getContentEl = (ctx, id) => ctx.getById(getContentId(ctx, id));
var getTriggerEl = (ctx, id) => ctx.getById(getTriggerId(ctx, id));
var getIndicatorEl = (ctx) => ctx.getById(getIndicatorId(ctx));
var getElements = (ctx) => {
  const ownerId = CSS.escape(getListId(ctx));
  const selector = `[role=tab][data-ownedby='${ownerId}']:not([disabled])`;
  return queryAll(getListEl(ctx), selector);
};
var getFirstTriggerEl = (ctx) => first(getElements(ctx));
var getLastTriggerEl = (ctx) => last(getElements(ctx));
var getNextTriggerEl = (ctx, opts) => nextById(getElements(ctx), getTriggerId(ctx, opts.value), opts.loopFocus);
var getPrevTriggerEl = (ctx, opts) => prevById(getElements(ctx), getTriggerId(ctx, opts.value), opts.loopFocus);
var getOffsetRect = (el) => {
  return {
    left: el?.offsetLeft ?? 0,
    top: el?.offsetTop ?? 0,
    width: el?.offsetWidth ?? 0,
    height: el?.offsetHeight ?? 0
  };
};
var getRectById = (ctx, id) => {
  const tab = itemById(getElements(ctx), getTriggerId(ctx, id));
  return resolveRect(getOffsetRect(tab));
};
var resolveRect = (rect) => ({
  width: `${rect.width}px`,
  height: `${rect.height}px`,
  left: `${rect.left}px`,
  top: `${rect.top}px`
});

// src/tabs.connect.ts
function connect(service, normalize) {
  const { state, send, context, prop, scope } = service;
  const translations = prop("translations");
  const focused = state.matches("focused");
  const isVertical = prop("orientation") === "vertical";
  const isHorizontal = prop("orientation") === "horizontal";
  const composite = prop("composite");
  function getTriggerState(props2) {
    return {
      selected: context.get("value") === props2.value,
      focused: context.get("focusedValue") === props2.value,
      disabled: !!props2.disabled
    };
  }
  return {
    value: context.get("value"),
    focusedValue: context.get("focusedValue"),
    setValue(value) {
      send({ type: "SET_VALUE", value });
    },
    clearValue() {
      send({ type: "CLEAR_VALUE" });
    },
    setIndicatorRect(value) {
      const id = getTriggerId(scope, value);
      send({ type: "SET_INDICATOR_RECT", id });
    },
    syncTabIndex() {
      send({ type: "SYNC_TAB_INDEX" });
    },
    selectNext(fromValue) {
      send({ type: "TAB_FOCUS", value: fromValue, src: "selectNext" });
      send({ type: "ARROW_NEXT", src: "selectNext" });
    },
    selectPrev(fromValue) {
      send({ type: "TAB_FOCUS", value: fromValue, src: "selectPrev" });
      send({ type: "ARROW_PREV", src: "selectPrev" });
    },
    focus() {
      const value = context.get("value");
      if (!value) return;
      getTriggerEl(scope, value)?.focus();
    },
    getRootProps() {
      return normalize.element({
        ...parts.root.attrs,
        id: getRootId(scope),
        "data-orientation": prop("orientation"),
        "data-focus": dataAttr(focused),
        dir: prop("dir")
      });
    },
    getListProps() {
      return normalize.element({
        ...parts.list.attrs,
        id: getListId(scope),
        role: "tablist",
        dir: prop("dir"),
        "data-focus": dataAttr(focused),
        "aria-orientation": prop("orientation"),
        "data-orientation": prop("orientation"),
        "aria-label": translations?.listLabel,
        onKeyDown(event) {
          if (event.defaultPrevented) return;
          if (!isSelfTarget(event)) return;
          if (isComposingEvent(event)) return;
          const keyMap = {
            ArrowDown() {
              if (isHorizontal) return;
              send({ type: "ARROW_NEXT", key: "ArrowDown" });
            },
            ArrowUp() {
              if (isHorizontal) return;
              send({ type: "ARROW_PREV", key: "ArrowUp" });
            },
            ArrowLeft() {
              if (isVertical) return;
              send({ type: "ARROW_PREV", key: "ArrowLeft" });
            },
            ArrowRight() {
              if (isVertical) return;
              send({ type: "ARROW_NEXT", key: "ArrowRight" });
            },
            Home() {
              send({ type: "HOME" });
            },
            End() {
              send({ type: "END" });
            }
          };
          let key = getEventKey(event, {
            dir: prop("dir"),
            orientation: prop("orientation")
          });
          const exec = keyMap[key];
          if (exec) {
            event.preventDefault();
            exec(event);
            return;
          }
        }
      });
    },
    getTriggerState,
    getTriggerProps(props2) {
      const { value, disabled } = props2;
      const triggerState = getTriggerState(props2);
      return normalize.button({
        ...parts.trigger.attrs,
        role: "tab",
        type: "button",
        disabled,
        dir: prop("dir"),
        "data-orientation": prop("orientation"),
        "data-disabled": dataAttr(disabled),
        "aria-disabled": disabled,
        "data-value": value,
        "aria-selected": triggerState.selected,
        "data-selected": dataAttr(triggerState.selected),
        "data-focus": dataAttr(triggerState.focused),
        "aria-controls": triggerState.selected ? getContentId(scope, value) : void 0,
        "data-ownedby": getListId(scope),
        "data-ssr": dataAttr(context.get("ssr")),
        id: getTriggerId(scope, value),
        tabIndex: triggerState.selected && composite ? 0 : -1,
        onFocus() {
          send({ type: "TAB_FOCUS", value });
        },
        onBlur(event) {
          const target = event.relatedTarget;
          if (target?.getAttribute("role") !== "tab") {
            send({ type: "TAB_BLUR" });
          }
        },
        onClick(event) {
          if (event.defaultPrevented) return;
          if (isOpeningInNewTab(event)) return;
          if (disabled) return;
          if (isSafari()) {
            event.currentTarget.focus();
          }
          send({ type: "TAB_CLICK", value });
        }
      });
    },
    getContentProps(props2) {
      const { value } = props2;
      const selected = context.get("value") === value;
      return normalize.element({
        ...parts.content.attrs,
        dir: prop("dir"),
        id: getContentId(scope, value),
        tabIndex: composite ? 0 : -1,
        "aria-labelledby": getTriggerId(scope, value),
        role: "tabpanel",
        "data-ownedby": getListId(scope),
        "data-selected": dataAttr(selected),
        "data-orientation": prop("orientation"),
        hidden: !selected
      });
    },
    getIndicatorProps() {
      const indicatorRect = context.get("indicatorRect");
      const indicatorTransition = context.get("indicatorTransition");
      return normalize.element({
        id: getIndicatorId(scope),
        ...parts.indicator.attrs,
        dir: prop("dir"),
        "data-orientation": prop("orientation"),
        style: {
          "--transition-property": "left, right, top, bottom, width, height",
          "--left": indicatorRect.left,
          "--top": indicatorRect.top,
          "--width": indicatorRect.width,
          "--height": indicatorRect.height,
          position: "absolute",
          willChange: "var(--transition-property)",
          transitionProperty: "var(--transition-property)",
          transitionDuration: indicatorTransition ? "var(--transition-duration, 150ms)" : "0ms",
          transitionTimingFunction: "var(--transition-timing-function)",
          [isHorizontal ? "left" : "top"]: isHorizontal ? "var(--left)" : "var(--top)"
        }
      });
    }
  };
}
var { createMachine } = setup();
var machine = createMachine({
  props({ props: props2 }) {
    return {
      dir: "ltr",
      orientation: "horizontal",
      activationMode: "automatic",
      loopFocus: true,
      composite: true,
      navigate(details) {
        clickIfLink(details.node);
      },
      defaultValue: null,
      ...props2
    };
  },
  initialState() {
    return "idle";
  },
  context({ prop, bindable }) {
    return {
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        onChange(value) {
          prop("onValueChange")?.({ value });
        }
      })),
      focusedValue: bindable(() => ({
        defaultValue: prop("value") || prop("defaultValue"),
        sync: true,
        onChange(value) {
          prop("onFocusChange")?.({ focusedValue: value });
        }
      })),
      ssr: bindable(() => ({ defaultValue: true })),
      indicatorTransition: bindable(() => ({ defaultValue: false })),
      indicatorRect: bindable(() => ({
        defaultValue: { left: "0px", top: "0px", width: "0px", height: "0px" }
      }))
    };
  },
  watch({ context, prop, track, action }) {
    track([() => context.get("value")], () => {
      action(["allowIndicatorTransition", "syncIndicatorRect", "syncTabIndex", "navigateIfNeeded"]);
    });
    track([() => prop("dir"), () => prop("orientation")], () => {
      action(["syncIndicatorRect"]);
    });
  },
  on: {
    SET_VALUE: {
      actions: ["setValue"]
    },
    CLEAR_VALUE: {
      actions: ["clearValue"]
    },
    SET_INDICATOR_RECT: {
      actions: ["setIndicatorRect"]
    },
    SYNC_TAB_INDEX: {
      actions: ["syncTabIndex"]
    }
  },
  entry: ["syncIndicatorRect", "syncTabIndex", "syncSsr"],
  exit: ["cleanupObserver"],
  states: {
    idle: {
      on: {
        TAB_FOCUS: {
          target: "focused",
          actions: ["setFocusedValue"]
        },
        TAB_CLICK: {
          target: "focused",
          actions: ["setFocusedValue", "setValue"]
        }
      }
    },
    focused: {
      on: {
        TAB_CLICK: {
          actions: ["setFocusedValue", "setValue"]
        },
        ARROW_PREV: [
          {
            guard: "selectOnFocus",
            actions: ["focusPrevTab", "selectFocusedTab"]
          },
          {
            actions: ["focusPrevTab"]
          }
        ],
        ARROW_NEXT: [
          {
            guard: "selectOnFocus",
            actions: ["focusNextTab", "selectFocusedTab"]
          },
          {
            actions: ["focusNextTab"]
          }
        ],
        HOME: [
          {
            guard: "selectOnFocus",
            actions: ["focusFirstTab", "selectFocusedTab"]
          },
          {
            actions: ["focusFirstTab"]
          }
        ],
        END: [
          {
            guard: "selectOnFocus",
            actions: ["focusLastTab", "selectFocusedTab"]
          },
          {
            actions: ["focusLastTab"]
          }
        ],
        TAB_FOCUS: {
          actions: ["setFocusedValue"]
        },
        TAB_BLUR: {
          target: "idle",
          actions: ["clearFocusedValue"]
        }
      }
    }
  },
  implementations: {
    guards: {
      selectOnFocus: ({ prop }) => prop("activationMode") === "automatic"
    },
    actions: {
      selectFocusedTab({ context, prop }) {
        raf(() => {
          const focusedValue = context.get("focusedValue");
          if (!focusedValue) return;
          const nullable = prop("deselectable") && context.get("value") === focusedValue;
          const value = nullable ? null : focusedValue;
          context.set("value", value);
        });
      },
      setFocusedValue({ context, event, flush }) {
        if (event.value == null) return;
        flush(() => {
          context.set("focusedValue", event.value);
        });
      },
      clearFocusedValue({ context }) {
        context.set("focusedValue", null);
      },
      setValue({ context, event, prop }) {
        const nullable = prop("deselectable") && context.get("value") === context.get("focusedValue");
        context.set("value", nullable ? null : event.value);
      },
      clearValue({ context }) {
        context.set("value", null);
      },
      focusFirstTab({ scope }) {
        raf(() => {
          getFirstTriggerEl(scope)?.focus();
        });
      },
      focusLastTab({ scope }) {
        raf(() => {
          getLastTriggerEl(scope)?.focus();
        });
      },
      focusNextTab({ context, prop, scope, event }) {
        const focusedValue = event.value ?? context.get("focusedValue");
        if (!focusedValue) return;
        const triggerEl = getNextTriggerEl(scope, {
          value: focusedValue,
          loopFocus: prop("loopFocus")
        });
        raf(() => {
          if (prop("composite")) {
            triggerEl?.focus();
          } else if (triggerEl?.dataset.value != null) {
            context.set("focusedValue", triggerEl.dataset.value);
          }
        });
      },
      focusPrevTab({ context, prop, scope, event }) {
        const focusedValue = event.value ?? context.get("focusedValue");
        if (!focusedValue) return;
        const triggerEl = getPrevTriggerEl(scope, {
          value: focusedValue,
          loopFocus: prop("loopFocus")
        });
        raf(() => {
          if (prop("composite")) {
            triggerEl?.focus();
          } else if (triggerEl?.dataset.value != null) {
            context.set("focusedValue", triggerEl.dataset.value);
          }
        });
      },
      syncTabIndex({ context, scope }) {
        raf(() => {
          const value = context.get("value");
          if (!value) return;
          const contentEl = getContentEl(scope, value);
          if (!contentEl) return;
          const focusables = getFocusables(contentEl);
          if (focusables.length > 0) {
            contentEl.removeAttribute("tabindex");
          } else {
            contentEl.setAttribute("tabindex", "0");
          }
        });
      },
      cleanupObserver({ refs }) {
        const cleanup = refs.get("indicatorCleanup");
        if (cleanup) cleanup();
      },
      allowIndicatorTransition({ context }) {
        context.set("indicatorTransition", true);
      },
      setIndicatorRect({ context, event, scope }) {
        const value = event.id ?? context.get("value");
        const indicatorEl = getIndicatorEl(scope);
        if (!indicatorEl) return;
        if (!value) {
          context.set("indicatorTransition", false);
          return;
        }
        const triggerEl = getTriggerEl(scope, value);
        if (!triggerEl) return;
        context.set("indicatorRect", getRectById(scope, value));
        nextTick(() => {
          context.set("indicatorTransition", false);
        });
      },
      syncSsr({ context }) {
        context.set("ssr", false);
      },
      syncIndicatorRect({ context, refs, scope }) {
        const cleanup = refs.get("indicatorCleanup");
        if (cleanup) cleanup();
        const value = context.get("value");
        if (!value) {
          context.set("indicatorTransition", false);
          return;
        }
        const triggerEl = getTriggerEl(scope, value);
        const indicatorEl = getIndicatorEl(scope);
        if (!triggerEl || !indicatorEl) return;
        const indicatorCleanup = trackElementRect([triggerEl], {
          measure(el) {
            return getOffsetRect(el);
          },
          onEntry({ rects }) {
            const [rect] = rects;
            context.set("indicatorRect", resolveRect(rect));
          }
        });
        refs.set("indicatorCleanup", indicatorCleanup);
      },
      navigateIfNeeded({ context, prop, scope }) {
        const value = context.get("value");
        if (!value) return;
        const triggerEl = getTriggerEl(scope, value);
        if (isAnchorElement(triggerEl)) {
          prop("navigate")?.({ value, node: triggerEl, href: triggerEl.href });
        }
      }
    }
  }
});
createProps()([
  "activationMode",
  "composite",
  "deselectable",
  "dir",
  "getRootNode",
  "id",
  "ids",
  "loopFocus",
  "navigate",
  "onFocusChange",
  "onValueChange",
  "orientation",
  "translations",
  "value",
  "defaultValue"
]);
createProps()(["disabled", "value"]);
createProps()(["value"]);

// src/components/tabs/use-tabs-context.ts
var [TabsProvider, useTabsContext] = createContext({
  hookName: "useTabsContext",
  providerName: "<TabsProvider />"
});

// src/components/tabs/tab-content.tsx
var TabContent = (props) => {
  const [contentProps, localProps] = createSplitProps()(props, ["value"]);
  const api = useTabsContext();
  const renderStrategyProps = useRenderStrategyContext();
  const presenceApi = usePresence(mergeProps2(renderStrategyProps, () => ({
    present: api().value === contentProps.value,
    immediate: true
  })));
  const mergedProps = mergeProps2(() => api().getContentProps(contentProps), () => presenceApi().presenceProps, localProps);
  return solid.createComponent(PresenceProvider, {
    value: presenceApi,
    get children() {
      return solid.createComponent(solid.Show, {
        get when() {
          return !presenceApi().unmounted;
        },
        get children() {
          return solid.createComponent(ark.div, solid.mergeProps(mergedProps, {
            ref(r$) {
              var _ref$ = composeRefs(presenceApi().ref, props.ref);
              typeof _ref$ === "function" && _ref$(r$);
            }
          }));
        }
      });
    }
  });
};
var TabIndicator = (props) => {
  const api = useTabsContext();
  const mergedProps = mergeProps2(() => api().getIndicatorProps(), props);
  return solid.createComponent(ark.div, mergedProps);
};
var TabList = (props) => {
  const api = useTabsContext();
  const mergedProps = mergeProps2(() => api().getListProps(), props);
  return solid.createComponent(ark.div, mergedProps);
};
var TabTrigger = (props) => {
  const [triggerProps, localProps] = createSplitProps()(props, ["disabled", "value"]);
  const api = useTabsContext();
  const mergedProps = mergeProps2(() => api().getTriggerProps(triggerProps), localProps);
  return solid.createComponent(ark.button, mergedProps);
};

// src/components/tabs/tabs-context.tsx
var TabsContext = (props) => props.children(useTabsContext());
var useTabs = (props) => {
  const id = solid.createUniqueId();
  const locale = useLocaleContext();
  const environment = useEnvironmentContext();
  const machineProps = solid.createMemo(() => ({
    id,
    dir: locale().dir,
    getRootNode: environment().getRootNode,
    ...runIfFn(props)
  }));
  const service = useMachine(machine, machineProps);
  return solid.createMemo(() => connect(service, normalizeProps));
};

// src/components/tabs/tabs-root.tsx
var TabsRoot = (props) => {
  const [renderStrategyProps, tabsProps] = splitRenderStrategyProps(props);
  const [useTabsProps, restProps] = createSplitProps()(tabsProps, ["activationMode", "composite", "defaultValue", "deselectable", "id", "ids", "loopFocus", "navigate", "onFocusChange", "onValueChange", "orientation", "translations", "value"]);
  const api = useTabs(useTabsProps);
  const mergedProps = mergeProps2(() => api().getRootProps(), restProps);
  return solid.createComponent(TabsProvider, {
    value: api,
    get children() {
      return solid.createComponent(RenderStrategyProvider, {
        value: renderStrategyProps,
        get children() {
          return solid.createComponent(ark.div, mergedProps);
        }
      });
    }
  });
};
var TabsRootProvider = (props) => {
  const [renderStrategyProps, tabsProps] = splitRenderStrategyProps(props);
  const [{
    value: tabs2
  }, localprops] = createSplitProps()(tabsProps, ["value"]);
  const mergedProps = mergeProps2(() => tabs2().getRootProps(), localprops);
  return solid.createComponent(TabsProvider, {
    value: tabs2,
    get children() {
      return solid.createComponent(RenderStrategyProvider, {
        value: renderStrategyProps,
        get children() {
          return solid.createComponent(ark.div, mergedProps);
        }
      });
    }
  });
};

// src/components/tabs/tabs.ts
var tabs_exports = {};
__export(tabs_exports, {
  Content: () => TabContent,
  Context: () => TabsContext,
  Indicator: () => TabIndicator,
  List: () => TabList,
  Root: () => TabsRoot,
  RootProvider: () => TabsRootProvider,
  Trigger: () => TabTrigger
});

var _tmpl$$8 = /*#__PURE__*/web.template(`<span class=github-PrStatuses-list-item-context><strong>`),
  _tmpl$2$5 = /*#__PURE__*/web.template(`<li class=github-PrStatuses-list-item><span class=github-PrStatuses-list-item-icon>`);
// import BuildStatus from '../models/build-status';
// RELAY
// checkSuite: {
//   app?: {
//     name: string
//   },
//   status: 'QUEUED' | 'IN_PROGRESS' | 'COMPLETED' | 'REQUESTED'
//   conclusion: 'ACTION_REQUIRED' | 'TIMED_OUT' | 'CANCELLED' | 'FAILURE', 'SUCCESS' | 'NEUTRAL'
// },
// checkRuns: Array<{
//   id: string
// }>
// ACTIONS
// switchToIssueish: function
const CHECK_SUITE_VIEW_CHECK_SUITE = lib_graphql_index.graphql(`
  fragment checkSuiteView_checkSuite on CheckSuite {
    app {
      name
    }
    status
    conclusion
  }
`);
function CheckSuiteView(props) {
  const checkSuite = () => lib_graphql_index.readFragment(CHECK_SUITE_VIEW_CHECK_SUITE, props.checkSuite);
  const sb = () => lib_models_buildStatus.buildStatusFromCheckResult(checkSuite());
  return (() => {
    var _el$ = _tmpl$2$5(),
      _el$2 = _el$.firstChild;
    web.insert(_el$2, solid.createComponent(lib_atom_octicon, {
      get icon() {
        return sb().icon;
      },
      get ["class"]() {
        return `github-PrStatuses--${sb().classSuffix}`;
      }
    }));
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return checkSuite().app;
      },
      get children() {
        var _el$3 = _tmpl$$8(),
          _el$4 = _el$3.firstChild;
        web.insert(_el$4, () => checkSuite().app.name);
        return _el$3;
      }
    }), null);
    web.insert(_el$, solid.createComponent(solid.For, {
      get each() {
        return props.checkRuns;
      },
      children: run => {
        return solid.createComponent(CheckRunView, {
          checkRun: run,
          get switchToIssueish() {
            return props.switchToIssueish;
          }
        });
      }
    }), null);
    return _el$;
  })();
}
// TODO: Wire it up to the graphql query below:
// graphql`
//     fragment checkSuiteView_checkSuite on CheckSuite {
//       app {
//         name
//       }
//       status
//       conclusion
//     }
//   `,

var _tmpl$$7 = /*#__PURE__*/web.template(`<p>Error! (TODO)`),
  _tmpl$2$4 = /*#__PURE__*/web.template(`<p>Loading… (TODO)`);
const CHECK_SUITES_ACCUMULATOR_COMMIT$1 = lib_graphql_index.graphql(`
    fragment checkSuitesAccumulator_commit on Commit {
      id
      checkSuites(first: $checkSuiteCount, after: $checkSuiteCursor) {
        pageInfo {
          hasNextPage
          endCursor
        }

        edges {
          cursor
          node {
            id
            status
            conclusion

            ...checkSuiteView_checkSuite
            ...checkRunsAccumulator_checkSuite
          }
        }
      }
    }
  `, [CHECK_SUITE_VIEW_CHECK_SUITE, CHECK_RUNS_ACCUMULATOR_CHECK_SUITE]);
const QUERY$4 = lib_graphql_index.graphql(`
    query checkSuitesAccumulatorQuery(
      $id: ID!
      $checkSuiteCount: Int!
      $checkSuiteCursor: String
      $checkRunCount: Int!
      $checkRunCursor: String
    ) {
      node(id: $id) {
        ... on Commit {
          ...checkSuitesAccumulator_commit
        }
      }
    }
  `, [CHECK_SUITES_ACCUMULATOR_COMMIT$1]);
// interface QueryResult {
//   node: Commit;
// }
function useCheckSuitesAccumulatorInfiniteQuery(_commit) {
  const commit = lib_graphql_index.readFragment(CHECK_SUITES_ACCUMULATOR_COMMIT$1, _commit);
  const client = lib_hooks_useGithubClient.useGithubClient();
  const initialParams = () => ({
    id: commit.id,
    checkSuiteCount: lib_gitPromptServer.PAGE_SIZE,
    checkRunCount: lib_gitPromptServer.PAGE_SIZE
  });
  return index$2.useInfiniteQuery(() => {
    return {
      queryKey: lib_queries_keys.KEYS.checkSuitesAccumulator(commit.id),
      async queryFn() {
        return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY$4);
      },
      initialPageParam: initialParams(),
      getNextPageParam(lastPage) {
        let {
          hasNextPage,
          endCursor
        } = lastPage.checkSuites?.pageInfo ?? {};
        if (!hasNextPage) return undefined;
        return {
          ...initialParams(),
          checkSuiteCursor: endCursor
        };
      }
    };
  });
}
function CheckSuitesAccumulator(rawProps) {
  const props = solid.mergeProps({
    onDidRefetch: () => new atom$1.Disposable()
  }, rawProps);
  const $query = useCheckSuitesAccumulatorInfiniteQuery(props.commit);
  const locator = page => {
    let nodes = (page.checkSuites?.edges ?? []).map(e => e?.node).filter(n => !!n);
    if (!nodes) return [];
    return nodes.filter(n => n !== null);
  };
  const renderCheckSuite = (payload, suites) => {
    if (suites.length === 0) {
      // No more suites to render! We've visited each suite with the crucial
      // `Map` payload and can now return that association to the user.
      return props.children(payload);
    }
    let [suite] = suites;
    return solid.createComponent(CheckRunsAccumulator, {
      get onDidRefetch() {
        return props.onDidRefetch;
      },
      checkSuite: suite,
      children: ({
        error,
        checkRuns,
        loading: runsLoading
      }) => {
        if (error) {
          payload.errors.push(error);
        }
        let maskedCheckRuns = checkRuns.map(cr => lib_graphql_index.readFragment(CHECK_RUN_VIEW_CHECK_RUN, cr)).filter(cr => !!cr);
        payload.runsBySuite.set(suite, maskedCheckRuns);
        payload.loading || (payload.loading = runsLoading);
        return renderCheckSuite(payload, suites.slice(1));
      }
    });
  };
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return $query.isError;
        },
        get children() {
          return _tmpl$$7();
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $query.isLoading;
        },
        get children() {
          return _tmpl$2$4();
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return !!$query.data;
        },
        get children() {
          return solid.createComponent(lib_accumulators_accumulator, {
            query: $query,
            locator: locator,
            waitTimeMs: lib_gitPromptServer.PAGINATION_WAIT_TIME_MS,
            get onDidRefetch() {
              return props.onDidRefetch;
            },
            children: (error, suites, loading) => {
              if (error) {
                return props.children({
                  errors: [error],
                  suites,
                  runsBySuite: new Map(),
                  loading
                });
              }
              let payload = {
                errors: [],
                suites,
                runsBySuite: new Map(),
                loading
              };
              return renderCheckSuite(payload, suites);
            }
          });
        }
      })];
    }
  });
}

var _tmpl$$6 = /*#__PURE__*/web.template(`<div class=github-PrStatuses><div class=github-PrStatuses-header><div class=github-PrStatuses-donut-chart></div><div class=github-PrStatuses-summary></div></div><ul class=github-PrStatuses-list>`);
// const LAST_REFRESH_PER_PR = new Map<PullRequest, number>();
const COMPLETED_REFRESH_TIMEOUT = 3 * 60 * 1000;
const PENDING_REFRESH_TIMEOUT = 30 * 1000;
const MINIMUM_REFRESH_INTERVAL = 15 * 1000;
// ${PR_STATUS_CONTEXT_VIEW_CONTEXT}
// ${CHECK_SUITES_ACCUMULATOR_COMMIT}
const PR_STATUSES_VIEW_PULL_REQUEST = lib_graphql_index.graphql(`
    fragment prStatusesView_pullRequest on PullRequest {
      id
      recentCommits: commits(last: 1) {
        edges {
          node {
            commit {
              status {
                state
                contexts {
                  id
                  state
                  ...prStatusContextView_context
                }
              }

              ...checkSuitesAccumulator_commit
            }
          }
        }
      }
    }
  `, [lib_views_prStatusContextView.PR_STATUS_CONTEXT_VIEW_CONTEXT, CHECK_SUITES_ACCUMULATOR_COMMIT]);
const QUERY$3 = index$3.gql`
  query prStatusesViewRefetchQuery(
    $id: ID!
    $checkSuiteCount: Int!
    $checkSuiteCursor: String
    $checkRunCount: Int!
    $checkRunCursor: String
  ) {
    node(id: $id) {
      ... on PullRequest {
        ...prStatusesView_pullRequest
      }
    }
  }
`;
function usePullRequestStatusesViewQuery(id) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const initialParams = () => ({
    id,
    checkSuiteCount: lib_gitPromptServer.PAGE_SIZE,
    checkRunCount: lib_gitPromptServer.PAGE_SIZE
  });
  // This view handles the initial request; the accumulators have the infinite
  // queries because they're responsible for loading more pages.
  return index$2.useQuery(() => {
    let params = initialParams();
    return {
      queryKey: lib_queries_keys.KEYS.pullRequestStatuses(id),
      async queryFn() {
        return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY$3, params);
        // TODO: Store the first page of data for each of the accumulators?
        // return result;
      }
    };
  });
}
function PullRequestStatusesView(rawProps) {
  const props = solid.mergeProps({
    displayType: 'full'
  }, rawProps);
  const pr = () => lib_graphql_index.readFragment(PR_STATUSES_VIEW_PULL_REQUEST, props.pullRequest);
  const $query = usePullRequestStatusesViewQuery(pr().id);
  const emitter = new atom$1.Emitter();
  let refresher;
  const refresh = () => $query.refetch();
  const headCommit = () => {
    return pr().recentCommits.edges[0].node.commit;
  };
  // TODO: Revisit after writing `CheckSuitesAccumulator`.
  const createIntervalCallback = runs => {
    return () => {
      let statuses = [lib_models_buildStatus.buildStatusFromStatusContext(headCommit().status ?? {
        state: 'ERROR'
      }), ...runs.map(lib_models_buildStatus.buildStatusFromCheckResult)];
      if (statuses.some(status => status.classSuffix === 'pending')) {
        return PENDING_REFRESH_TIMEOUT;
      } else {
        return COMPLETED_REFRESH_TIMEOUT;
      }
    };
  };
  // const getSummaryBuildStatus = (runsBySuite) => {
  //   const contextStatus = buildStatusFromStatusContext()
  // }
  const allSucceededFromSummaryStatus = summaryStatus => summaryStatus.classSuffix === 'success';
  const allFailedFromDetailStatuses = detailStatuses => {
    return detailStatuses.every(s => s.classSuffix === 'failure');
  };
  const refresherOptions = {
    interval: createIntervalCallback([]),
    getCurrentId: () => pr().id,
    refresh,
    minimumIntervalPerId: MINIMUM_REFRESH_INTERVAL
  };
  solid.onMount(() => {
    let data = $query.data?.node.recentCommits;
    let suites = data.edges?.[0]?.node?.commit.checkSuites?.nodes?.filter(s => !!s);
    refresherOptions.interval = createIntervalCallback(suites ?? []);
    refresher = new lib_periodicRefresher(PullRequestStatusesView, refresherOptions);
  });
  solid.onCleanup(() => refresher?.destroy());
  const getSummaryBuildStatus = runsBySuite => {
    const contextStatus = lib_models_buildStatus.buildStatusFromStatusContext(headCommit().status || {});
    const checkRunStatuses = [];
    for (const [, runs] of runsBySuite) {
      for (const checkRun of runs) {
        checkRunStatuses.push(lib_models_buildStatus.buildStatusFromCheckResult(checkRun));
      }
    }
    return lib_models_buildStatus.combineBuildStatuses(contextStatus, ...checkRunStatuses);
  };
  const getDetailBuildStatuses = runsBySuite => {
    let hc = headCommit();
    let statuses = [];
    if (hc.status) {
      for (let context of hc.status.contexts) {
        statuses.push(lib_models_buildStatus.buildStatusFromStatusContext(context));
      }
    }
    for (let checkRuns of runsBySuite.values()) {
      for (let checkRun of checkRuns) {
        statuses.push(lib_models_buildStatus.buildStatusFromCheckResult(checkRun));
      }
    }
    return statuses;
  };
  const renderWithChecks = result => {
    for (const err of result.errors) {
      // eslint-disable-next-line no-console
      console.error(err);
    }
    if (!headCommit().status && result.suites.length === 0) {
      return null;
    }
    refresherOptions.interval = createIntervalCallback(result.suites);
    if (props.displayType === 'full') {
      return renderAsFull(result);
    } else {
      return renderAsCheck(result);
    }
  };
  const renderAsCheck = ({
    runsBySuite
  }) => {
    let summaryStatus = getSummaryBuildStatus(runsBySuite);
    return solid.createComponent(lib_atom_octicon, {
      get icon() {
        return summaryStatus.icon;
      },
      get ["class"]() {
        return `github-PrStatuses--${summaryStatus.classSuffix}`;
      }
    });
  };
  const renderAsFull = ({
    suites,
    runsBySuite
  }) => {
    const status = headCommit().status;
    const contexts = status ? status.contexts : [];
    const summaryStatus = getSummaryBuildStatus(runsBySuite);
    const detailStatuses = getDetailBuildStatuses(runsBySuite);
    return (() => {
      var _el$ = _tmpl$$6(),
        _el$2 = _el$.firstChild,
        _el$3 = _el$2.firstChild,
        _el$4 = _el$3.nextSibling,
        _el$5 = _el$2.nextSibling;
      web.insert(_el$3, () => renderDonutChart(detailStatuses));
      web.insert(_el$4, () => summarySentence(summaryStatus, detailStatuses));
      web.insert(_el$5, solid.createComponent(solid.For, {
        each: contexts,
        children: context => solid.createComponent(lib_views_prStatusContextView.PullRequestStatusContextView, {
          context: context
        })
      }), null);
      web.insert(_el$5, solid.createComponent(solid.For, {
        each: suites,
        children: suite => solid.createComponent(CheckSuiteView, {
          get key() {
            return suite.id;
          },
          checkSuite: suite,
          get checkRuns() {
            return runsBySuite.get(suite);
          },
          get switchToIssueish() {
            return props.switchToIssueish;
          }
        })
      }), null);
      return _el$;
    })();
  };
  const countsFromStatuses = statuses => {
    const counts = {
      pending: 0,
      failure: 0,
      success: 0,
      neutral: 0
    };
    for (const buildStatus of statuses) {
      const count = counts[buildStatus.classSuffix];
      if (count !== undefined) {
        counts[buildStatus.classSuffix] = count + 1;
      }
    }
    return counts;
  };
  const renderDonutChart = detailStatuses => {
    let counts = countsFromStatuses(detailStatuses);
    return solid.createComponent(lib_views_statusDonutChart, counts);
  };
  const summarySentence = (summaryStatus, detailStatuses) => {
    if (allSucceededFromSummaryStatus(summaryStatus)) {
      return 'All checks succeeded';
    } else if (allFailedFromDetailStatuses(detailStatuses)) {
      return 'All checks failed';
    } else {
      const noun = detailStatuses.length === 1 ? 'check' : 'checks';
      const parts = [];
      const {
        pending,
        failure,
        success
      } = countsFromStatuses(detailStatuses);
      if (pending > 0) {
        parts.push(`${pending} pending`);
      }
      if (failure > 0) {
        parts.push(`${failure} failing`);
      }
      if (success > 0) {
        parts.push(`${success} successful`);
      }
      return lib_gitPromptServer.toSentence(parts) + ` ${noun}`;
    }
  };
  const onDidRefetch = callback => {
    return emitter.on('did-refetch', callback);
  };
  return solid.createComponent(CheckSuitesAccumulator, {
    onDidRefetch: onDidRefetch,
    get commit() {
      return headCommit();
    },
    children: renderWithChecks
  });
}

var _tmpl$$5 = /*#__PURE__*/web.template(`<span class=github-tab-count>`),
  _tmpl$2$3 = /*#__PURE__*/web.template(`<div class=github-IssueishDetailView-overview>`),
  _tmpl$3$3 = /*#__PURE__*/web.template(`<div class=github-IssueishDetailView-buildStatus>`),
  _tmpl$4$1 = /*#__PURE__*/web.template(`<div class="github-IssueishDetailView native-key-bindings"><div class=github-IssueishDetailView-container><header class=github-IssueishDetailView-header><div class=github-IssueishDetailView-headerColumn><a class=github-IssueishDetailView-avatar><img class=github-IssueishDetailView-avatarImage></a></div><div class="github-IssueishDetailView-headerColumn is-flexible"><div class="github-IssueishDetailView-headerRow is-fullwidth"><a class=github-IssueishDetailView-title></a></div><div class=github-IssueishDetailView-headerRow><a class=github-IssueishDetailView-headerLink title="open on GitHub.com">/<!>#</a><span class=github-IssueishDetailView-headerStatus></span></div><div class=github-IssueishDetailView-headerRow><span class=github-IssueishDetailView-meta><code class=github-IssueishDetailView-baseRefName></code> ‹ <code class=github-IssueishDetailView-headRefName></code></span></div></div><div class=github-IssueishDetailView-headerColumn>`);
const PR_DETAIL_VIEW_REPOSITORY = lib_graphql_index.graphql(`
  fragment prDetailView_repository on Repository {
    id
    name
    owner {
      login
    }
  }
`);
//   ${PR_TIMELINE_CONTROLLER_PULL_REQUEST}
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
  `, [lib_views_prCommitsView.PR_COMMITS_VIEW_PULL_REQUEST, PR_STATUSES_VIEW_PULL_REQUEST, lib_controllers_emojiReactionsController.EMOJI_REACTIONS_CONTROLLER_REACTABLE]);
const QUERY$2 = index$3.gql`
  ${PR_DETAIL_VIEW_REPOSITORY}
  ${PR_DETAIL_VIEW_PULL_REQUEST}
  query prDetailViewRefetchQuery(
    $repoId: ID!
    $issueishId: ID!
    $timelineCount: Int!
    $timelineCursor: String
    $commitCount: Int!
    $commitCursor: String
    $checkSuiteCount: Int!
    $checkSuiteCursor: String
    $checkRunCount: Int!
    $checkRunCursor: String
  ) {
    repository: node(id: $repoId) {
      ...prDetailView_repository
    }

    pullRequest: node(id: $issueishId) {
      ...prDetailView_pullRequest
    }
  }
`;
function usePrDetailViewQuery(_repo, _pr) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const repo = lib_graphql_index.readFragment(PR_DETAIL_VIEW_REPOSITORY, _repo);
  const pr = lib_graphql_index.readFragment(PR_DETAIL_VIEW_PULL_REQUEST, _pr);
  const params = () => ({
    repoId: repo.id,
    issueishId: pr.id,
    timelineCount: lib_gitPromptServer.PAGE_SIZE,
    timelineCursor: null,
    commitCount: lib_gitPromptServer.PAGE_SIZE,
    commitCursor: null,
    checkSuiteCount: lib_gitPromptServer.PAGE_SIZE,
    checkSuiteCursor: null,
    checkRunCount: lib_gitPromptServer.PAGE_SIZE,
    checkRunCursor: null
  });
  return index$2.useQuery(() => ({
    queryKey: lib_queries_keys.KEYS.pullRequestDetail(pr.url),
    async queryFn() {
      return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY$2, params());
    }
  }));
}
function PullRequestDetailView(props) {
  const $query = usePrDetailViewQuery(props.repository, props.pullRequest);
  const isRefreshing = () => $query.isRefetching;
  const refresh = () => $query.refetch();
  const repo = () => {
    if ($query.data?.repository) {
      return lib_graphql_index.readFragment(PR_DETAIL_VIEW_REPOSITORY, $query.data.repository);
    } else {
      return lib_graphql_index.readFragment(PR_DETAIL_VIEW_REPOSITORY, props.repository);
    }
  };
  const pr = () => {
    if ($query.data?.pullRequest) {
      return lib_graphql_index.readFragment(PR_DETAIL_VIEW_PULL_REQUEST, $query.data.pullRequest);
    } else {
      return lib_graphql_index.readFragment(PR_DETAIL_VIEW_PULL_REQUEST, props.pullRequest);
    }
  };
  const author = () => pr().author || lib_gitPromptServer.GHOST_USER;
  const onBranch = () => props.checkoutOperation.why() === lib_controllers_prCheckoutController.CHECKOUT_STATES.CURRENT;
  let refresher;
  solid.onMount(() => {
    refresher = new lib_periodicRefresher(PullRequestDetailView, {
      interval: () => 5 * 60 * 1000,
      getCurrentId: () => pr().id,
      refresh,
      minimumIntervalPerId: 2 * 60 * 1000
    });
  });
  solid.onCleanup(() => refresher?.destroy());
  const handleRefreshClick = event => {
    event.preventDefault();
    refresher?.refreshNow(true);
  };
  solid.createEffect(() => {
    console.log('Selected tab:', props.selectedTab, exports.SubTab[props.selectedTab]);
  });
  const refreshButtonClassNames = () => index.classnames('github-IssueishDetailView-headerRefreshButton', {
    refreshing: isRefreshing()
  });
  return (() => {
    var _el$ = _tmpl$4$1(),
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
    web.insert(_el$13, solid.createComponent(PullRequestStatusesView, {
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
      "class": "github-IssueishDetailView-checkoutButton'"
    }));
    web.insert(_el$2, solid.createComponent(tabs_exports.Root, {
      get children() {
        return [solid.createComponent(tabs_exports.List, {
          "class": "github-tablist",
          get children() {
            return [solid.createComponent(tabs_exports.Trigger, {
              "class": "github-tab",
              get value() {
                return exports.SubTab[exports.SubTab.OVERVIEW];
              },
              get children() {
                return [solid.createComponent(lib_atom_octicon, {
                  icon: "info",
                  "class": "github-tab-icon"
                }), "Overview"];
              }
            }), solid.createComponent(tabs_exports.Trigger, {
              "class": "github-tab",
              get value() {
                return exports.SubTab[exports.SubTab.BUILD_STATUS];
              },
              get children() {
                return [solid.createComponent(lib_atom_octicon, {
                  icon: "checklist",
                  "class": "github-tab-icon"
                }), "Build Status"];
              }
            }), solid.createComponent(tabs_exports.Trigger, {
              "class": "github-tab",
              get value() {
                return exports.SubTab[exports.SubTab.COMMITS];
              },
              get children() {
                return [solid.createComponent(lib_atom_octicon, {
                  icon: "git-commit",
                  "class": "github-tab-icon"
                }), "Commits", (() => {
                  var _el$20 = _tmpl$$5();
                  web.insert(_el$20, () => pr().countedCommits?.totalCount ?? '');
                  return _el$20;
                })()];
              }
            }), solid.createComponent(tabs_exports.Trigger, {
              "class": "github-tab",
              get value() {
                return exports.SubTab[exports.SubTab.FILES];
              },
              get children() {
                return [solid.createComponent(lib_atom_octicon, {
                  icon: "diff",
                  "class": "github-tab-icon"
                }), "Files", (() => {
                  var _el$21 = _tmpl$$5();
                  web.insert(_el$21, () => pr().changedFiles);
                  return _el$21;
                })()];
              }
            })];
          }
        }), solid.createComponent(tabs_exports.Content, {
          get value() {
            return exports.SubTab[exports.SubTab.OVERVIEW];
          },
          get children() {
            var _el$22 = _tmpl$2$3();
            web.insert(_el$22, solid.createComponent(GithubDotcomMarkdown, {
              get markdown() {
                return pr().bodyHTML || '<em>No description provided.</em>';
              },
              get switchToIssueish() {
                return props.switchToIssueish;
              }
            }), null);
            web.insert(_el$22, solid.createComponent(lib_controllers_emojiReactionsController.default, {
              get reactable() {
                return props.pullRequest;
              },
              get tooltips() {
                return props.tooltips;
              }
            }), null);
            return _el$22;
          }
        }), solid.createComponent(tabs_exports.Content, {
          get value() {
            return exports.SubTab[exports.SubTab.BUILD_STATUS];
          },
          get children() {
            var _el$23 = _tmpl$3$3();
            web.insert(_el$23, solid.createComponent(PullRequestStatusesView, {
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
        }), solid.createComponent(tabs_exports.Content, {
          get value() {
            return exports.SubTab[exports.SubTab.COMMITS];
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
        }), solid.createComponent(tabs_exports.Content, {
          get value() {
            return exports.SubTab[exports.SubTab.FILES];
          },
          "class": "github-IssueishDetailView-filesChanged"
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
        return `${props.pullRequest.url}/files`;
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

var _tmpl$$4 = /*#__PURE__*/web.template(`<div>Issue/PR #<!> not found`),
  _tmpl$2$2 = /*#__PURE__*/web.template(`<p>(shrug)`),
  _tmpl$3$2 = /*#__PURE__*/web.template(`<p>It is a pull request! (temporary)`);
const DEBUG$2 = true;
const CONSOLE$2 = new lib_utils_console('[IssueishDetailController]', {
  enabled: DEBUG$2
});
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
  `, [lib_views_issueDetailView.ISSUE_DETAIL_VIEW_REPOSITORY, lib_views_issueDetailView.ISSUE_DETAIL_VIEW_ISSUE, lib_controllers_prCheckoutController.PR_CHECKOUT_CONTROLLER_REPOSITORY, PR_DETAIL_VIEW_REPOSITORY, lib_controllers_prCheckoutController.PR_CHECKOUT_CONTROLLER_PULL_REQUEST, PR_DETAIL_VIEW_PULL_REQUEST]);
function IssueishDetailController(props) {
  CONSOLE$2.log('Props:', {
    ...props
  });
  const fragment = () => lib_graphql_index.readFragment(ISSUEISH_DETAIL_CONTROLLER_REPOSITORY, props.repository);
  const typename = () => {
    return fragment()?.issueish?.__typename ?? null;
  };
  const issue = () => typename() === 'Issue' ? fragment()?.issueish : null;
  const pullRequest = () => typename() === 'PullRequest' ? fragment()?.issueish : null;
  const openCommit = async ({
    sha
  }) => {
    if (!props.workdirPath) throw new Error('No workdir path');
    const uri = lib_items_commitDetailItem.buildURI(props.workdirPath, sha);
    return await props.workspace.open(uri, {
      pending: true
    });
  };
  const openReviews = async () => {
    if (typename() !== 'PullRequest' || !props.workdirPath) {
      throw new Error('Cannot open review');
    }
    const uri = ReviewsItem.buildURI({
      host: props.endpoint.getHost(),
      owner: fragment()?.owner.login ?? '',
      repo: fragment()?.name ?? '',
      number: String(props.issueishNumber),
      workdir: props.workdirPath
    });
    return await props.workspace.open(uri);
  };
  const prCheckoutPullRequest = () => {
    let frag = fragment();
    return frag.issueish?.__typename === 'Issue' ? null : frag.issueish;
  };
  // ...
  return solid.createComponent(solid.Switch, {
    get fallback() {
      return _tmpl$2$2();
    },
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return !fragment() || !issue() || !pullRequest();
        },
        get children() {
          var _el$ = _tmpl$$4(),
            _el$2 = _el$.firstChild,
            _el$4 = _el$2.nextSibling;
            _el$4.nextSibling;
          web.insert(_el$, () => props.issueishNumber, _el$4);
          return _el$;
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return web.memo(() => !!(typename() === 'PullRequest' && !issue() && prCheckoutPullRequest()))() && fragment();
        },
        children: frag => [_tmpl$3$2(), solid.createComponent(lib_controllers_prCheckoutController.default, {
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
          children: checkoutOperation => solid.createComponent(PullRequestDetailView, {
            get repository() {
              return props.repository;
            },
            get pullRequest() {
              return frag().issueish;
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
            get workspace() {
              return props.workspace;
            },
            get commands() {
              return props.commands;
            },
            get keymaps() {
              return props.keymaps;
            },
            get tooltips() {
              return props.tooltips;
            },
            get config() {
              return props.config;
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
        })]
      })];
    }
  });
}

var _tmpl$$3 = /*#__PURE__*/web.template(`<p>(query error)`),
  _tmpl$2$1 = /*#__PURE__*/web.template(`<p>Your token no longer has sufficient authorizations. Please re-authenticate and generate a new one.`),
  _tmpl$3$1 = /*#__PURE__*/web.template(`<p>Has token`),
  _tmpl$4 = /*#__PURE__*/web.template(`<p>repo error`),
  _tmpl$5 = /*#__PURE__*/web.template(`<p>query error`),
  _tmpl$6 = /*#__PURE__*/web.template(`<p>PR!`);
const DEBUG$1 = true;
const CONSOLE$1 = new lib_utils_console('[IssueishDetailContainer]', {
  enabled: DEBUG$1
});
const QUERY$1 = lib_graphql_index.graphql(`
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
  `, [lib_containers_aggregatedReviewsContainer.AGGREGATED_REVIEWS_CONTAINER_PULL_REQUEST, ISSUEISH_DETAIL_CONTROLLER_REPOSITORY]);
function useIssueishDetailContainerQuery(token, params) {
  const client = lib_hooks_useGithubClient.useGithubClientWithToken(token);
  const enabled = () => typeof token() === 'string';
  const variables = () => {
    let {
      owner,
      repo,
      issueishNumber
    } = params?.();
    return {
      repoOwner: owner,
      repoName: repo,
      issueishNumber,
      timelineCount: lib_gitPromptServer.PAGE_SIZE,
      timelineCursor: null,
      commitCount: lib_gitPromptServer.PAGE_SIZE,
      commitCursor: null,
      reviewCount: lib_gitPromptServer.PAGE_SIZE,
      reviewCursor: null,
      threadCount: lib_gitPromptServer.PAGE_SIZE,
      threadCursor: null,
      commentCount: lib_gitPromptServer.PAGE_SIZE,
      commentCursor: null,
      checkSuiteCount: lib_gitPromptServer.CHECK_SUITE_PAGE_SIZE,
      checkSuiteCursor: null,
      checkRunCount: lib_gitPromptServer.CHECK_RUN_PAGE_SIZE,
      checkRunCursor: null
    };
  };
  return index$2.useQuery(() => {
    let vars = variables();
    const parameters = params?.();
    return {
      queryKey: lib_queries_keys.KEYS.issueishDetailContainer(parameters),
      async queryFn() {
        return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY$1, vars);
      },
      enabled: !!parameters && enabled()
    };
  });
}
function IssueishDetailContainer(props) {
  CONSOLE$1.log('Props:', {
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
  const $query = useIssueishDetailContainerQuery(token, queryVariables);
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
  const prId = () => {
    return pullRequest()?.id ?? null;
  };
  const pullRequest = () => {
    let issueish = $query.data?.repository?.issueish;
    if (!issueish) return null;
    if (issueish.__typename !== 'PullRequest') return null;
    return issueish;
  };
  const renderWithCommentResult = (repoData, queryResult, {
    errors,
    commentThreads,
    loading
  }) => {
    CONSOLE$1.log('renderWithCommentResult:', repoData);
    let nonEmptyThreads = commentThreads.filter(each => {
      return (each.comments?.length ?? 0) > 0;
    });
    let totalCount = nonEmptyThreads.length;
    let resolvedCount = nonEmptyThreads.filter(each => each.thread.isResolved).length;
    if (errors && errors.length > 0) {
      let descriptions = errors.map(e => e.toString());
      return solid.createComponent(lib_views_errorView, {
        title: "Unable to fetch review comments",
        descriptions: descriptions,
        retry: retry,
        logout: handleLogout
      });
    }
    return solid.createComponent(IssueishDetailController, solid.mergeProps({
      get repository() {
        return queryResult.repository;
      }
    }, repoData, {
      reviewCommentsLoading: loading,
      reviewCommentsTotalCount: totalCount,
      reviewCommentsResolvedCount: resolvedCount,
      reviewCommentThreads: nonEmptyThreads,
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
      get workspace() {
        return props.workspace;
      },
      get commands() {
        return props.commands;
      },
      get keymaps() {
        return props.keymaps;
      },
      get tooltips() {
        return props.tooltips;
      },
      get config() {
        return props.config;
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
  };
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return token() instanceof Error;
        },
        get children() {
          return [_tmpl$$3(), solid.createComponent(lib_views_queryErrorView.default, {
            get error() {
              return token();
            },
            login: handleLogin,
            logout: handleLogout,
            retry: handleTokenRetry
          })];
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
              return _tmpl$2$1();
            }
          });
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return typeof token() === 'string';
        },
        get children() {
          return [_tmpl$3$1(), solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
            get token() {
              return token();
            },
            get children() {
              return solid.createComponent(solid.Switch, {
                get children() {
                  return [solid.createComponent(solid.Match, {
                    get when() {
                      return repoData.error;
                    },
                    get children() {
                      return [_tmpl$4(), solid.createComponent(lib_views_queryErrorView.default, {
                        get error() {
                          return repoData.error;
                        },
                        login: handleLogin,
                        logout: handleLogout,
                        retry: refetchRepoData
                      })];
                    }
                  }), solid.createComponent(solid.Match, {
                    get when() {
                      return $query.isError;
                    },
                    get children() {
                      return [_tmpl$5(), solid.createComponent(lib_views_queryErrorView.default, {
                        get error() {
                          return $query.error;
                        },
                        login: handleLogin,
                        logout: handleLogout,
                        retry: refetchRepoData
                      })];
                    }
                  }), solid.createComponent(solid.Match, {
                    get when() {
                      return prId();
                    },
                    get children() {
                      return [_tmpl$6(), solid.createComponent(lib_containers_aggregatedReviewsContainer.default, {
                        get prId() {
                          return prId();
                        },
                        get pullRequest() {
                          return pullRequest();
                        },
                        children: aggregatedReviews => {
                          CONSOLE$1.log('Has aggregated reviews:', aggregatedReviews);
                          let data = repoData();
                          if (!data) {
                            CONSOLE$1.log('No repo data');
                            return null;
                          }
                          if (!$query.data) {
                            CONSOLE$1.log('No query data');
                            return null;
                          }
                          return renderWithCommentResult(data, $query.data, aggregatedReviews);
                        }
                      })];
                    }
                  })];
                }
              });
            }
          })];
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

const DEBUG = true;
const CONSOLE = new lib_utils_console('[IssueishDetailItem]', {
  enabled: DEBUG
});
exports.SubTab = void 0;
(function (SubTab) {
  SubTab[SubTab["OVERVIEW"] = 0] = "OVERVIEW";
  SubTab[SubTab["BUILD_STATUS"] = 1] = "BUILD_STATUS";
  SubTab[SubTab["COMMITS"] = 2] = "COMMITS";
  SubTab[SubTab["FILES"] = 3] = "FILES";
})(exports.SubTab || (exports.SubTab = {}));
function IssueishDetailItemView(rawProps) {
  const props = solid.mergeProps({
    initSelectedTab: exports.SubTab.OVERVIEW
  }, rawProps);
  CONSOLE.log('Props:', {
    ...props
  });
  const paneItemContextValue = solid.useContext(lib_atom_paneItem.PaneItemContext);
  if (!paneItemContextValue) {
    throw new Error('Must instantiate IssueishDetailItemView within a PaneItem');
  }
  const {
    params,
    openItem
  } = paneItemContextValue;
  let item = openItem.getPaneItem();
  let title = `${params.owner}/${params.repo}#${params.issueishNumber}`;
  item?.setTitle(title);
  let hasTerminatedPendingState = false;
  const emitter = new atom$1.Emitter();
  if (item) {
    Object.assign(item, {
      observeEmbeddedTextEditor(cb) {
        setEditorCallbacks(prev => prev.concat([cb]));
      },
      hasTerminatedPendingState: false,
      onDidTerminatePendingState(callback) {
        return emitter.on('did-terminate-pending-state', callback);
      },
      terminatePendingState() {
        if (!hasTerminatedPendingState) {
          hasTerminatedPendingState = true;
          emitter.emit('did-terminate-pending-state');
        }
      },
      getWorkingDirectory() {
        return params.workingDirectory;
      }
    });
  }
  // TEMP
  let coercedParams = params;
  let normalizedParams = {
    ...coercedParams,
    issueishNumber: Number(coercedParams.issueishNumber)
  };
  let [refEditor, setRefEditor] = solid.createSignal();
  let [editorCallbacks, setEditorCallbacks] = solid.createSignal([]);
  const [state, setState] = solid.createSignal({
    ...normalizedParams,
    initChangedFilePath: '',
    initChangedFilePosition: 0,
    selectedTab: props.initSelectedTab
  });
  const [currentRepository, setCurrentRepository] = solid.createSignal((() => {
    if (params.workingDirectory === '') {
      return lib_models_repository.absent();
    }
    return props.workdirContextPool.add(params.workingDirectory).getRepository();
  })());
  const switchToIssueish = async (owner, repo, number) => {
    const pool = props.workdirContextPool;
    let stateValue = state();
    ({
      owner: stateValue.owner,
      repo: stateValue.repo,
      issueishNumber: stateValue.issueishNumber
    });
    let nextRepository;
    if (await currentRepository().hasGitHubRemote(stateValue.host, owner, repo)) {
      nextRepository = currentRepository();
    } else {
      nextRepository = (await pool.getMatchingContext(stateValue.host, owner, repo))?.getRepository();
    }
    if (!nextRepository) {
      throw new Error('Could not determine repository');
    }
    setState(prevState => ({
      ...prevState,
      owner,
      repo,
      issueishNumber: number
    }));
    setCurrentRepository(nextRepository);
  };
  solid.createEffect(() => {
    let textEditor = refEditor();
    // @ts-ignore
    if (!textEditor?.isAlive()) return;
    for (let cb of editorCallbacks()) {
      cb(textEditor);
    }
  });
  solid.onMount(() => {
    if (currentRepository().isAbsent()) {
      switchToIssueish(params.owner, params.repo, Number(params.issueishNumber));
    }
  });
  const onTabSelected = index => {
    setState(prevState => ({
      ...prevState,
      selectedTab: index,
      initChangedFilePath: '',
      initChangedFilePosition: 0
    }));
  };
  const onOpenFilesTab = callback => {
    return emitter.on('on-open-files-tab', callback);
  };
  const handleTitleChanged = newTitle => {
    return item?.setTitle(newTitle);
  };
  const destroy = () => openItem.destroy();
  const itemType = 'IssueishDetailItem';
  return solid.createComponent(IssueishDetailContainer, {
    get endpoint() {
      return lib_models_endpoint.getEndpoint(state().host);
    },
    get owner() {
      return state().owner;
    },
    get repo() {
      return state().repo;
    },
    get issueishNumber() {
      return state().issueishNumber;
    },
    get initChangedFilePath() {
      return state().initChangedFilePath;
    },
    get initChangedFilePosition() {
      return state().initChangedFilePosition;
    },
    get selectedTab() {
      return state().selectedTab;
    },
    onTabSelected: onTabSelected,
    onOpenFilesTab: onOpenFilesTab,
    get repository() {
      return currentRepository();
    },
    get workspace() {
      return props.workspace;
    },
    get loginModel() {
      return props.loginModel;
    },
    onTitleChange: handleTitleChanged,
    switchToIssueish: switchToIssueish,
    get commands() {
      return props.commands;
    },
    get keymaps() {
      return props.keymaps;
    },
    get tooltips() {
      return props.tooltips;
    },
    get config() {
      return props.config;
    },
    destroy: destroy,
    itemType: itemType,
    refEditor: setRefEditor
  });
}
class IssueishDetailItem {
  static buildURI({
    host,
    owner,
    repo,
    number,
    workdir
  }) {
    const encodeOptionalParam = param => param ? encodeURIComponent(param) : '';
    return 'atomx-github-solidjs://issueish/' + encodeURIComponent(host) + '/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + '/' + encodeURIComponent(number) + '?workdir=' + encodeOptionalParam(workdir);
  }
}
IssueishDetailItem.URI_PATTERN = 'atomx-github-solidjs://issueish/{host}/{owner}/{repo}/{issueishNumber}?workdir={workingDirectory}';
IssueishDetailItem.View = IssueishDetailItemView;

var _tmpl$$2 = /*#__PURE__*/web.template(`<a>`);
function IssueishLink(props) {
  const handleClick = event => handleClickEvent(event, props.url);
  const [_, rest] = solid.splitProps(props, ['url', 'children']);
  return (() => {
    var _el$ = _tmpl$$2();
    web.spread(_el$, solid.mergeProps(rest, {
      "onClick": handleClick
    }), false, true);
    web.insert(_el$, () => props.children);
    return _el$;
  })();
}
function handleClickEvent(event, url) {
  event.preventDefault();
  event.stopPropagation();
  if (!event.shiftKey) {
    return openIssueishLinkInNewTab(url, {
      activate: !(event.metaKey || event.ctrlKey)
    });
  } else {
    // Open in browser if shift key held
    return openLinkInBrowser(url);
  }
}
// eslint-disable-next-line no-shadow
function openIssueishLinkInNewTab(url, options = {}) {
  const uri = getAtomUriForGithubUrl(url);
  if (uri) {
    return openInNewTab(uri, options);
  } else {
    return null;
  }
}
function openInNewTab(uri, {
  activate = true
} = {}) {
  return atom.workspace.open(uri, {
    activateItem: activate
  });
}
async function openLinkInBrowser(uri) {
  await require$$0.shell.openExternal(uri);
}
function getAtomUriForGithubUrl(githubUrl) {
  return getUriForData(getDataFromGithubUrl(githubUrl));
}
function getDataFromGithubUrl(githubUrl) {
  const {
    hostname,
    pathname
  } = url.parse(githubUrl);
  if (!pathname) throw new Error('Invalid URL');
  const [repoOwner, repoName, type, issueishNumber] = pathname.split('/').filter(s => s);
  return {
    hostname,
    repoOwner,
    repoName,
    type,
    issueishNumber: parseInt(issueishNumber, 10)
  };
}
function getUriForData({
  hostname,
  repoOwner,
  repoName,
  type,
  issueishNumber
}) {
  if (hostname !== 'github.com' || !['pull', 'issues'].includes(type) || !issueishNumber || isNaN(issueishNumber)) {
    return null;
  } else {
    return IssueishDetailItem.buildURI({
      host: 'github.com',
      owner: repoOwner,
      repo: repoName,
      number: issueishNumber
    });
  }
}

var _tmpl$$1 = /*#__PURE__*/web.template(`<div tabindex=-1>`);
function GithubDotcomMarkdown(rawProps) {
  let props = solid.mergeProps({
    class: '',
    handleClickEvent,
    openIssueishLinkInNewTab,
    openLinkInBrowser: openLinkInBrowser
  }, rawProps);
  let html = solid.createMemo(() => lib_gitPromptServer.renderMarkdown(props.markdown));
  let rootClassNames = () => index.classnames('github-DotComMarkdownHtml', 'native-key-bindings', props.class);
  let commandsSub;
  let clickSub;
  let tooltipSubs = new atom$1.CompositeDisposable();
  solid.onMount(() => {
    if (!refRoot) return;
    commandsSub?.dispose();
    commandsSub = atom.commands.add(refRoot, {
      'github:open-link-in-new-tab': openLinkInNewTab,
      'github:open-link-in-browser': openLinkInBrowser$1,
      'github:open-link-in-this-tab': openLinkInThisTab
    });
    refRoot.addEventListener('click', handleClick);
    clickSub = new atom$1.Disposable(() => refRoot.removeEventListener('click', handleClick));
    tooltipSubs?.dispose();
    tooltipSubs = new atom$1.CompositeDisposable();
    let mentionElements = Array.from(refRoot.querySelectorAll('.user-mention'));
    for (let node of mentionElements) {
      if (!(node instanceof HTMLElement)) continue;
      let item = new lib_items_userMentionTooltipItem(node.textContent);
      tooltipSubs.add(atom.tooltips.add(node, {
        trigger: 'hover',
        delay: {
          show: 0,
          hide: 0
        },
        class: 'github-Popover',
        item
      }));
      tooltipSubs.add(new atom$1.Disposable(() => item.destroy()));
    }
    let issueElements = Array.from(refRoot.querySelectorAll('.issue-link'));
    for (let node of issueElements) {
      if (!(node instanceof HTMLElement)) continue;
      let href = node.getAttribute('href');
      if (!href) continue;
      let item = new lib_items_issueishTooltipItem(href);
      tooltipSubs.add(atom.tooltips.add(node, {
        trigger: 'hover',
        delay: {
          show: 0,
          hide: 0
        },
        class: 'github-Popover',
        item
      }));
      tooltipSubs.add(new atom$1.Disposable(() => item.destroy()));
    }
  });
  solid.onCleanup(() => {
    commandsSub?.dispose();
    clickSub?.dispose();
    tooltipSubs?.dispose();
  });
  const handleClick = event => {
    if (!lib_gitPromptServer.eventHasElementTarget(event)) return;
    if (event.target.dataset.url) {
      return props.handleClickEvent?.(event, event.target.dataset.url);
    } else {
      return null;
    }
  };
  const openLinkInNewTab = event => {
    if (!lib_gitPromptServer.eventHasElementTarget(event) || !event.target.dataset.url) {
      throw new Error('Impossible');
    }
    return props.openIssueishLinkInNewTab?.(event.target.dataset.url, {});
  };
  const openLinkInThisTab = event => {
    if (!lib_gitPromptServer.eventHasElementTarget(event)) return;
    if (!event.target.dataset.url) return;
    const {
      repoOwner,
      repoName,
      issueishNumber
    } = getDataFromGithubUrl(event.target.dataset.url);
    props.switchToIssueish(repoOwner, repoName, issueishNumber);
  };
  const openLinkInBrowser$1 = event => {
    if (!(event.target instanceof HTMLElement)) return;
    let url = event.target.getAttribute('href');
    if (!url) return;
    return props.openLinkInBrowser?.(url);
  };
  let refRoot;
  return (() => {
    var _el$ = _tmpl$$1();
    var _ref$ = refRoot;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : refRoot = _el$;
    solid.createRenderEffect(_p$ => {
      var _v$ = rootClassNames(),
        _v$2 = html();
      _v$ !== _p$.e && web.className(_el$, _p$.e = _v$);
      _v$2 !== _p$.t && (_el$.innerHTML = _p$.t = _v$2);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$;
  })();
}

var _tmpl$ = /*#__PURE__*/web.template(`<span class=github-PrStatuses-list-item-title>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<a class=github-PrStatuses-list-item-details-link>Details`),
  _tmpl$3 = /*#__PURE__*/web.template(`<li class="github-PrStatuses-list-item github-PrStatuses-list-item--checkRun"><span class=github-PrStatuses-list-item-icon></span><a class=github-PrStatuses--list-item-name></a><div class=github-PrStatuses-list-item-context>`);
const CHECK_RUN_VIEW_CHECK_RUN = lib_graphql_index.graphql(`
  fragment checkRunView_checkRun on CheckRun {
    name
    status
    conclusion
    title
    summary
    permalink
    detailsUrl
  }
`);
function CheckRunView(props) {
  let checkRun = () => lib_graphql_index.readFragment(CHECK_RUN_VIEW_CHECK_RUN, props.checkRun);
  let sb = () => lib_models_buildStatus.buildStatusFromCheckResult(checkRun());
  return (() => {
    var _el$ = _tmpl$3(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling,
      _el$4 = _el$3.nextSibling;
    web.insert(_el$2, solid.createComponent(lib_atom_octicon, {
      get icon() {
        return sb().icon;
      },
      get ["class"]() {
        return `github-PrStatuses--${sb().classSuffix}`;
      }
    }));
    web.insert(_el$3, () => checkRun().name);
    web.insert(_el$4, solid.createComponent(solid.Show, {
      get when() {
        return checkRun().title;
      },
      get children() {
        var _el$5 = _tmpl$();
        web.insert(_el$5, () => checkRun().title);
        return _el$5;
      }
    }), null);
    web.insert(_el$4, solid.createComponent(solid.Show, {
      get when() {
        return checkRun().summary;
      },
      get children() {
        return solid.createComponent(GithubDotcomMarkdown, {
          "class": "github-PrStatuses-list-item-summary",
          get switchToIssueish() {
            return props.switchToIssueish;
          },
          get markdown() {
            return checkRun().summary ?? '';
          }
        });
      }
    }), null);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return checkRun().detailsUrl;
      },
      get children() {
        var _el$6 = _tmpl$2();
        solid.createRenderEffect(() => web.setAttribute(_el$6, "href", checkRun().detailsUrl));
        return _el$6;
      }
    }), null);
    solid.createRenderEffect(() => web.setAttribute(_el$3, "href", checkRun().permalink));
    return _el$;
  })();
}

// ${}
const CHECK_RUNS_ACCUMULATOR_CHECK_SUITE = lib_graphql_index.graphql(`
    fragment checkRunsAccumulator_checkSuite on CheckSuite {
      id
      checkRuns(first: $checkRunCount, after: $checkRunCursor) {
        pageInfo {
          hasNextPage
          endCursor
        }

        edges {
          cursor
          node {
            id
            status
            conclusion

            ...checkRunView_checkRun
          }
        }
      }
    }
  `, [CHECK_RUN_VIEW_CHECK_RUN]);
const QUERY = lib_graphql_index.graphql(`
    query checkRunsAccumulatorQuery(
      $id: ID!
      $checkRunCount: Int!
      $checkRunCursor: String
    ) {
      node(id: $id) {
        ... on CheckSuite {
          ...checkRunsAccumulator_checkSuite
        }
      }
    }
  `, [CHECK_RUNS_ACCUMULATOR_CHECK_SUITE]);
// interface QueryParams {
//   id: string;
//   checkRunCount: number;
//   checkRunCursor?: string | null;
//   [key: string]: unknown;
// }
//
// interface QueryResult {
//   node: CheckSuite;
// }
function createCheckRunsInfiniteQuery(checkSuite) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const initialParams = () => ({
    id: checkSuite.id,
    checkRunCount: lib_gitPromptServer.PAGE_SIZE
  });
  return index$2.useInfiniteQuery(() => ({
    queryKey: lib_queries_keys.KEYS.checkRuns(checkSuite.id),
    async queryFn({
      pageParam
    }) {
      let result = await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, pageParam);
      return result;
    },
    initialPageParam: initialParams(),
    getNextPageParam(lastPage) {
      let {
        hasNextPage,
        endCursor
      } = lastPage.checkRuns?.pageInfo ?? {};
      if (!hasNextPage) {
        return undefined;
      }
      return {
        ...initialParams(),
        checkRunCursor: endCursor
      };
    }
  }));
}
function CheckRunsAccumulator(props) {
  const $query = createCheckRunsInfiniteQuery(props.checkSuite);
  // let flatRunsList = (): CheckRun[] => {
  //   let result: CheckRun[] = [];
  //   for (let page of $query.data?.pages ?? []) {
  //     let runs = (page.node.checkRuns?.nodes ?? []).filter((s) => s !== null);
  //     result.push(...runs);
  //   }
  //   return result;
  // };
  //
  // createEffect(() => {
  //   props.runsBySuite.set(props.checkSuite, flatRunsList());
  // });
  let locator = page => (page.checkRuns?.edges ?? []).map(edge => edge?.node).filter(node => !!node);
  return solid.createComponent(lib_accumulators_accumulator, {
    query: $query,
    locator: locator,
    get onDidRefetch() {
      return props.onDidRefetch;
    },
    waitTimeMs: lib_gitPromptServer.PAGINATION_WAIT_TIME_MS,
    children: (error, checkRuns, loading) => {
      return props.children({
        error,
        checkRuns,
        loading
      });
    }
  });
}

const EMOJI_REACTIONS_VIEW_REACTABLE = index$3.gql`
  fragment emojiReactionsView_reactable on Reactable {
    id
    reactionGroups {
      content
      viewerHasReacted
      users {
        totalCount
      }
    }
    viewerCanReact
  }
`;
const CHECK_SUITES_ACCUMULATOR_COMMIT = lib_graphql_index.graphql(`
    fragment checkSuitesAccumulator_commit on Commit {
      id
      checkSuites(first: $checkSuiteCount, after: $checkSuiteCursor) {
        pageInfo {
          hasNextPage
          endCursor
        }

        edges {
          cursor
          node {
            id
            status
            conclusion

            ...checkSuiteView_checkSuite
            ...checkRunsAccumulator_checkSuite
          }
        }
      }
    }
  `, [CHECK_SUITE_VIEW_CHECK_SUITE, CHECK_RUNS_ACCUMULATOR_CHECK_SUITE]);
//
// export const REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD = gql`
//   ${EMOJI_REACTIONS_CONTROLLER_REACTABLE}
//   fragment reviewCommentsAccumulator_reviewThread on PullRequestReviewThread {
//     id
//     comments(first: $commentCount, after: $commentCursor) {
//       pageInfo {
//         hasNextPage
//         endCursor
//       }
//
//       edges {
//         cursor
//         node {
//           id
//           author {
//             avatarUrl
//             login
//             url
//           }
//           bodyHTML
//           body
//           isMinimized
//           state
//           viewerCanReact
//           viewerCanUpdate
//           path
//           position
//           createdAt
//           lastEditedAt
//           url
//           authorAssociation
//           ...emojiReactionsController_reactable
//         }
//       }
//     }
//   }
// `;
//
// const REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST = gql`
//   ${EMOJI_REACTIONS_CONTROLLER_REACTABLE}
//   fragment reviewSummariesAccumulator_pullRequest on PullRequest {
//     url
//     reviews(first: $reviewCount, after: $reviewCursor) {
//       pageInfo {
//         hasNextPage
//         endCursor
//       }
//
//       edges {
//         cursor
//         node {
//           id
//           body
//           bodyHTML
//           state
//           submittedAt
//           lastEditedAt
//           url
//           author {
//             login
//             avatarUrl
//             url
//           }
//           viewerCanUpdate
//           authorAssociation
//           ...emojiReactionsController_reactable
//         }
//       }
//     }
//   }
// `;
//
// export const REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST = gql`
//   ${REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD}
//   fragment reviewThreadsAccumulator_pullRequest on PullRequest {
//     url
//     reviewThreads(first: $threadCount, after: $threadCursor) {
//       pageInfo {
//         hasNextPage
//         endCursor
//       }
//
//       edges {
//         cursor
//         node {
//           id
//           isResolved
//           resolvedBy {
//             login
//           }
//           viewerCanResolve
//           viewerCanUnresolve
//
//           ...reviewCommentsAccumulator_reviewThread
//         }
//       }
//     }
//   }
// `;

exports.CHECK_RUNS_ACCUMULATOR_CHECK_SUITE = CHECK_RUNS_ACCUMULATOR_CHECK_SUITE;
exports.CHECK_RUN_VIEW_CHECK_RUN = CHECK_RUN_VIEW_CHECK_RUN;
exports.CHECK_SUITES_ACCUMULATOR_COMMIT = CHECK_SUITES_ACCUMULATOR_COMMIT;
exports.CHECK_SUITES_ACCUMULATOR_COMMIT$1 = CHECK_SUITES_ACCUMULATOR_COMMIT$1;
exports.CHECK_SUITE_VIEW_CHECK_SUITE = CHECK_SUITE_VIEW_CHECK_SUITE;
exports.CheckRunView = CheckRunView;
exports.CheckRunsAccumulator = CheckRunsAccumulator;
exports.CheckSuiteView = CheckSuiteView;
exports.CheckSuitesAccumulator = CheckSuitesAccumulator;
exports.EMOJI_REACTIONS_VIEW_REACTABLE = EMOJI_REACTIONS_VIEW_REACTABLE;
exports.GithubDotcomMarkdown = GithubDotcomMarkdown;
exports.ISSUEISH_DETAIL_CONTROLLER_REPOSITORY = ISSUEISH_DETAIL_CONTROLLER_REPOSITORY;
exports.IssueishDetailContainer = IssueishDetailContainer;
exports.IssueishDetailController = IssueishDetailController;
exports.IssueishDetailItem = IssueishDetailItem;
exports.IssueishLink = IssueishLink;
exports.PR_DETAIL_VIEW_PULL_REQUEST = PR_DETAIL_VIEW_PULL_REQUEST;
exports.PR_DETAIL_VIEW_REPOSITORY = PR_DETAIL_VIEW_REPOSITORY;
exports.PR_STATUSES_VIEW_PULL_REQUEST = PR_STATUSES_VIEW_PULL_REQUEST;
exports.PullRequestDetailView = PullRequestDetailView;
exports.PullRequestStatusesView = PullRequestStatusesView;
exports.REVIEWS_CONTROLLER_PULL_REQUEST = REVIEWS_CONTROLLER_PULL_REQUEST;
exports.REVIEWS_CONTROLLER_REPOSITORY = REVIEWS_CONTROLLER_REPOSITORY;
exports.REVIEWS_CONTROLLER_VIEWER = REVIEWS_CONTROLLER_VIEWER;
exports.ReviewsContainer = ReviewsContainer;
exports.ReviewsController = ReviewsController;
exports.ReviewsItem = ReviewsItem;
exports.ReviewsView = ReviewsView;
exports.getDataFromGithubUrl = getDataFromGithubUrl;
exports.handleClickEvent = handleClickEvent;
exports.openIssueishLinkInNewTab = openIssueishLinkInNewTab;
exports.openLinkInBrowser = openLinkInBrowser;
