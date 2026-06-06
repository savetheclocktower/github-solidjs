'use strict';

var gql = require('gql-dedup');
var lib_views_timelineItems_commitCommentView = require('./commit-comment-view.js');

const COMMIT_COMMENT_THREAD_VIEW_ITEM = gql`
  ${lib_views_timelineItems_commitCommentView.COMMIT_COMMENT_VIEW_ITEM}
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

exports.COMMIT_COMMENT_THREAD_VIEW_ITEM = COMMIT_COMMENT_THREAD_VIEW_ITEM;
