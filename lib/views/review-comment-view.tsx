import cx from 'classnames';
import { JSX } from 'solid-js/jsx-runtime';

import Octicon from '../atom/octicon';

import EmojiReactionsController from '../controllers/emoji-reactions-controller';

import { RCAReviewComment } from '../accumulators/review-threads-accumulator';
import { GraphQLEnum } from '../graphql/index';
import { GHOST_USER } from '../helpers';
import { ActionMethods } from '../types/action-methods';

import ActionableReviewView, {
  ShowActionsMenuCallback
} from './actionable-review-view';
import { GithubDotcomMarkdown } from './github-dotcom-markdown';
import TimeAgo from './time-ago';

type CommentAuthorAssociation = GraphQLEnum<'CommentAuthorAssociation'>;

interface ReviewCommentViewProps {
  // Model
  comment: RCAReviewComment;
  isPosting: boolean;

  // Render props
  renderEditedLink(entity: {
    lastEditedAt?: string | null;
    url: string;
  }): JSX.Element;
  renderAuthorAssociation(entity: {
    authorAssociation: CommentAuthorAssociation;
  }): JSX.Element;

  // Action methods
  openIssueish(owner: string, repo: string, number: number): Promise<object>;
  openIssueishLinkInNewTab: ActionMethods['openIssueishLinkInNewTab'];
  deleteComment(commentId: string): Promise<void>;
  updateComment(commentId: string, commentBody: string): Promise<void>;
}

export default function ReviewCommentView(props: ReviewCommentViewProps) {
  const renderComment = (
    showActionsMenu: ShowActionsMenuCallback<RCAReviewComment>
  ) => {
    let comment = props.comment;
    if (comment.isMinimized) {
      return (
        <div class="github-Review-comment github-Review-comment--hidden">
          <Octicon icon={'fold'} class="github-Review-icon" />
          <em>comment was hidden</em>
        </div>
      );
    }

    let commentClassNames = cx('github-Review-comment', {
      'github-Review-comment--pending': comment.state === 'PENDING'
    });

    const switchToIssueish = async (
      owner: string,
      name: string,
      number: number
    ) => {
      await props.openIssueish(owner, name, number);
    };

    const author = comment.author || GHOST_USER;

    return (
      <div class={commentClassNames}>
        <header class="github-Review-header">
          <div class="github-Review-header-authorData">
            <img
              class="github-Review-avatar"
              src={author.avatarUrl}
              alt={author.login}
            />
            <a class="github-Review-username" href={author.url}>
              {author.login}
            </a>
            <a class="github-Review-timeAgo" href={comment.url}>
              <TimeAgo displayStyle="long" time={comment.createdAt} />
            </a>
            {props.renderEditedLink(comment)}
            {props.renderAuthorAssociation(comment)}
            {comment.state === 'PENDING' && (
              <span class="github-Review-pendingBadge badge badge-warning">
                pending
              </span>
            )}
          </div>
          <Octicon
            icon="ellipses"
            class="github-Review-actionsMenu"
            onClick={(event) => showActionsMenu(event, comment, comment.author)}
          />
        </header>
        <div class="github-Review-text">
          <GithubDotcomMarkdown
            html={comment.bodyHTML}
            switchToIssueish={switchToIssueish}
          />
          <EmojiReactionsController reactable={comment} />
        </div>
      </div>
    );
  };

  return (
    <ActionableReviewView
      originalContent={props.comment}
      isPosting={props.isPosting}
      contentUpdater={props.updateComment}
      contentDeleter={props.deleteComment}
      render={renderComment}
    />
  );
}
