import { useMutation } from '@tanstack/solid-query';

import { EMOJI_REACTIONS_CONTROLLER_REACTABLE } from '../controllers/emoji-reactions-controller';

import { ResultOf, VariablesOf, graphql } from '../graphql/index';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';

const MUTATION = graphql(
  `
    mutation addPrReviewMutation($input: AddPullRequestReviewInput!) {
      addPullRequestReview(input: $input) {
        reviewEdge {
          node {
            id
            body
            bodyHTML
            state
            submittedAt
            viewerCanReact
            viewerCanUpdate
            author {
              login
              avatarUrl
            }
            ...emojiReactionsController_reactable
          }
        }
      }
    }
  `,
  [EMOJI_REACTIONS_CONTROLLER_REACTABLE]
);

type MutationParams = VariablesOf<typeof MUTATION>;
type MutationResult = ResultOf<typeof MUTATION>;

/**
 * Submit a pull request review.
 */
export default function useAddPrReviewMutation() {
  const client = useGithubClient();
  return useMutation(() => ({
    async mutationFn(params: MutationParams) {
      return await gqlQuery<MutationResult, { input: MutationParams }>(
        client(),
        MUTATION,
        { input: params }
      );
    }
  }));
}
