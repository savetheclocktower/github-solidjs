'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var path = require('path');
var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_items_issueishDetailItem = require('../items/issueish-detail-item.js');
var lib_mutations_addPrReviewComment = require('../mutations/add-pr-review-comment.js');
var lib_mutations_deletePrReview = require('../mutations/delete-pr-review.js');
var lib_mutations_deletePrReviewComment = require('../mutations/delete-pr-review-comment.js');
var lib_mutations_resolveReviewThread = require('../mutations/resolve-review-thread.js');
var lib_mutations_submitPrReview = require('../mutations/submit-pr-review.js');
var lib_mutations_unresolveReviewThread = require('../mutations/unresolve-review-thread.js');
var lib_mutations_updatePrReviewComment = require('../mutations/update-pr-review-comment.js');
var lib_mutations_updatePrReviewSummary = require('../mutations/update-pr-review-summary.js');
var lib_views_queryErrorView = require('../views/query-error-view.js');
var lib_views_reviewsView = require('../views/reviews-view.js');
var lib_controllers_prCheckoutController = require('./pr-checkout-controller.js');
require('../../graphql.web.js');
require('../../console.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../../index3.js');
require('./emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../../web.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../../helpers.js');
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
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../atom/tooltip.js');
require('./reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../queries/keys.js');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');
require('../models/comment-position.js');
require('crypto');
require('@pulsar-edit/whats-my-line');
require('../models/patch/file.js');
require('../models/review-state.js');
require('../views/actionable-review-view.js');
require('@electron/remote');
require('../atom/menu-context.js');
require('../views/checkout-button.js');
require('../views/github-dotcom-markdown.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../views/issueish-link.js');
require('../views/patch-preview-view.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../views/review-comment-view.js');
require('../views/time-ago.js');
require('../../moment.js');
require('../models/enableable-operation.js');
require('../models/pull-request-checkout.js');
require('../../composite-git-strategy.js');
require('../async-queue.js');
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

