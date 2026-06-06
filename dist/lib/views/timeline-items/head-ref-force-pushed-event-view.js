'use strict';

var gql = require('gql-dedup');

const HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM = gql`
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
`;
const HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH = gql`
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
`;

exports.HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH = HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH;
exports.HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM = HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM;
