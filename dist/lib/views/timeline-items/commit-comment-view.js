'use strict';

var lib_graphql_index = require('../../graphql/index.js');
require('../../../graphql.web.js');

const COMMIT_COMMENT_VIEW_ITEM = lib_graphql_index.graphql(`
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

exports.COMMIT_COMMENT_VIEW_ITEM = COMMIT_COMMENT_VIEW_ITEM;
