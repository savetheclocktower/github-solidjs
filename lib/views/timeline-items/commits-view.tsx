import { graphql } from '../../graphql/index';

import { COMMIT_VIEW_COMMIT } from './commit-view';

export const COMMITS_VIEW_NODES = graphql(
  `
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
  `,
  [COMMIT_VIEW_COMMIT]
);
