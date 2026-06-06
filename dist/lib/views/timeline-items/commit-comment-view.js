'use strict';

var gql = require('gql-dedup');

const COMMIT_COMMENT_VIEW_ITEM = gql`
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

exports.COMMIT_COMMENT_VIEW_ITEM = COMMIT_COMMENT_VIEW_ITEM;
