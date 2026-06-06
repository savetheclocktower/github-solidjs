import { useMutation } from '@tanstack/solid-query';

import { ResultOf, VariablesOf, graphql } from '../graphql/index';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';

const MUTATION = graphql(`
  mutation updatePrReviewCommentMutation(
    $input: UpdatePullRequestReviewCommentInput!
  ) {
    updatePullRequestReviewComment(input: $input) {
      pullRequestReviewComment {
        id
        lastEditedAt
        body
        bodyHTML
      }
    }
  }
`);

type MutationParams = VariablesOf<typeof MUTATION>;
type MutationResult = ResultOf<typeof MUTATION>;

export default async function useUpdatePrReviewCommentMutation() {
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
