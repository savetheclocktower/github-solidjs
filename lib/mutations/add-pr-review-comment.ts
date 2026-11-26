import { useMutation, useQueryClient } from '@tanstack/solid-query';
import { Accessor } from 'solid-js';

import { EMOJI_REACTIONS_CONTROLLER_REACTABLE } from '../controllers/emoji-reactions-controller';

import { graphql, ResultOf, VariablesOf } from '../graphql/index';
import { gqlMutation, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';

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
          # The review the reply went into: the viewer's pending review if one
          # was open, otherwise one GitHub created for it.
          pullRequestReview {
            id
            state
          }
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

export default function useAddPrReviewCommentMutation(prId: Accessor<string>) {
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
