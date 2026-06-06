

import { graphql } from '../../graphql/index';

export const ISSUE_COMMENT_VIEW_ITEM = graphql(`
  fragment issueCommentView_item on IssueComment {
    author {
      avatarUrl
      login
    }
    bodyHTML
    createdAt
    url
  }
`);
