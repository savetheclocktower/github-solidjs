import { Show } from 'solid-js';

import Octicon from '../../atom/octicon';
import { graphql, ResultOf } from '../../graphql/index';
import { GHOST_USER } from '../../helpers';
import { GithubDotcomMarkdown } from '../github-dotcom-markdown';
import TimeAgo from '../time-ago';

export const COMMIT_COMMENT_VIEW_ITEM = graphql(`
  fragment commitCommentView_item on CommitComment {
    author {
      login
      avatarUrl
    }
    commit {
      oid
    }
    bodyHTML
    createdAt
    path
    position
  }
`);

interface CommitCommentViewProps {
  item: ResultOf<typeof COMMIT_COMMENT_VIEW_ITEM>;
  /** Replies omit the icon, the file path, and the commit. */
  isReply: boolean;
  switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
}

/** One comment on a commit (as opposed to on the pull request itself). */
export default function CommitCommentView(props: CommitCommentViewProps) {
  const author = () => props.item.author ?? GHOST_USER;
  return (
    <div class="issue">
      <div class="info-row">
        <Show when={!props.isReply}>
          <Octicon class="pre-timeline-item-icon" icon="comment" />
        </Show>
        <img
          class="author-avatar"
          src={author().avatarUrl}
          alt={author().login}
          title={author().login}
        />
        <span class="comment-message-header">
          <Show
            when={!props.isReply}
            fallback={
              <>
                {author().login} replied{' '}
                <TimeAgo time={props.item.createdAt} displayStyle="long" />
              </>
            }
          >
            {author().login} commented{' '}
            <Show when={props.item.path}>
              {(path) => (
                <span>
                  on <code>{path()}</code>{' '}
                </span>
              )}
            </Show>
            in {props.item.commit?.oid.slice(0, 7) ?? 'a commit'}{' '}
            <TimeAgo time={props.item.createdAt} displayStyle="long" />
          </Show>
        </span>
      </div>
      <GithubDotcomMarkdown
        html={props.item.bodyHTML}
        switchToIssueish={props.switchToIssueish}
      />
    </div>
  );
}
