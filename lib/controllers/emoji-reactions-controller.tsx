import { Reactable, ReactionContent } from '@octokit/graphql-schema';
import { TooltipManager } from 'atom';

import { FragmentOf, graphql, readFragment } from '../graphql/index';
import useAddReactionMutation from '../mutations/add-reaction';
import useRemoveReactionMutation from '../mutations/remove-reaction';
import EmojiReactionsView, {
  EMOJI_REACTIONS_VIEW_REACTABLE
} from '../views/emoji-reactions-view';
import { QueryError, UnknownQueryError } from '../views/query-error-view';

export const EMOJI_REACTIONS_CONTROLLER_REACTABLE = graphql(
  `
    fragment emojiReactionsController_reactable on Reactable {
      id
      ...emojiReactionsView_reactable
    }
  `,
  [EMOJI_REACTIONS_VIEW_REACTABLE]
);

interface EmojiReactionsControllerProps {
  reactable: FragmentOf<typeof EMOJI_REACTIONS_CONTROLLER_REACTABLE>;

  // Atom environment
  tooltips: TooltipManager;
}

export default function EmojiReactionsController(
  props: EmojiReactionsControllerProps
) {
  const addReactionMutation = useAddReactionMutation();
  const removeReactionMutation = useRemoveReactionMutation();
  const reactable = () =>
    readFragment(EMOJI_REACTIONS_CONTROLLER_REACTABLE, props.reactable);

  const addReaction = async (content: ReactionContent) => {
    try {
      await addReactionMutation.mutateAsync({
        subjectId: reactable().id,
        content
      });
    } catch (err) {
      if (!QueryError.is(err)) {
        throw new UnknownQueryError(err);
      }
      throw err;
    }
  };

  const removeReaction = async (content: ReactionContent) => {
    try {
      await removeReactionMutation.mutateAsync({
        subjectId: reactable().id,
        content
      });
    } catch (err) {
      if (!QueryError.is(err)) {
        throw new UnknownQueryError(err);
      }
      throw err;
    }
  };

  return (
    <EmojiReactionsView
      addReaction={addReaction}
      removeReaction={removeReaction}
      reactable={reactable()}
      tooltips={props.tooltips}
    />
  );
}
