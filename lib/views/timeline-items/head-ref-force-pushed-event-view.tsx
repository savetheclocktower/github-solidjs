import { graphql } from '../../graphql/index';

export const HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM = graphql(`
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

export const HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH = graphql(`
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
