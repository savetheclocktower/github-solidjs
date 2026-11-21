import { graphql } from '../../graphql/index';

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
