import { useMutation } from '@tanstack/solid-query';

import { ResultOf, VariablesOf, graphql } from '../graphql/index';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';

const MUTATION = graphql(`
  mutation addReactionMutation($input: AddReactionInput!) {
    addReaction(input: $input) {
      subject {
        reactionGroups {
          content
          viewerHasReacted
          users {
            totalCount
          }
        }
      }
    }
  }
`);

type MutationParams = VariablesOf<typeof MUTATION>;
type MutationResult = ResultOf<typeof MUTATION>;

/**
 * Add a reaction to something.
 */
export default function useAddReactionMutation() {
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
