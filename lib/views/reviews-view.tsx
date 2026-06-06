import {
  CommentAuthorAssociation,
  Repository as GithubRepository,
  PullRequest,
  PullRequestReview,
  PullRequestReviewComment,
  PullRequestReviewState,
  PullRequestReviewThread
} from '@octokit/graphql-schema';
import {
  CommandRegistry,
  Config,
  Disposable,
  TextEditor,
  TooltipManager,
  Workspace
} from 'atom';
import cx from 'classnames';
import { CompositeDisposable } from 'event-kit';
import * as path from 'path';
import {
  For,
  Match,
  Show,
  Switch,
  createEffect,
  createSignal,
  on,
  onMount
} from 'solid-js';

import AtomTextEditor from '../atom/atom-text-editor';
import Commands, { Command } from '../atom/commands';
import Octicon from '../atom/octicon';
import Tooltip from '../atom/tooltip';

import EnableableOperation from '../models/enableable-operation';
import MultiFilePatch from '../models/patch/multi-file-patch';

import { CHECKOUT_STATES } from '../controllers/pr-checkout-controller';
import { ReviewsControllerProps } from '../controllers/reviews-controller';

import { RSAPullRequestReview } from '../accumulators/review-summaries-accumulator';
import {
  RCAGroupedCommentsByThread,
  RCAReviewComment,
  RCAReviewThread
} from '../accumulators/review-threads-accumulator';
import { Confirm } from '../app';
import {
  GHOST_USER,
  eventHasElementTarget,
  isDisposable,
  last,
  toNativePathSep
} from '../helpers';
import { ItemOf } from '../types/util';

import ActionableReviewView from './actionable-review-view';
import CheckoutButton from './checkout-button';
import { GithubDotcomMarkdown } from './github-dotcom-markdown';
import { getDataFromGithubUrl } from './issueish-link';
import PatchPreviewView from './patch-preview-view';
import ReviewCommentView from './review-comment-view';
import TimeAgo from './time-ago';

const REVIEW_DECISION_MAP: Partial<
  Record<PullRequestReviewState, { icon: string; copy: string }>
> = {
  APPROVED: { icon: 'icon-check', copy: 'approved these changes' },
  COMMENTED: { icon: 'icon-comment', copy: 'commented' },
  CHANGES_REQUESTED: { icon: 'icon-alert', copy: 'requested changes' }
};

function iconAndCopyForReviewState(state: PullRequestReviewState) {
  return REVIEW_DECISION_MAP[state] ?? { icon: '', copy: '' };
}

const authorAssociationText: Record<CommentAuthorAssociation, string | null> = {
  MEMBER: 'Member',
  OWNER: 'Owner',
  COLLABORATOR: 'Collaborator',
  CONTRIBUTOR: 'Contributor',
  FIRST_TIME_CONTRIBUTOR: 'First-time contributor',
  FIRST_TIMER: 'First-timer',
  NONE: null,
  MANNEQUIN: null
};

type User = RCAReviewThread['resolvedBy'];

interface ReviewsViewProps {
  repository: ReviewsControllerProps['repository'];
  pullRequest: ReviewsControllerProps['pullRequest'];
  summaries: RSAPullRequestReview[];
  commentThreads: RCAGroupedCommentsByThread;
  refetch(done: () => unknown): Disposable | void;

  // Package models
  multiFilePatch: MultiFilePatch;
  contextLines: number;
  checkoutOperation: EnableableOperation;
  summarySectionOpen: boolean;
  commentSectionOpen: boolean;
  threadIDsOpen: Set<string>;
  highlightedThreadIDs: Set<string>;
  postingToThreadID?: string;
  scrollToThreadID?: string;
  commentTranslations?: Map<
    string,
    {
      rawPositions: Set<number>;
      diffToFilePosition: Map<number, number>;
      fileTranslations: null | Map<number, { newPosition: number }>;
      digest: string;
    }
  >;

  // For the dotcom link in the empty state
  number: number;
  repo: string;
  owner: string;
  workdir: string;

