'use strict';

var lib_graphql_index = require('../../graphql/index.js');
var lib_views_timelineItems_commitView = require('./commit-view.js');
require('../../../graphql.web.js');

const COMMITS_VIEW_NODES = lib_graphql_index.graphql(`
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
  `, [lib_views_timelineItems_commitView.COMMIT_VIEW_COMMIT]);

exports.COMMITS_VIEW_NODES = COMMITS_VIEW_NODES;
