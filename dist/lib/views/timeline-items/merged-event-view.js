'use strict';

var gql = require('gql-dedup');

const MERGED_EVENT_VIEW_ITEM = gql`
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
`;

exports.MERGED_EVENT_VIEW_ITEM = MERGED_EVENT_VIEW_ITEM;
