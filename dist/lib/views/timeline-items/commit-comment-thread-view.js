'use strict';

var lib_graphql_index = require('../../graphql/index.js');
var lib_views_timelineItems_commitCommentView = require('./commit-comment-view.js');
require('../../../graphql.web.js');

const COMMIT_COMMENT_THREAD_VIEW_ITEM = lib_graphql_index.graphql(`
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
  `, [lib_views_timelineItems_commitCommentView.COMMIT_COMMENT_VIEW_ITEM]);

exports.COMMIT_COMMENT_THREAD_VIEW_ITEM = COMMIT_COMMENT_THREAD_VIEW_ITEM;
