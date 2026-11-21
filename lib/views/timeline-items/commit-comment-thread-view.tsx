import { graphql } from '../../graphql/index';

import { COMMIT_COMMENT_VIEW_ITEM } from './commit-comment-view';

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
