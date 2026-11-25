import { Show } from 'solid-js';

import { graphql, ResultOf } from '../../graphql/index';
import { GHOST_USER, pluralize } from '../../helpers';
import { iconAndCopyForReviewState } from '../../models/review-state';
import { GithubDotcomMarkdown } from '../github-dotcom-markdown';
import TimeAgo from '../time-ago';

export const PULL_REQUEST_REVIEW_VIEW_ITEM = graphql(`
  fragment pullRequestReviewView_item on PullRequestReview {
    author {
      login
      avatarUrl
    }
    state
    bodyHTML
    submittedAt
    comments(first: 1) {
      totalCount
      nodes {
        path
        bodyHTML
      }
    }
  }
`);

interface PullRequestReviewViewProps {
  item: ResultOf<typeof PULL_REQUEST_REVIEW_VIEW_ITEM>;
  openReviews(): unknown;
  switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
}

/**
 * A glimpse of a review in the timeline: who, what verdict, how many comments.
 * The review itself is read in the Reviews tab.
 */
export default function PullRequestReviewView(
  props: PullRequestReviewViewProps
) {
  const author = () => props.item.author ?? GHOST_USER;
  const decision = () => iconAndCopyForReviewState(props.item.state);
  const commentCount = () => props.item.comments.totalCount;

  // A review with no summary is usually a single line comment; show that
  // comment instead, so the timeline item isn't empty.
  const onlyComment = () => {
    const { bodyHTML, comments } = props.item;
    return !bodyHTML && comments.totalCount === 1
      ? (comments.nodes?.[0] ?? null)
      : null;
  };
  return (
    <div class="issue timeline-item">
      <div class="info-row">
        <span
          class={`pre-timeline-item-icon icon ${decision().icon || 'icon-eye'}`}
        />
        <img
          class="author-avatar"
          src={author().avatarUrl}
          alt={author().login}
          title={author().login}
        />
        <span class="comment-message-header">
          {author().login} {decision().copy || 'reviewed'}
          <Show when={onlyComment()}>
            {(comment) => (
              <>
                {' on '}
                <code>{comment().path}</code>
              </>
            )}
          </Show>
          <Show when={commentCount() > 0}>
            {' · '}
            <a
              href="#"
              onClick={(event) => {
                event.preventDefault();
                props.openReviews();
              }}
            >
              {pluralize(commentCount(), 'comment', 'comments')}
            </a>
          </Show>{' '}
          <Show when={props.item.submittedAt}>
            {(time) => <TimeAgo time={time()} displayStyle="long" />}
          </Show>
        </span>
      </div>
      <Show
        when={props.item.bodyHTML}
        fallback={
          <Show when={onlyComment()}>
            {(comment) => (
              <GithubDotcomMarkdown
                html={comment().bodyHTML}
                switchToIssueish={props.switchToIssueish}
              />
            )}
          </Show>
        }
      >
        <GithubDotcomMarkdown
          html={props.item.bodyHTML}
          switchToIssueish={props.switchToIssueish}
        />
      </Show>
    </div>
  );
}
