import { Disposable } from 'atom';
import * as path from 'path';
import { createEffect, createSignal, on, onMount, untrack } from 'solid-js';

import { useAtom } from '../atom-environment';

import BranchSet from '../models/branch-set';
import type { CommentTranslations } from '../models/comment-position';
import { Endpoint } from '../models/endpoint';
import MultiFilePatch from '../models/patch/multi-file-patch';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';

import { RSAPullRequestReview } from '../accumulators/review-summaries-accumulator';
import {
  RCAGroupedCommentsByThread,
  RCAReviewThread
} from '../accumulators/review-threads-accumulator';
import { FragmentOf, graphql, readFragment } from '../graphql/index';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import IssueishDetailItem from '../items/issueish-detail-item';
import useAddPrReviewCommentMutation from '../mutations/add-pr-review-comment';
import useDeletePrReviewMutation from '../mutations/delete-pr-review';
import useDeletePrReviewCommentMutation from '../mutations/delete-pr-review-comment';
import useResolvePrReviewThreadMutation from '../mutations/resolve-review-thread';
import useSubmitPrReviewMutation from '../mutations/submit-pr-review';
import useUnresolvePrReviewThreadMutation from '../mutations/unresolve-review-thread';
import useUpdatePrReviewCommentMutation from '../mutations/update-pr-review-comment';
import useUpdatePrReviewSummaryMutation from '../mutations/update-pr-review-summary';
import { useReportQueryError } from '../views/query-error-view';
import ReviewsView from '../views/reviews-view';

import PullRequestCheckoutController, {
  PR_CHECKOUT_CONTROLLER_PULL_REQUEST,
  PR_CHECKOUT_CONTROLLER_REPOSITORY
} from './pr-checkout-controller';

// Milliseconds to update `highlightedThreadIDs`.
const FLASH_DELAY = 1500;

export const REVIEWS_CONTROLLER_REPOSITORY = graphql(
  `
    fragment reviewsController_repository on Repository {
      ...prCheckoutController_repository
    }
  `,
  [PR_CHECKOUT_CONTROLLER_REPOSITORY]
);

export const REVIEWS_CONTROLLER_VIEWER = graphql(`
  fragment reviewsController_viewer on User {
    id
    login
    avatarUrl
  }
`);

export const REVIEWS_CONTROLLER_PULL_REQUEST = graphql(
  `
    fragment reviewsController_pullRequest on PullRequest {
      id
      ...prCheckoutController_pullRequest
    }
  `,
  [PR_CHECKOUT_CONTROLLER_PULL_REQUEST]
);

