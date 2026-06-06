

import { graphql } from '../../graphql/index';

export const CROSS_REFERENCED_EVENT_VIEW_ITEM = graphql(`
  fragment crossReferencedEventView_item on CrossReferencedEvent {
    id
    isCrossRepository
    source {
      __typename
      ... on Issue {
        number
        title
        url
        issueState: state
      }
      ... on PullRequest {
        number
        title
        url
        prState: state
      }
      ... on RepositoryNode {
        repository {
          name
          isPrivate
          owner {
            login
          }
        }
      }
    }
  }
`);
