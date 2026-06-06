

import { CHECK_RUNS_ACCUMULATOR_CHECK_SUITE } from '../accumulators/check-runs-accumulator';
import { graphql } from '../graphql/index';
import { CHECK_SUITE_VIEW_CHECK_SUITE } from '../views/check-suite-view';

export const EMOJI_REACTIONS_VIEW_REACTABLE = gql`
  fragment emojiReactionsView_reactable on Reactable {
    id
    reactionGroups {
      content
      viewerHasReacted
      users {
        totalCount
      }
    }
    viewerCanReact
  }
`;
//
// export const CHECK_SUITES_ACCUMULATOR_COMMIT = graphql(
//   `
//     fragment checkSuitesAccumulator_commit on Commit {
//       id
//       checkSuites(first: $checkSuiteCount, after: $checkSuiteCursor) {
//         pageInfo {
//           hasNextPage
//           endCursor
//         }
//
//         edges {
//           cursor
//           node {
//             id
//             status
//             conclusion
//
//             ...checkSuiteView_checkSuite
//             ...checkRunsAccumulator_checkSuite
//           }
//         }
//       }
//     }
//   `,
//   [CHECK_SUITE_VIEW_CHECK_SUITE, CHECK_RUNS_ACCUMULATOR_CHECK_SUITE]
// );
//
//
// export const REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD = gql`
//   ${EMOJI_REACTIONS_CONTROLLER_REACTABLE}
//   fragment reviewCommentsAccumulator_reviewThread on PullRequestReviewThread {
//     id
//     comments(first: $commentCount, after: $commentCursor) {
//       pageInfo {
//         hasNextPage
//         endCursor
//       }
//
//       edges {
//         cursor
//         node {
//           id
//           author {
//             avatarUrl
//             login
//             url
//           }
//           bodyHTML
//           body
//           isMinimized
//           state
//           viewerCanReact
//           viewerCanUpdate
//           path
//           position
//           createdAt
//           lastEditedAt
//           url
//           authorAssociation
//           ...emojiReactionsController_reactable
//         }
//       }
//     }
//   }
// `;
//
// const REVIEW_SUMMARIES_ACCUMULATOR_PULL_REQUEST = gql`
//   ${EMOJI_REACTIONS_CONTROLLER_REACTABLE}
//   fragment reviewSummariesAccumulator_pullRequest on PullRequest {
//     url
//     reviews(first: $reviewCount, after: $reviewCursor) {
//       pageInfo {
//         hasNextPage
//         endCursor
//       }
//
//       edges {
//         cursor
//         node {
//           id
//           body
//           bodyHTML
//           state
//           submittedAt
//           lastEditedAt
//           url
//           author {
//             login
//             avatarUrl
//             url
//           }
//           viewerCanUpdate
//           authorAssociation
//           ...emojiReactionsController_reactable
//         }
//       }
//     }
//   }
// `;
//
// export const REVIEW_THREADS_ACCUMULATOR_PULL_REQUEST = gql`
//   ${REVIEW_COMMENTS_ACCUMULATOR_REVIEW_THREAD}
//   fragment reviewThreadsAccumulator_pullRequest on PullRequest {
//     url
//     reviewThreads(first: $threadCount, after: $threadCursor) {
//       pageInfo {
//         hasNextPage
//         endCursor
//       }
//
//       edges {
//         cursor
//         node {
//           id
//           isResolved
//           resolvedBy {
//             login
//           }
//           viewerCanResolve
//           viewerCanUnresolve
//
//           ...reviewCommentsAccumulator_reviewThread
//         }
//       }
//     }
//   }
// `;
