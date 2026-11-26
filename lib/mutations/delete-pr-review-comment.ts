import { useMutation, useQueryClient } from '@tanstack/solid-query';
import { Accessor } from 'solid-js';

import { graphql, ResultOf, VariablesOf } from '../graphql/index';
import { gqlMutation, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';

const MUTATION = graphql(`
  mutation deletePrReviewCommentMutation(
    $input: DeletePullRequestReviewCommentInput!
  ) {
    deletePullRequestReviewComment(input: $input) {
      pullRequestReview {
        id
      }
    }
  }
`);

type MutationParams = VariablesOf<typeof MUTATION>;
type MutationInput = MutationParams['input'];
type MutationResult = ResultOf<typeof MUTATION>;

export default function useDeletePrReviewCommentMutation(
  prId: Accessor<string>
) {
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
