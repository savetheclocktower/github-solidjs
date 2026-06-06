

import { ISSUE_TIMELINE_CONTROLLER_ISSUE } from '../controllers/issue-timeline-controller';

import { graphql } from '../graphql/index';

import { EMOJI_REACTIONS_VIEW_REACTABLE } from './emoji-reactions-view';

export const ISSUE_DETAIL_VIEW_REPOSITORY = graphql(`
  fragment issueDetailView_repository on Repository {
    id
    name
    owner {
      login
    }
  }
`);

export const ISSUE_DETAIL_VIEW_ISSUE = graphql(
  `
    fragment issueDetailView_issue on Issue {
      id
      __typename
      url
      state
      number
      title
      bodyHTML
      author {
        login
        avatarUrl
        url
      }

      ...issueTimelineController_issue
      ...emojiReactionsView_reactable
    }
  `,
  [ISSUE_TIMELINE_CONTROLLER_ISSUE, EMOJI_REACTIONS_VIEW_REACTABLE]
);
