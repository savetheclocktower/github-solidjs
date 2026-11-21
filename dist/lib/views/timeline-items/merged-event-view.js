'use strict';

var lib_graphql_index = require('../../graphql/index.js');
require('../../../graphql.web.js');

const MERGED_EVENT_VIEW_ITEM = lib_graphql_index.graphql(`
  fragment mergedEventView_item on MergedEvent {
    actor {
      avatarUrl
      login
    }
    commit {
      oid
    }
    mergeRefName
    createdAt
  }
`);

exports.MERGED_EVENT_VIEW_ITEM = MERGED_EVENT_VIEW_ITEM;