  // Atom environment
  commands: CommandRegistry;
  config: Config;
  confirm: Confirm;
  tooltips: TooltipManager;
  workspace: Workspace;

  // Action methods
  openFile(filePath: string, lineNumber: number): Promise<void>;
  openDiff(filePath: string, lineNumber: number): Promise<void>;
  openPR(): Promise<void>;
  moreContext(): void;
  lessContext(): void;
  openIssueish(owner: string, repo: string, number: number): Promise<object>;
  showSummaries(): void;
  hideSummaries(): void;
  showComments(): void;
  hideComments(): void;
  showThreadID(threadID: string): void;
  hideThreadID(threadID: string): void;
  resolveThread(thread: RCAReviewThread): Promise<void>;
  unresolveThread(thread: RCAReviewThread): Promise<void>;
  addSingleComment(
    commentBody: string,
    threadID: string,
    replyToID: string,
    commentPath: string,
    position: number,
    callbacks: Record<string, (...args: unknown[]) => unknown>
  ): Promise<void>;
  updateComment(commentId: string, commentBody: string): Promise<void>;
  updateSummary(reviewId: string, reviewBody: string): Promise<void>;
}

export default function ReviewsView(props: ReviewsViewProps) {
  const replyEditors = new Map<string, TextEditor>();
  const threadHolders = new Map<string, HTMLElement>();

  const [isRefreshing, setIsRefreshing] = createSignal<boolean>(false);

  let subs = new CompositeDisposable();

  const renderAuthorAssociation = (entity: {
    authorAssociation: CommentAuthorAssociation;
  }) => {
    let text = authorAssociationText[entity.authorAssociation];
    if (!text) return null;
    return (
      <span class="github-Review-authorAssociationBadge badge">{text}</span>
    );
  };

  const scrollToThread = (threadID: string) => {
    let threadHolder = threadHolders.get(threadID);
    // @ts-ignore Non-standard
    threadHolder?.scrollIntoViewIfNeeded();
  };

  const openFile = (event: Event) => {
    if (props.checkoutOperation.isEnabled()) return;
    let target = event.currentTarget;
    if (!(target instanceof HTMLElement)) return;
    if (!target.dataset.path || !target.dataset.line) return;
    props.openFile(target.dataset.path, parseInt(target.dataset.line, 10));
  };

  const openDiff = (event: Event) => {
    let target = event.currentTarget;
    if (!(target instanceof HTMLElement)) return;
    if (!target.dataset.path) return;
    props.openDiff(
      target.dataset.path,
      parseInt(target.dataset.line ?? '1', 10)
    );
  };

  const switchToIssueish = async (
    owner: string,
    name: string,
    number: number
  ) => {
    await props.openIssueish(owner, name, number);
  };

  const openIssueishLinkInNewTab = (event: Event) => {
    if (!eventHasElementTarget(event) || !event.target.dataset.url) {
      throw new Error('Impossible');
    }
    return openIssueishLinkUrlInNewTab(event.target.dataset.url);
  };

  const openIssueishLinkUrlInNewTab = (url: string) => {
    const { repoOwner, repoName, issueishNumber } = getDataFromGithubUrl(url);
    return props.openIssueish(repoOwner, repoName, issueishNumber);
  };

  const toggleSummaries = (event: Event) => {
    event.preventDefault();
    if (props.summarySectionOpen) {
      props.hideSummaries();
    } else {
      props.showSummaries();
    }
  };

  const submitReply = (
    replyEditor: TextEditor | undefined,
    thread: RCAReviewThread,
    lastComment: RCAReviewComment | undefined
  ) => {
    if (!replyEditor) {
      throw new Error('No reply editor');
    }
    if (!lastComment) {
      throw new Error('No parent comment');
    }
    let body = replyEditor.getText();
    const didSubmitComment = () => {
      replyEditor.setText('', { bypassReadOnly: true });
    };
    const didFailComment = () => {
      replyEditor.setText(body, { bypassReadOnly: true });
    };

    return props.addSingleComment(
      body,
      thread.id,
      lastComment.id,
      lastComment.path,
      lastComment.line!,
      // lastComment.position,
      { didSubmitComment, didFailComment }
    );
  };

  const submitCurrentComment = (event: Event) => {
    if (!(event.currentTarget instanceof HTMLElement)) return;
    let threadID = event.currentTarget.dataset.threadID;
    if (!threadID) return null;

    let { thread, comments } = props.commentThreads.find(
      (each) => each.thread.id === threadID
    )!;
    let replyEditor = replyEditors.get(threadID);
    return submitReply(replyEditor, thread, last(comments));
  };

  const getTranslatedPosition = (rootComment: RCAReviewComment) => {
    // These translations are apparently no longer necessary!
    // if (rootComment.line) return rootComment.line;

    let lineNumber: number | null;
    let positionText: string;
    let translations = props.commentTranslations;

    let isCheckedOutPullRequest =
      props.checkoutOperation.why() === CHECKOUT_STATES.CURRENT;
    if (translations === null) {
      lineNumber = null;
      positionText = '';
    } else if (rootComment.position === null) {
      lineNumber = null;
      positionText = 'outdated';
    } else {
      let translationsForFile = translations?.get(
        path.normalize(rootComment.path)
      );
      lineNumber =
        translationsForFile?.diffToFilePosition.get(
          rootComment.position ?? NaN
        ) ?? null;
      if (
        translationsForFile?.fileTranslations &&
        isCheckedOutPullRequest &&
        lineNumber
      ) {
        lineNumber =
          translationsForFile.fileTranslations.get(lineNumber)?.newPosition ??
          null;
      }
      positionText = lineNumber ? String(lineNumber) : '';
    }

    return { lineNumber, positionText };
  };

  const resolveOrUnresolveThread = async (thread: RCAReviewThread) => {
    if (thread.isResolved) {
      await props.unresolveThread(thread);
    } else {
      await props.resolveThread(thread);
    }
  };

  onMount(() => {
    if (props.scrollToThreadID) {
      scrollToThread(props.scrollToThreadID);
    }
  });

  createEffect(
    on(
      () => props.scrollToThreadID,
      (threadID) => {
        if (!threadID) return;
        scrollToThread(threadID);
      }
    )
  );

  const refresh = () => {
    if (isRefreshing()) return;
    setIsRefreshing(true);
    let sub: Disposable | undefined;
    let result = props.refetch(() => {
      if (sub) subs.remove(sub);
      setIsRefreshing(false);
    });
    if (isDisposable(result)) {
      sub = result as Disposable;
      subs.add(sub);
    }
  };

  const [refRoot, setRefRoot] = createSignal<HTMLDivElement | undefined>();

  const refreshButtonClassNames = () =>
    cx(
      'github-Reviews-headerButton github-Reviews-clickable icon icon-repo-sync',
      { refreshing: isRefreshing() }
    );

  const renderThread = ({
    thread,
    comments
  }: ItemOf<RCAGroupedCommentsByThread>) => {
    let replyEditor = replyEditors.get(thread.id);
    let setReplyEditor = (editor: TextEditor) => {
      replyEditors.set(thread.id, editor);
    };

    let hasComments = comments.length > 0;
    let lastComment = hasComments ? last(comments)! : null;
    let isPosting = props.postingToThreadID !== null;

    return (
      <>
        <main class="github-Review-comments">
          {comments.map((comment) => {
            return (
              <ReviewCommentView
                comment={comment}
                openIssueish={props.openIssueish}
                openIssueishLinkInNewTab={openIssueishLinkInNewTab}
                tooltips={props.tooltips}
                renderEditedLink={renderEditedLink}
                renderAuthorAssociation={renderAuthorAssociation}
                isPosting={isPosting}
                confirm={props.confirm}
                commands={props.commands}
                updateComment={props.updateComment}
              />
            );
          })}

          <div
            class={cx('github-Review-reply', {
              'github-Review-reply--disabled': isPosting
            })}
            data-thread-id={thread.id}
          >
            <AtomTextEditor
              placeholderText="Reply..."
              lineNumberGutterVisible={false}
              softWrapped={true}
              autoHeight={true}
              readOnly={isPosting}
              refModel={setReplyEditor}
            />
          </div>
        </main>
        <Show when={thread.isResolved}>
          <div class="github-Review-resolvedText">
            conversation was marked as resolved by @
            {thread.resolvedBy?.login ?? '(unknown)'}
          </div>
        </Show>
        <footer class="github-Review-footer">
          <button
            class="github-Review-replyButton btn btn-primary"
            title="Add your comment"
            disabled={isPosting}
            onClick={() => submitReply(replyEditor, thread, lastComment!)}
          >
            Comment
          </button>
          {renderResolveButton(thread)}
        </footer>
      </>
    );
  };

  const renderResolveButton = (thread: RCAReviewThread) => {
    if (thread.isResolved) {
      return (
        <button
          class="github-Review-resolveButton btn icon icon-check"
          title="Unresolve conversation"
          onClick={() => resolveOrUnresolveThread(thread)}
        >
          Unresolve conversation
        </button>
      );
    } else {
      return (
        <button
          class="github-Review-resolveButton btn icon icon-check"
          title="Resolve conversation"
          onClick={() => resolveOrUnresolveThread(thread)}
        >
          Resolve conversation
        </button>
      );
    }
  };

  function renderEditedLink(entity: {
    lastEditedAt?: string | null;
    url: string;
  }) {
    if (!entity.lastEditedAt) return null;
    return (
      <span class="github-Review-edited">
        &nbsp;•&nbsp;
        <a class="github-Review-edited" href={entity.url}>
          edited
        </a>
      </span>
    );
  }

  const renderReviewCommentThread = (
    commentThread: ReviewsViewProps['commentThreads'][0]
  ) => {
    const { comments, thread } = commentThread;
    const rootComment = comments[0];
    if (!rootComment) {
      return null;
    }

    let refSetter = (el: HTMLDetailsElement) => {
      threadHolders.set(thread.id, el);
    };

    let nativePath = toNativePathSep(rootComment.path);
    let { dir, base } = path.parse(nativePath);
    let { lineNumber, positionText } = getTranslatedPosition(rootComment);
    // GitHub now apparently gives us this value directly, thereby removing the
    // need to consult `whats-my-line`.
    if (rootComment.line) {
      lineNumber = rootComment.line;
    }

    const jumpToFileDisabledLabel =
      'Checkout pull request to enable Jump To File.';

    const elementId = `review-thread-${thread.id}`;

    const navButtonClasses = [
      'github-Review-navButton',
      'icon',
      { outdated: !lineNumber }
    ];
    const openFileClasses = cx('icon-code', ...navButtonClasses);
    const openDiffClasses = cx('icon-diff', ...navButtonClasses);

    const isOpen = props.threadIDsOpen.has(thread.id);
    const isHighlighted = props.highlightedThreadIDs.has(thread.id);
    const toggle = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();

      if (isOpen) {
        props.hideThreadID(thread.id);
      } else {
        props.showThreadID(thread.id);
      }
    };

    let refJumpToFileButton: HTMLButtonElement | undefined;

    const author = rootComment.author || GHOST_USER;

    return (
      <details
        ref={refSetter}
        class={cx('github-Review', {
          resolved: thread.isResolved,
          'github-Review--highlight': isHighlighted
        })}
        id={elementId}
        open={isOpen}
      >
        <summary class="github-Review-reference" onClick={toggle}>
          <Show when={dir}>
            <span class="github-Review-path">{dir}</span>
          </Show>
          <span class="github-Review-file">
            {dir ? path.sep : ''}
            {base}
          </span>
          <span class="github-Review-lineNr">{positionText}</span>
          <img
            class="github-Review-referenceAvatar"
            src={author.avatarUrl}
            alt={author.login}
          />
          <TimeAgo
            class="github-Review-referenceTimeAgo"
            time={rootComment.createdAt}
            displayStyle="short"
          />
        </summary>
        <nav class="github-Review-nav">
          <button
            class={openFileClasses}
            data-path={nativePath}
            data-line={lineNumber}
            onClick={openFile}
            disabled={props.checkoutOperation.isEnabled()}
            ref={refJumpToFileButton}
          >
            Jump To File
          </button>
          <button
            class={openDiffClasses}
            data-path={nativePath}
            data-line={rootComment.position}
            onClick={openDiff}
          >
            Open Diff
          </button>
          <Show when={props.checkoutOperation.isEnabled()}>
            <Tooltip
              manager={props.tooltips}
              target={refJumpToFileButton}
              title={jumpToFileDisabledLabel}
              showDelay={200}
            />
          </Show>
        </nav>

        <Show when={rootComment.line !== null}>
          <PatchPreviewView
            multiFilePatch={props.multiFilePatch}
            fileName={nativePath}
            diffRow={rootComment.line!}
            maxRowCount={props.contextLines}
            config={props.config}
          />
        </Show>

        {renderThread({ thread, comments })}
      </details>
    );
  };

  const renderReviewCommentThreads = () => {
    let commentThreads = props.commentThreads;
    if (commentThreads.length === 0) return null;

    const resolvedThreads = commentThreads.filter(
      (pair) => pair.thread.isResolved
    );
    const unresolvedThreads = commentThreads.filter(
      (pair) => !pair.thread.isResolved
    );

    const toggleComments = (event: MouseEvent) => {
      event.preventDefault();
      if (props.commentSectionOpen) {
        props.hideComments();
      } else {
        props.showComments();
      }

      return (
        <details
          class="github-Reviews-section comments"
          open={props.commentSectionOpen}
        >
          <summary class="github-Reviews-header" onClick={toggleComments}>
            <span class="github-Reviews-title">Comments</span>
            <span class="github-Reviews-progress">
              <span class="github-Reviews-count">
                Resolved{' '}
                <span class="github-Reviews-countNr">
                  {resolvedThreads.length}
                </span>{' '}
                of{' '}
                <span class="github-Reviews-countNr">
                  {resolvedThreads.length + unresolvedThreads.length}
                </span>
              </span>
              <progress
                class="github-Reviews-progessBar"
                value={resolvedThreads.length}
                max={resolvedThreads.length + unresolvedThreads.length}
              />
            </span>
          </summary>

          <Show when={unresolvedThreads.length > 0}>
            <main class="github-Reviews-container">
              {unresolvedThreads.map(renderReviewCommentThread)}
            </main>
          </Show>

          <Show when={resolvedThreads.length > 0}>
            <details class="github-Reviews-section resolved-comments" open>
              <summary class="github-Reviews-header">
                <span class="github-Reviews-title">Resolved</span>
              </summary>
              <main class="github-Reviews-container">
                {resolvedThreads.map(renderReviewCommentThread)}
              </main>
            </details>
          </Show>
        </details>
      );
    };
  };

  const renderEmptyState = () => {
    let { number, repo, owner } = props;
    // TODO: Make open the review flow in Pulsar instead of on GitHub
    const pullRequestURL = `https://www.github.com/${owner}/${repo}/pull/${number}/files/`;

    return (
      <div class="github-Reviews-emptyState">
        <img
          src="atom://github/img/mona.svg"
          alt="Mona the octocat in spaaaccee"
          class="github-Reviews-emptyImg"
        />
        <div class="github-Reviews-emptyText">pull request has no reviews</div>
        <button class="github-Reviews-emptyCallToActionButton btn">
          <a href={pullRequestURL}>Start a new review</a>
        </button>
      </div>
    );
  };

  return (
    <div class="github-Reviews" ref={setRefRoot}>
      {/* COMMANDS */}
      <Commands registry={props.commands} target={refRoot()}>
        <Command command="github:more-context" callback={props.moreContext} />
        <Command command="github:less-context" callback={props.lessContext} />
      </Commands>
      <Commands registry={props.commands} target=".github-Review-reply">
        <Command
          command="github:submit-comment"
          callback={submitCurrentComment}
        />
      </Commands>

      {/* HEADER */}
      <header class="github-Reviews-topHeader">
        <span class="icon icon-comment-discussion" />
        <span class="github-Reviews-headerTitle">
          Reviews for&nbsp;
          <span class="github-Reviews-clickable" onClick={props.openPR}>
            {props.owner}/{props.repo}#{props.number}
          </span>
        </span>
        <button class={refreshButtonClassNames()} onClick={refresh} />
        <CheckoutButton
          checkoutOperation={props.checkoutOperation}
          classNamePrefix="github-Reviews-checkoutButton--"
          class="github-Reviews-headerButton"
        />
      </header>

      <div class="github-Reviews-list">
        <Switch fallback={renderEmptyState()}>
          <Match when={props.summaries.length > 0}>
            <details
              class="github-Reviews-section summaries"
              open={props.summarySectionOpen}
            >
              <summary class="github-Reviews-header" onClick={toggleSummaries}>
                <span class="github-Reviews-title">Summaries</span>
              </summary>
              <main class="github-Reviews-container">
                <For each={props.summaries}>
                  {(review) => {
                    let { icon, copy } = iconAndCopyForReviewState(
                      review.state
                    );
                    // Filter non-actionable empty summary comments from this
                    // view.
                    if (
                      review.state === 'PENDING' ||
                      (review.state === 'COMMENTED' && review.bodyHTML === '')
                    ) {
                      return null;
                    }

                    const author = review.author || GHOST_USER;
                    return (
                      <div class="github-ReviewSummary">
                        <ActionableReviewView
                          originalContent={review}
                          confirm={props.confirm}
                          commands={props.commands}
                          contentUpdater={props.updateSummary}
                          render={(showActionsMenu) => {
                            return (
                              <>
                                <header class="github-Review-header">
                                  <div class="github-Review-header-authorData">
                                    <span
                                      class={`github-ReviewSummary-icon icon ${icon}`}
                                    />
                                    <img
                                      class="github-ReviewSummary-avatar"
                                      src={author.avatarUrl}
                                      alt={author.login}
                                    />
                                    <a
                                      class="github-ReviewSummary-username"
                                      href={author.url}
                                    >
                                      {author.login}
                                    </a>
                                    <span class="github-ReviewSummary-type">
                                      {copy}
                                    </span>
                                    {renderEditedLink(review)}
                                    {renderAuthorAssociation(review)}
                                  </div>
                                  <TimeAgo
                                    class="github-ReviewSummary-timeAgo"
                                    time={review.submittedAt ?? ''}
                                    displayStyle="short"
                                  />
                                  <Octicon
                                    icon="ellipses"
                                    class="github-Review-actionsMenu"
                                    onClick={(event: MouseEvent) =>
                                      showActionsMenu(
                                        event,
                                        review,
                                        review.author
                                      )
                                    }
                                  />
                                </header>
                                <main class="github-ReviewSummary-comment">
                                  <GithubDotcomMarkdown
                                    markdown={review.bodyHTML}
                                    switchToIssueish={switchToIssueish}
                                    openIssueishLinkInNewTab={
                                      openIssueishLinkUrlInNewTab
                                    }
                                  />
                                  {/* TODO */}
                                  {/* <EmojiReactionsController
                                    reactable={review}
                                    tooltips={props.tooltips}
                                    reportRelayError={props.reportRelayError}
                                  /> */}
                                </main>
                              </>
                            );
                          }}
                        />
                      </div>
                    );
                  }}
                </For>
              </main>
            </details>
          </Match>
        </Switch>

        {renderReviewCommentThreads()}
      </div>
    </div>
  );
}
