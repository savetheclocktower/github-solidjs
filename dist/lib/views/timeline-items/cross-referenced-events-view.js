'use strict';

var lib_graphql_index = require('../../graphql/index.js');
var lib_views_timelineItems_crossedReferencedEventView = require('./crossed-referenced-event-view.js');
require('../../../graphql.web.js');

const CROSS_REFERENCED_EVENTS_VIEW_NODES = lib_graphql_index.graphql(`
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
  `, [lib_views_timelineItems_crossedReferencedEventView.CROSS_REFERENCED_EVENT_VIEW_ITEM]);

exports.CROSS_REFERENCED_EVENTS_VIEW_NODES = CROSS_REFERENCED_EVENTS_VIEW_NODES;
