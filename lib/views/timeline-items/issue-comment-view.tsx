import Octicon from '../../atom/octicon';
import { graphql, ResultOf } from '../../graphql/index';
import { GHOST_USER } from '../../helpers';
import { GithubDotcomMarkdown } from '../github-dotcom-markdown';
import TimeAgo from '../time-ago';

export const ISSUE_COMMENT_VIEW_ITEM = graphql(`
  fragment issueCommentView_item on IssueComment {
    author {
      avatarUrl
      login
    }
    bodyHTML
    createdAt
    url
  }
`);

interface IssueCommentViewProps {
  item: ResultOf<typeof ISSUE_COMMENT_VIEW_ITEM>;
  switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
}

/** A comment on the issue or pull request's conversation. */
export default function IssueCommentView(props: IssueCommentViewProps) {
  const author = () => props.item.author ?? GHOST_USER;
  return (
    <div class="issue timeline-item">
      <div class="info-row">
        <Octicon class="pre-timeline-item-icon" icon="comment" />
        <img
          class="author-avatar"
          src={author().avatarUrl}
          alt={author().login}
          title={author().login}
        />
        <span class="comment-message-header">
          {author().login} commented{' '}
          <a href={props.item.url}>
            <TimeAgo time={props.item.createdAt} displayStyle="long" />
          </a>
        </span>
      </div>
      <GithubDotcomMarkdown
        html={props.item.bodyHTML}
        switchToIssueish={props.switchToIssueish}
      />
    </div>
  );
}
