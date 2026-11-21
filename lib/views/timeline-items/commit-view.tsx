import { graphql } from '../../graphql/index';

export const COMMIT_VIEW_COMMIT = graphql(`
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