// Milliseconds to update `highlightedThreadIDs`.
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
// The viewer's pending (draft) review on a pull request, if any. GitHub only
// ever returns the viewer's own pending reviews, and allows at most one.
const PENDING_REVIEW_QUERY = lib_graphql_index.graphql(`
  query reviewsControllerPendingReviewQuery($pullRequestId: ID!) {
    node(id: $pullRequestId) {
      __typename
      ... on PullRequest {
        reviews(states: PENDING, first: 1) {
          nodes {
            id
          }
        }
      }
    }
  }
`);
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
  const [contextLines, setContextLines] = solid.createSignal(4);
  const [postingToThreadID, setPostingToThreadID] = solid.createSignal(null);
  const {
    confirm,
    notifications,
    workspace
  } = lib_atomEnvironment.useAtom();
  const client = lib_hooks_useGithubClient.useGithubClient();
  const [scrollToThreadID, setScrollToThreadID] = solid.createSignal(solid.untrack(() => props.initThreadID));
  const [summarySectionOpen, setSummarySectionOpen] = solid.createSignal(true);
  const [commentSectionOpen, setCommentSectionOpen] = solid.createSignal(true);
  const [threadIDsOpen, setThreadIDsOpen] = solid.createSignal(new Set(solid.untrack(() => props.initThreadID ? [props.initThreadID] : [])));
  const [highlightedThreadIDs, setHighlightedThreadIDs] = solid.createSignal(new Set());
  const reportQueryError = lib_views_queryErrorView.useReportQueryError();
  const pr = () => lib_graphql_index.readFragment(REVIEWS_CONTROLLER_PULL_REQUEST, props.pullRequest);
  const repo = () => lib_graphql_index.readFragment(REVIEWS_CONTROLLER_REPOSITORY, props.repository);
  const prId = () => pr().id;
  const deleteReviewMutation = lib_mutations_deletePrReview(prId);
  const addReviewComment = lib_mutations_addPrReviewComment(prId);
  const resolveReviewThread = lib_mutations_resolveReviewThread(prId);
  const submitReview = lib_mutations_submitPrReview(prId);
  const unresolveReviewThread = lib_mutations_unresolveReviewThread(prId);
  const updatePrReviewCommentMutation = lib_mutations_updatePrReviewComment(prId);
  const updatePrReviewSummaryMutation = lib_mutations_updatePrReviewSummary(prId);
  const deletePrReviewCommentMutation = lib_mutations_deletePrReviewComment(prId);
  const openFile = async (filePath, lineNumber) => {
    await workspace.open(path__namespace.join(props.workdir, filePath), {
      initialLine: lineNumber - 1,
      initialColumn: 0,
      pending: true
    });
  };
  const openDiff = async (filePath, lineNumber) => {
    let item = await openPRDetailItem();
    if (!(item instanceof lib_items_issueishDetailItem.default)) return;
    item.openFilesTab({
      changedFilePath: filePath,
      changedFilePosition: lineNumber
    });
  };
  const openPR = async () => {
    await openPRDetailItem();
  };
  const openPRDetailItem = async () => {
    let uri = lib_items_issueishDetailItem.default.buildURI({
      host: props.endpoint.getHost(),
      owner: props.owner,
      repo: props.repo,
      number: props.number,
      workdir: props.workdir
    });
    return await workspace.open(uri, {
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
    const uri = lib_items_issueishDetailItem.default.buildURI({
      host,
      owner,
      repo,
      number,
      workdir: homeRepository.getWorkingDirectoryPath()
    });
    return workspace.open(uri, {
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
      await resolveReviewThread.mutateAsync({
        threadId: thread.id
      });
      highlightThread(thread.id);
    } catch (err) {
      showThreadID(thread.id);
      reportQueryError('Unable to unresolve the comment thread', err);
    }
  };
  const unresolveThread = async thread => {
    if (!thread.viewerCanUnresolve) return;
    try {
      await unresolveReviewThread.mutateAsync({
        threadId: thread.id
        // viewerID: props.viewer.id,
        // viewerLogin: props.viewer.login
      });
      highlightThread(thread.id);
    } catch (err) {
      reportQueryError('Unable to unresolve the comment thread', err);
    }
  };
  /** The ID of the viewer's draft review on this pull request, if any. */
  const fetchPendingReviewID = async () => {
    let result = await lib_hooks_useGithubClient.gqlQuery(client(), PENDING_REVIEW_QUERY, {
      pullRequestId: prId()
    });
    let node = result.node;
    return node?.__typename === 'PullRequest' ? node.reviews?.nodes?.[0]?.id ?? null : null;
  };
  /**
   * Reply to a review thread, as github.com's Reply does:
   *
   * - If the viewer has a review in progress, the reply joins it and goes out
   *   when that review is submitted.
   * - Otherwise it's posted right away, as a one-comment review.
   *
   * GraphQL replies always belong to a pending review, so the second case is
   * two steps: reply (GitHub creates a pending review for it), then submit.
   */
  const addSingleComment = async (commentBody, threadID, _replyToID, callbacks = {}) => {
    // One reply at a time. Overlapping runs all see "no draft", all post, and
    // then race to submit (and clean up) the same pending review.
    if (solid.untrack(postingToThreadID) !== null) return;
    // The viewer's draft review from before this reply (`undefined` until
    // checked), and any review created just for this reply.
    let pendingReviewID;
    let createdReviewID = null;
    try {
      setPostingToThreadID(threadID);
      pendingReviewID = await fetchPendingReviewID();
      let commentPromise = addReviewComment.mutateAsync({
        body: commentBody,
        pullRequestReviewThreadId: threadID,
        ...(pendingReviewID ? {
          pullRequestReviewId: pendingReviewID
        } : {})
      });
      callbacks.didSubmitComment?.();
      let result = await commentPromise;
      if (pendingReviewID) {
        notifications.addInfo('Reply added to your pending review', {
          description: 'It will be posted when you submit your review on GitHub.',
          dismissable: true
        });
        return;
      }
      let review = result.addPullRequestReviewThreadReply?.comment?.pullRequestReview;
      // Decide from GitHub's answer rather than assuming: in some cases the
      // reply's review comes back already submitted, and submitting it again
      // fails ("Could not comment pull request review").
      if (review && review.state !== 'PENDING') return;
      createdReviewID = review?.id ?? null;
      await submitReview.mutateAsync({
        event: 'COMMENT',
        ...(createdReviewID ? {
          pullRequestReviewId: createdReviewID
        } : {
          pullRequestId: prId()
        })
      });
      createdReviewID = null;
    } catch (error) {
      callbacks.didFailComment?.();
      // Don't leave behind an empty or half-finished draft; it would block
      // the next reply ("one pending review per pull request"). If the reply
      // itself failed, GitHub may still have created a review for it, so ask.
      // (Only when there was no draft before; never touch the viewer's own.)
      if (pendingReviewID === null && createdReviewID === null) {
        createdReviewID = await fetchPendingReviewID().catch(() => null);
      }
      if (createdReviewID) {
        try {
          await deleteReviewMutation.mutateAsync({
            pullRequestReviewId: createdReviewID
          });
        } catch (deleteError) {
          reportQueryError('Unable to discard the unsent reply', deleteError);
        }
      }
      reportQueryError('Unable to post reply', error);
    } finally {
      setPostingToThreadID(null);
    }
  };
  const updateComment = async (commentId, commentBody) => {
    try {
      await updatePrReviewCommentMutation.mutateAsync({
        pullRequestReviewCommentId: commentId,
        body: commentBody
      });
    } catch (error) {
      reportQueryError('Unable to update comment', error);
      // Rethrow keeps us in edit mode.
      throw error;
    }
  };
  const updateSummary = async (reviewId, reviewBody) => {
    try {
      await updatePrReviewSummaryMutation.mutateAsync({
        pullRequestReviewId: reviewId,
        body: reviewBody
      });
    } catch (error) {
      reportQueryError('Unable to update review summary', error);
      // Rethrow keeps us in edit mode.
      throw error;
    }
  };
  const deleteComment = async commentId => {
    let choice = confirm({
      message: 'Delete this comment?',
      detailedMessage: 'This can’t be undone.',
      buttons: ['Delete', 'Cancel']
    });
    if (choice !== 0) return;
    try {
      await deletePrReviewCommentMutation.mutateAsync({
        id: commentId
      });
    } catch (error) {
      reportQueryError('Unable to delete comment', error);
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
      return solid.createComponent(lib_views_reviewsView, solid.mergeProps({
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
        deleteComment: deleteComment,
        updateComment: updateComment,
        updateSummary: updateSummary
      }, props));
    }
  });
}

exports.REVIEWS_CONTROLLER_PULL_REQUEST = REVIEWS_CONTROLLER_PULL_REQUEST;
exports.REVIEWS_CONTROLLER_REPOSITORY = REVIEWS_CONTROLLER_REPOSITORY;
exports.REVIEWS_CONTROLLER_VIEWER = REVIEWS_CONTROLLER_VIEWER;
exports.default = ReviewsController;
