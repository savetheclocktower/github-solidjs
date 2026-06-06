import { useMutation } from '@tanstack/solid-query';

import { ResultOf, VariablesOf, graphql } from '../graphql/index';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';

const MUTATION = graphql(`
  mutation submitPrReviewMutation($input: SubmitPullRequestReviewInput!) {
    submitPullRequestReview(input: $input) {
      pullRequestReview {
        id
      }
    }
  }
`);

type MutationParams = VariablesOf<typeof MUTATION>;
type MutationResult = ResultOf<typeof MUTATION>;

/**
 * Add a review to a pull request.
 */
export default function useSubmitPrReviewMutation() {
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
