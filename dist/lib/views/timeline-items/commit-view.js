'use strict';

var gql = require('gql-dedup');

const COMMIT_VIEW_COMMIT = gql`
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
`;

exports.COMMIT_VIEW_COMMIT = COMMIT_VIEW_COMMIT;
