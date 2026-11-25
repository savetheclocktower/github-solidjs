import { useMutation } from '@tanstack/solid-query';

import { graphql, ResultOf, VariablesOf } from '../graphql/index';
import { gqlMutation, useGithubClient } from '../hooks/use-github-client';

const MUTATION = graphql(`
  mutation removeReactionMutation($input: RemoveReactionInput!) {
    removeReaction(input: $input) {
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
 * Remove a reaction from something.
 */
export default function useRemoveReactionMutation() {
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
