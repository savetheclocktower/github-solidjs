'use strict';

var lib_graphql_index = require('../../graphql/index.js');
require('../../../graphql.web.js');

const HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM = lib_graphql_index.graphql(`
  fragment headRefForcePushedEventView_item on HeadRefForcePushedEvent {
    actor {
      avatarUrl
      login
    }
    beforeCommit {
      oid
    }
    afterCommit {
      oid
    }
    createdAt
  }
`);
const HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH = lib_graphql_index.graphql(`
  fragment headRefForcePushedEventView_issueish on PullRequest {
    headRefName
    headRepositoryOwner {
      login
    }
    repository {
      owner {
        login
      }
    }
  }
`);

exports.HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH = HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH;
exports.HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM = HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM;
