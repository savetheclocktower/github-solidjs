import gql from "gql-dedup";;

export const MERGED_EVENT_VIEW_ITEM = gql`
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