// The viewer's pending (draft) review on a pull request, if any. GitHub only
// ever returns the viewer's own pending reviews, and allows at most one.
const PENDING_REVIEW_QUERY = graphql(`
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

export interface ReviewsControllerProps {
  // API data
  viewer: FragmentOf<typeof REVIEWS_CONTROLLER_VIEWER>;
  repository: FragmentOf<typeof REVIEWS_CONTROLLER_REPOSITORY>;
  pullRequest: FragmentOf<typeof REVIEWS_CONTROLLER_PULL_REQUEST>;
  summaries: RSAPullRequestReview[];
  commentThreads: RCAGroupedCommentsByThread;
  refetch(): Disposable | void;

  // Package models
  workdirContextPool: WorkdirContextPool;
  localRepository: Repository;
  isAbsent: boolean;
  isLoading: boolean;
  isPresent: boolean;
  isMerging: boolean;
  isRebasing: boolean;
  branches: BranchSet;
  remotes: RemoteSet;
  multiFilePatch: MultiFilePatch;
  initThreadID?: string;
  commentTranslations?: CommentTranslations;

  // Connection properties
  endpoint: Endpoint;

  // URL parameters
  owner: string;
  repo: string;
  number: number;
  workdir: string;

  // Action methods
  // TODO
}

const ImmutableSet = {
  copy<T>(existing: Set<T>) {
    return new Set<T>(Array.from(existing));
  },
  add<T>(existing: Set<T>, item: T) {
    let copied = this.copy(existing);
    copied.add(item);
    return copied;
  },
  delete<T>(existing: Set<T>, item: T) {
    let copied = this.copy(existing);
    copied.delete(item);
    return copied;
  }
};

export default function ReviewsController(props: ReviewsControllerProps) {
  const [contextLines, setContextLines] = createSignal<number>(4);
  const [postingToThreadID, setPostingToThreadID] = createSignal<string | null>(
    null
  );
  const { confirm, notifications, workspace } = useAtom();
  const client = useGithubClient();
  const [scrollToThreadID, setScrollToThreadID] = createSignal<
    string | undefined
  >(untrack(() => props.initThreadID));
  const [summarySectionOpen, setSummarySectionOpen] =
    createSignal<boolean>(true);
  const [commentSectionOpen, setCommentSectionOpen] =
    createSignal<boolean>(true);
  const [threadIDsOpen, setThreadIDsOpen] = createSignal<Set<string>>(
    new Set(untrack(() => (props.initThreadID ? [props.initThreadID] : [])))
  );
  const [highlightedThreadIDs, setHighlightedThreadIDs] = createSignal<
    Set<string>
  >(new Set());

  const reportQueryError = useReportQueryError();

  const pr = () =>
    readFragment(REVIEWS_CONTROLLER_PULL_REQUEST, props.pullRequest);
  const viewer = () => readFragment(REVIEWS_CONTROLLER_VIEWER, props.viewer);
  const repo = () =>
    readFragment(REVIEWS_CONTROLLER_REPOSITORY, props.repository);

  const prId = () => pr().id;

  const deleteReviewMutation = useDeletePrReviewMutation(prId);

  const addReviewComment = useAddPrReviewCommentMutation(prId);
  const resolveReviewThread = useResolvePrReviewThreadMutation(prId);
  const submitReview = useSubmitPrReviewMutation(prId);
  const unresolveReviewThread = useUnresolvePrReviewThreadMutation(prId);
  const updatePrReviewCommentMutation = useUpdatePrReviewCommentMutation(prId);
  const updatePrReviewSummaryMutation = useUpdatePrReviewSummaryMutation(prId);
  const deletePrReviewCommentMutation = useDeletePrReviewCommentMutation(prId);

  const openFile = async (filePath: string, lineNumber: number) => {
    await workspace.open(path.join(props.workdir, filePath), {
      initialLine: lineNumber - 1,
      initialColumn: 0,
      pending: true
    });
  };

  const openDiff = async (filePath: string, lineNumber: number) => {
    let item = await openPRDetailItem();
    if (!(item instanceof IssueishDetailItem)) return;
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
    return await workspace.open(uri, {
      pending: true,
      searchAllPanes: true
    });
  };

  const moreContext = () => {
    setContextLines((prev) => prev + 1);
  };

  const lessContext = () => {
    setContextLines((prev) => Math.max(prev - 1, 1));
  };

  const openIssueish = async (owner: string, repo: string, number: number) => {
    let host = props.endpoint.getHost();
    const localHasGithubRemote = await props.localRepository.hasGitHubRemote(
      host,
      owner,
      repo
    );
    const homeRepository = localHasGithubRemote
      ? props.localRepository
      : (
          await props.workdirContextPool.getMatchingContext(host, owner, repo)
        )?.getRepository();

    if (!homeRepository) {
      throw new Error('No such repository');
    }

    const uri = IssueishDetailItem.buildURI({
      host,
      owner,
      repo,
      number,
      workdir: homeRepository.getWorkingDirectoryPath()!
    });

    return workspace.open(uri, { pending: true, searchAllPanes: true });
  };

  const showSummaries = () => setSummarySectionOpen(true);
  const hideSummaries = () => setSummarySectionOpen(false);

  const showComments = () => setCommentSectionOpen(true);
  const hideComments = () => setCommentSectionOpen(false);

  const showThreadID = (commentID: string) => {
    setThreadIDsOpen(ImmutableSet.add(threadIDsOpen(), commentID));
  };

  const hideThreadID = (commentID: string) => {
    setThreadIDsOpen(ImmutableSet.delete(threadIDsOpen(), commentID));
  };

  const highlightThread = (threadId: string) => {
    setHighlightedThreadIDs(ImmutableSet.add(highlightedThreadIDs(), threadId));

    setTimeout(() => {
      setHighlightedThreadIDs(
        ImmutableSet.delete(highlightedThreadIDs(), threadId)
      );
    }, FLASH_DELAY);
  };

  const resolveThread = async (thread: RCAReviewThread) => {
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

  const unresolveThread = async (thread: RCAReviewThread) => {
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
    let result = await gqlQuery(client(), PENDING_REVIEW_QUERY, {
      pullRequestId: prId()
    });
    let node = result.node;
    return node?.__typename === 'PullRequest'
      ? (node.reviews?.nodes?.[0]?.id ?? null)
      : null;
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
  const addSingleComment = async (
    commentBody: string,
    threadID: string,
    _replyToID: string,
    callbacks: Record<string, (...args: unknown[]) => unknown> = {}
  ) => {
    // One reply at a time. Overlapping runs all see "no draft", all post, and
    // then race to submit (and clean up) the same pending review.
    if (untrack(postingToThreadID) !== null) return;

    // The viewer's draft review from before this reply (`undefined` until
    // checked), and any review created just for this reply.
    let pendingReviewID: string | null | undefined;
    let createdReviewID: string | null = null;
    try {
      setPostingToThreadID(threadID);

      pendingReviewID = await fetchPendingReviewID();

      let commentPromise = addReviewComment.mutateAsync({
        body: commentBody,
        pullRequestReviewThreadId: threadID,
        ...(pendingReviewID ? { pullRequestReviewId: pendingReviewID } : {})
      });
      callbacks.didSubmitComment?.();
      let result = await commentPromise;

      if (pendingReviewID) {
        notifications.addInfo('Reply added to your pending review', {
          description:
            'It will be posted when you submit your review on GitHub.',
          dismissable: true
        });
        return;
      }

      let review =
        result.addPullRequestReviewThreadReply?.comment?.pullRequestReview;
      // Decide from GitHub's answer rather than assuming: in some cases the
      // reply's review comes back already submitted, and submitting it again
      // fails ("Could not comment pull request review").
      if (review && review.state !== 'PENDING') return;

      createdReviewID = review?.id ?? null;
      await submitReview.mutateAsync({
        event: 'COMMENT',
        ...(createdReviewID
          ? { pullRequestReviewId: createdReviewID }
          : { pullRequestId: prId() })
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

  const updateComment = async (commentId: string, commentBody: string) => {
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

  const updateSummary = async (reviewId: string, reviewBody: string) => {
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

  const deleteComment = async (commentId: string) => {
    let choice = confirm({
      message: 'Delete this comment?',
      detailedMessage: 'This can’t be undone.',
      buttons: ['Delete', 'Cancel']
    });
    if (choice !== 0) return;
    try {
      await deletePrReviewCommentMutation.mutateAsync({ id: commentId });
    } catch (error) {
      reportQueryError('Unable to delete comment', error);
    }
  };

  onMount(() => {
    let threadId = scrollToThreadID();
    if (threadId) {
      highlightThread(threadId);
    }
  });

  createEffect(
    on(
      () => props.initThreadID,
      (currentID) => {
        if (!currentID) {
          setScrollToThreadID(undefined);
        } else {
          setThreadIDsOpen(ImmutableSet.add(threadIDsOpen(), currentID));
          highlightThread(currentID);
          setCommentSectionOpen(true);
          setScrollToThreadID(currentID);
        }
      }
    )
  );

  return (
    <PullRequestCheckoutController
      repository={repo()}
      pullRequest={pr()}
      localRepository={props.localRepository}
      isAbsent={props.isAbsent}
      isLoading={props.isLoading}
      isPresent={props.isPresent}
      isMerging={props.isMerging}
      isRebasing={props.isRebasing}
      branches={props.branches}
      remotes={props.remotes}
    >
      {(checkoutOperation) => {
        return (
          <ReviewsView
            checkoutOperation={checkoutOperation}
            contextLines={contextLines()}
            postingToThreadID={postingToThreadID() ?? undefined}
            summarySectionOpen={summarySectionOpen()}
            commentSectionOpen={commentSectionOpen()}
            threadIDsOpen={threadIDsOpen()}
            highlightedThreadIDs={highlightedThreadIDs()}
            scrollToThreadID={scrollToThreadID()}
            moreContext={moreContext}
            lessContext={lessContext}
            openFile={openFile}
            openDiff={openDiff}
            openPR={openPR}
            openIssueish={openIssueish}
            showSummaries={showSummaries}
            hideSummaries={hideSummaries}
            showComments={showComments}
            hideComments={hideComments}
            showThreadID={showThreadID}
            hideThreadID={hideThreadID}
            resolveThread={resolveThread}
            unresolveThread={unresolveThread}
            addSingleComment={addSingleComment}
            deleteComment={deleteComment}
            updateComment={updateComment}
            updateSummary={updateSummary}
            {...props}
          />
        );
      }}
    </PullRequestCheckoutController>
  );
}
