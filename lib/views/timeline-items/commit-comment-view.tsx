import gql from "gql-dedup";;

export const COMMIT_COMMENT_VIEW_ITEM = gql`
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
`;
