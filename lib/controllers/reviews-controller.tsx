import {
  Repository as GithubRepository,
  PullRequest,
  PullRequestReview,
  PullRequestReviewComment,
  PullRequestReviewThread
} from '@octokit/graphql-schema';
import {
  CommandRegistry,
  Config,
  Disposable,
  TooltipManager,
  Workspace
} from 'atom';

import * as path from 'path';
import { createEffect, createSignal, on, onMount } from 'solid-js';

import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import MultiFilePatch from '../models/patch/multi-file-patch';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';

import { RSAPullRequestReview } from '../accumulators/review-summaries-accumulator';
import { RCAGroupedCommentsByThread } from '../accumulators/review-threads-accumulator';
import { Confirm } from '../app';
import { FragmentOf, graphql, readFragment } from '../graphql/index';
import IssueishDetailItem from '../items/issueish-detail-item';
import useAddPrReviewMutation from '../mutations/add-pr-review';
import useAddPrReviewCommentMutation from '../mutations/add-pr-review-comment';
import useResolvePrReviewThreadMutation from '../mutations/resolve-review-thread';
import useSubmitPrReviewMutation from '../mutations/submit-pr-review';
import useUnresolvePrReviewThreadMutation from '../mutations/unresolve-review-thread';
import { QueryError } from '../views/query-error-view';
import ReviewsView from '../views/reviews-view';

import PullRequestCheckoutController, {
  PR_CHECKOUT_CONTROLLER_PULL_REQUEST,
  PR_CHECKOUT_CONTROLLER_REPOSITORY
} from './pr-checkout-controller';

// Milliseconds to update highlightedThreadIDs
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
  commentTranslations?: Map<
    string,
    {
      rawPositions: Set<number>;
      diffToFilePosition: Map<number, number>;
      fileTranslations: null | Map<number, { newPosition: number }>;
      digest: string;
    }
  >;

  // Connection properties
  endpoint: Endpoint;

  // URL parameters
  owner: string;
  repo: string;
  number: number;
  workdir: string;

  // Atom environment
  commands: CommandRegistry;
  config: Config;
  confirm: Confirm;
  tooltips: TooltipManager;
  workspace: Workspace;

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
  const addReview = useAddPrReviewMutation();
  const addReviewComment = useAddPrReviewCommentMutation();
  const resolveReviewThread = useResolvePrReviewThreadMutation();
  const submitReview = useSubmitPrReviewMutation();
  const unresolveReviewThread = useUnresolvePrReviewThreadMutation();

  const [contextLines, setContextLines] = createSignal<number>(4);
  const [postingToThreadID, setPostingToThreadID] = createSignal<string | null>(
    null
  );
  const [scrollToThreadID, setScrollToThreadID] = createSignal<
    string | undefined
  >(props.initThreadID);
  const [summarySectionOpen, setSummarySectionOpen] =
    createSignal<boolean>(true);
  const [commentSectionOpen, setCommentSectionOpen] =
    createSignal<boolean>(true);
  const [threadIDsOpen, setThreadIDsOpen] = createSignal<Set<string>>(
    new Set(props.initThreadID ? [props.initThreadID] : [])
  );
  const [highlightedThreadIDs, setHighlightedThreadIDs] = createSignal<
    Set<string>
  >(new Set());

  const pr = () =>
    readFragment(REVIEWS_CONTROLLER_PULL_REQUEST, props.pullRequest);
  const viewer = () => readFragment(REVIEWS_CONTROLLER_VIEWER, props.viewer);
  const repo = () =>
    readFragment(REVIEWS_CONTROLLER_REPOSITORY, props.repository);

  const openFile = async (filePath: string, lineNumber: number) => {
    await props.workspace.open(path.join(props.workdir, filePath), {
      initialLine: lineNumber - 1,
      initialColumn: 0,
      pending: true
    });
  };

  const openDiff = async (filePath: string, lineNumber: number) => {
    let item = await openPRDetailItem();
    // @ts-ignore TODO
    (item as any).openFilesTab({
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

    return props.workspace.open(uri, { pending: true, searchAllPanes: true });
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

  const resolveThread = async (thread: PullRequestReviewThread) => {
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

  const unresolveThread = async (thread: PullRequestReviewThread) => {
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

  const addSingleComment = async (
    commentBody: string,
    threadID: string,
    replyToID: string,
    commentPath: string,
    position: number,
    callbacks: Record<string, (...args: unknown[]) => unknown> = {}
  ) => {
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
          if (QueryError.is(error) && QueryError.is(e)) {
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

  const updateComment = async (commentId: string, commentBody: string) => {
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

  const updateSummary = async (reviewId: string, reviewBody: string) => {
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
            updateComment={updateComment}
            updateSummary={updateSummary}
            {...props}
          />
        );
      }}
    </PullRequestCheckoutController>
  );
}
