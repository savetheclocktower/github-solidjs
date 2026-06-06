'use strict';

var gql = require('gql-dedup');
var lib_views_timelineItems_commitView = require('./commit-view.js');

const COMMITS_VIEW_NODES = gql`
  ${lib_views_timelineItems_commitView.COMMIT_VIEW_COMMIT}
  fragment commitsView_nodes on PullRequestCommit {
    commit {
      id
      author {
        name
        user {
          login
        }
      }
      ...commitView_commit
    }
  }
`;

exports.COMMITS_VIEW_NODES = COMMITS_VIEW_NODES;
