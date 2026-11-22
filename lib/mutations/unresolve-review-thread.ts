import { useMutation, useQueryClient } from '@tanstack/solid-query';
import { Accessor } from 'solid-js';

import { graphql, ResultOf, VariablesOf } from '../graphql/index';
import { gqlMutation, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';

const MUTATION = graphql(`
  mutation unresolveReviewThreadMutation($input: UnresolveReviewThreadInput!) {
    unresolveReviewThread(input: $input) {
      thread {
        id
        isResolved
        viewerCanResolve
        viewerCanUnresolve
        resolvedBy {
          id
          login
        }
      }
    }
  }
`);

type MutationParams = VariablesOf<typeof MUTATION>;
/** The mutation's `input`. The hook wraps it for you. */
type MutationInput = MutationParams['input'];
type MutationResult = ResultOf<typeof MUTATION>;

export default function useUnresolvePrReviewThreadMutation(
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
