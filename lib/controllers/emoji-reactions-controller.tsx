import { createEffect, createSignal, on } from 'solid-js';

import {
  FragmentOf,
  graphql,
  GraphQLEnum,
  readFragment
} from '../graphql/index';
import useAddReactionMutation from '../mutations/add-reaction';
import useRemoveReactionMutation from '../mutations/remove-reaction';
import EmojiReactionsView, {
  EMOJI_REACTIONS_VIEW_REACTABLE
} from '../views/emoji-reactions-view';
import { useReportQueryError } from '../views/query-error-view';

type ReactionContent = GraphQLEnum<'ReactionContent'>;

export const EMOJI_REACTIONS_CONTROLLER_REACTABLE = graphql(
  `
    fragment emojiReactionsController_reactable on Reactable {
      id
      ...emojiReactionsView_reactable
    }
  `,
  [EMOJI_REACTIONS_VIEW_REACTABLE]
);

export type Reactable = FragmentOf<typeof EMOJI_REACTIONS_CONTROLLER_REACTABLE>;
type ReactionGroups = Reactable['reactionGroups'];
interface EmojiReactionsControllerProps {
  reactable: Reactable;
}

export default function EmojiReactionsController(
  props: EmojiReactionsControllerProps
) {
  const addReactionMutation = useAddReactionMutation();
  const removeReactionMutation = useRemoveReactionMutation();
  const reportQueryError = useReportQueryError();

  // The mutations return the subject's updated reaction groups. Relay merged
  // those into its store; here, keep them locally until the reactable itself
  // is refetched (a new `props.reactable` replaces them).
  const [updatedGroups, setUpdatedGroups] = createSignal<ReactionGroups | null>(
    null
  );
  createEffect(
    on(
      () => props.reactable,
      () => setUpdatedGroups(null),
      { defer: true }
    )
  );

  const reactable = () => {
    const base = readFragment(
      EMOJI_REACTIONS_CONTROLLER_REACTABLE,
      props.reactable
    );
    const groups = updatedGroups();
    return groups ? { ...base, reactionGroups: groups } : base;
  };

  const addReaction = async (content: ReactionContent) => {
    try {
      const result = await addReactionMutation.mutateAsync({
        subjectId: reactable().id,
        content
      });
      const groups = result.addReaction?.subject?.reactionGroups;
      if (groups) setUpdatedGroups(() => groups);
    } catch (err) {
      reportQueryError('Unable to add reaction emoji', err);
    }
  };

  const removeReaction = async (content: ReactionContent) => {
    try {
      const result = await removeReactionMutation.mutateAsync({
        subjectId: reactable().id,
        content
      });
      const groups = result.removeReaction?.subject?.reactionGroups;
      if (groups) setUpdatedGroups(() => groups);
    } catch (err) {
      reportQueryError('Unable to remove reaction emoji', err);
    }
  };

  return (
    <EmojiReactionsView
      addReaction={addReaction}
      removeReaction={removeReaction}
      reactable={reactable()}
    />
  );
}
