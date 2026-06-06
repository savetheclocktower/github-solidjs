import gql from "gql-dedup";;

import { COMMIT_COMMENT_VIEW_ITEM } from './commit-comment-view';

export const COMMIT_COMMENT_THREAD_VIEW_ITEM = gql`
  ${COMMIT_COMMENT_VIEW_ITEM}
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
`;
