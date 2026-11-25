import { useMutation } from '@tanstack/solid-query';

import { graphql, ResultOf, VariablesOf } from '../graphql/index';
import { gqlMutation, useGithubClient } from '../hooks/use-github-client';

const MUTATION = graphql(`
  mutation addReactionMutation($input: AddReactionInput!) {
    addReaction(input: $input) {
      subject {
        reactionGroups {
          content
          viewerHasReacted
          reactors {
            totalCount
          }
        }
      }
    }
  }
`);

type MutationParams = VariablesOf<typeof MUTATION>;
/** The mutation's `input`. The hook wraps it for you. */
type MutationInput = MutationParams['input'];
type MutationResult = ResultOf<typeof MUTATION>;

/**
 * Add a reaction to something.
 */
export default function useAddReactionMutation() {
  const client = useGithubClient();
  return useMutation(() => ({
    async mutationFn(input: MutationInput) {
      return await gqlMutation<MutationResult, MutationParams>(
        client(),
        MUTATION,
        { input }
      );
    }
  }));
}
