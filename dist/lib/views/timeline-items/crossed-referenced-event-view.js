'use strict';

var lib_graphql_index = require('../../graphql/index.js');
require('../../../graphql.web.js');

const CROSS_REFERENCED_EVENT_VIEW_ITEM = lib_graphql_index.graphql(`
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

exports.CROSS_REFERENCED_EVENT_VIEW_ITEM = CROSS_REFERENCED_EVENT_VIEW_ITEM;
