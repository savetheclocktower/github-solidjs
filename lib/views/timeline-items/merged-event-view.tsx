import { graphql } from '../../graphql/index';

export const MERGED_EVENT_VIEW_ITEM = graphql(`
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
