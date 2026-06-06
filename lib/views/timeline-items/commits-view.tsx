import gql from "gql-dedup";;

import { COMMIT_VIEW_COMMIT } from './commit-view';

export const COMMITS_VIEW_NODES = gql`
  ${COMMIT_VIEW_COMMIT}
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
