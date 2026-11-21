import { useMutation } from '@tanstack/solid-query';

import { ResultOf, VariablesOf, graphql } from '../graphql/index';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';

const MUTATION = graphql(`
  mutation updatePrReviewSummaryMutation(
    $input: UpdatePullRequestReviewInput!
  ) {
    updatePullRequestReview(input: $input) {
      pullRequestReview {
        id
        lastEditedAt
        body
        bodyHTML
      }
    }
  }
`);

type MutationParams = VariablesOf<typeof MUTATION>;
/** The mutation's `input`. The hook wraps it for you. */
type MutationInput = MutationParams['input'];
type MutationResult = ResultOf<typeof MUTATION>;

export default async function useUpdatePrReviewSummaryMutation() {
  const client = useGithubClient();
  return useMutation(() => ({
    async mutationFn(input: MutationInput) {
      return await gqlQuery<MutationResult, MutationParams>(
        client(),
        MUTATION,
        { input }
      );
    }
  }));
}
