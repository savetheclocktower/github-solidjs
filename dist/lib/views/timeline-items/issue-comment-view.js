'use strict';

var lib_graphql_index = require('../../graphql/index.js');
require('../../../graphql.web.js');

const ISSUE_COMMENT_VIEW_ITEM = lib_graphql_index.graphql(`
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

exports.ISSUE_COMMENT_VIEW_ITEM = ISSUE_COMMENT_VIEW_ITEM;
