import { useMutation } from '@tanstack/solid-query';

import { EMOJI_REACTIONS_CONTROLLER_REACTABLE } from '../controllers/emoji-reactions-controller';

import { ResultOf, VariablesOf, graphql } from '../graphql/index';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';

const MUTATION = graphql(
  `
    mutation addPrReviewCommentMutation(
      $input: AddPullRequestReviewThreadReplyInput!
    ) {
      addPullRequestReviewThreadReply(input: $input) {
        comment {
          id
          author {
            avatarUrl
            login
          }
          body
          bodyHTML
          isMinimized
          viewerCanReact
          viewerCanUpdate
          path
          position
          createdAt
          lastEditedAt
          url
          authorAssociation
          ...emojiReactionsController_reactable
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

export default function useAddPrReviewCommentMutation() {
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
