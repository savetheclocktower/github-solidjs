'use strict';

var lib_graphql_index = require('../../graphql/index.js');
require('../../../graphql.web.js');

const COMMIT_VIEW_COMMIT = lib_graphql_index.graphql(`
  fragment commitView_commit on Commit {
    author {
      name
      avatarUrl
      user {
        login
      }
    }
    committer {
      name
      avatarUrl
      user {
        login
      }
    }
    authoredByCommitter
    sha: oid
    message
    messageHeadlineHTML
    commitUrl
  }
`);

exports.COMMIT_VIEW_COMMIT = COMMIT_VIEW_COMMIT;
