import { useMutation, useQueryClient } from '@tanstack/solid-query';
import { Accessor } from 'solid-js';

import { EMOJI_REACTIONS_CONTROLLER_REACTABLE } from '../controllers/emoji-reactions-controller';

import { graphql, ResultOf, VariablesOf } from '../graphql/index';
import { gqlMutation, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';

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
/** The mutation's `input`. The hook wraps it for you. */
type MutationInput = MutationParams['input'];
type MutationResult = ResultOf<typeof MUTATION>;

/**
 * Submit a pull request review.
 */
export default function useAddPrReviewMutation(prId: Accessor<string>) {
  const client = useGithubClient();
  const queryClient = useQueryClient();
  return useMutation(() => ({
    async mutationFn(input: MutationInput) {
      return await gqlMutation<MutationResult, MutationParams>(
        client(),
        MUTATION,
        { input }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEYS.reviewAll(prId()) });
    }
  }));
}
