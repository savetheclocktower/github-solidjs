import { For } from 'solid-js';

import { graphql, ResultOf } from '../../graphql/index';

import CommitCommentView, {
  COMMIT_COMMENT_VIEW_ITEM
} from './commit-comment-view';

export const COMMIT_COMMENT_THREAD_VIEW_ITEM = graphql(
  `
    fragment commitCommentThreadView_item on PullRequestCommitCommentThread {
      commit {
        oid
      }
      comments(first: 100) {
        edges {
          node {
            id
            ...commitCommentView_item
          }
        }
      }
    }
  `,
  [COMMIT_COMMENT_VIEW_ITEM]
);

interface CommitCommentThreadViewProps {
  item: ResultOf<typeof COMMIT_COMMENT_THREAD_VIEW_ITEM>;
  switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
}

/** A thread of comments on one commit; the first starts it, the rest reply. */
export default function CommitCommentThreadView(
  props: CommitCommentThreadViewProps
) {
  const comments = () =>
    (props.item.comments.edges ?? [])
      .map((edge) => edge?.node)
      .filter((node) => !!node);
  return (
    <div class="commit-comment-thread timeline-item">
      <For each={comments()}>
        {(comment, index) => (
          <CommitCommentView
            item={comment}
            isReply={index() !== 0}
            switchToIssueish={props.switchToIssueish}
          />
        )}
      </For>
    </div>
  );
}
