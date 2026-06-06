import { graphql } from '../../graphql/index';

import { CROSS_REFERENCED_EVENT_VIEW_ITEM } from './crossed-referenced-event-view';

export const CROSS_REFERENCED_EVENTS_VIEW_NODES = graphql(
  `
    fragment crossReferencedEventsView_nodes on CrossReferencedEvent {
      id
      referencedAt
      isCrossRepository
      actor {
        login
        avatarUrl
      }
      source {
        __typename
        ... on RepositoryNode {
          repository {
            name
            owner {
              login
            }
          }
        }
      }
      ...crossReferencedEventView_item
    }
  `,
  [CROSS_REFERENCED_EVENT_VIEW_ITEM]
);
